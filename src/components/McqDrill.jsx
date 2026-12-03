import React, { useState, useEffect, useRef } from 'react'
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  ChevronRight,
  Target,
} from 'lucide-react'
import { apiService } from '../api/client'
import { analyticsStore } from '../utils/analyticsStore'
import { resolveFallbackQuestions } from '../data/fallbackTopics'
import RuleOutDrawer from './RuleOutDrawer'
import { cn } from '../utils/cn'

export default function McqDrill({ topic, topicSlug, onAttemptDone }) {
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isCompleted, setIsCompleted] = useState(false)

  const questionStartTimeRef = useRef(Date.now())
  const drawerTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (drawerTimerRef.current) clearTimeout(drawerTimerRef.current)
    }
  }, [])

  useEffect(() => {
    let mounted = true
    setIsLoading(true)

    apiService
      .getTopicQuestions(topicSlug)
      .then((data) => {
        if (mounted && data?.questions && data.questions.length > 0) {
          setQuestions(data.questions)
        } else if (mounted) {
          const fallbackQs = resolveFallbackQuestions(topicSlug)
          setQuestions(fallbackQs)
        }
      })
      .catch((err) => {
        console.warn('Network question fetch error, loading fallback MCQs:', err)
        if (mounted) {
          const fallbackQs = resolveFallbackQuestions(topicSlug)
          setQuestions(fallbackQs)
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [topicSlug])

  useEffect(() => {
    questionStartTimeRef.current = Date.now()
  }, [currentIndex])

  const handleSelectOption = async (optionIdx) => {
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }

    if (selectedAnswers[currentIndex] !== undefined) {
      setIsDrawerOpen(true)
      return
    }

    const currentQ = questions[currentIndex]
    if (!currentQ) return

    const isCorrect = optionIdx === currentQ.correctIndex
    const timeSpentMs = Math.max(1000, Date.now() - questionStartTimeRef.current)

    // Highlight immediately
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIdx,
    }))

    setIsDrawerOpen(true)

    try {
      analyticsStore.recordAttempt({
        topicId: topic?.id || topic?._id,
        topicSlug: topicSlug,
        topicTitle: topic?.title,
        subjectCode: topic?.subject?.code || 'PHARM',
        isCorrect,
      })
    } catch (e) {
      console.warn('Local analytics store error:', e)
    }

    try {
      await apiService.recordAttempt({
        topicId: topic?.id || topic?._id || topicSlug,
        mcqIndex: currentIndex,
        selectedOptionIndex: optionIdx,
        isCorrect,
        timeSpentMs,
      })
      if (onAttemptDone) onAttemptDone()
    } catch (err) {
      console.warn('Telemetry post failed:', err)
    }
  }

  const handleNextQuestion = () => {
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1)
      setIsDrawerOpen(false)
    } else {
      setIsCompleted(true)
      setIsDrawerOpen(false)
    }
  }

  const handleRestart = () => {
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }
    setSelectedAnswers({})
    setCurrentIndex(0)
    setIsCompleted(false)
    setIsDrawerOpen(false)
  }

  if (isLoading) {
    return (
      <div className="py-20 text-center space-y-2.5">
        <div className="w-6 h-6 border-2 border-slate-200 border-t-sky-500 rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Loading clinical vignette MCQs...</p>
      </div>
    )
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="py-16 text-center text-slate-500 space-y-2 rounded-2xl bg-white/70 border border-white/80 p-6 shadow-sm">
        <p className="text-xs font-medium">No questions recorded for this topic yet.</p>
      </div>
    )
  }

  const currentQ = questions[currentIndex]
  const currentSelected = selectedAnswers[currentIndex]
  const hasAnsweredCurrent = currentSelected !== undefined

  const correctCount = Object.entries(selectedAnswers).filter(
    ([qIdx, optIdx]) => questions[parseInt(qIdx)]?.correctIndex === optIdx
  ).length

  if (isCompleted) {
    const accuracy = Math.round((correctCount / questions.length) * 100)
    return (
      <div className="p-6 rounded-[24px] backdrop-blur-xl bg-white/85 border border-white/90 text-center space-y-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] my-2 animate-fade-in">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
            Session Performance
          </span>
          <h3 className="text-2xl font-black text-slate-900 mt-1">
            {correctCount} / {questions.length} Correct
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Accuracy: <span className="text-emerald-600 font-bold">{accuracy}%</span>
          </p>
        </div>

        <div className="grid grid-cols-5 gap-2 max-w-xs mx-auto py-1">
          {questions.map((q, idx) => {
            const chosen = selectedAnswers[idx]
            const isQCorrect = chosen === q.correctIndex
            return (
              <button
                key={idx}
                onClick={() => {
                  setCurrentIndex(idx)
                  setIsCompleted(false)
                  setIsDrawerOpen(true)
                }}
                className={cn(
                  'h-8 rounded-lg font-mono text-xs font-semibold border flex items-center justify-center transition-all cursor-pointer',
                  chosen === undefined
                    ? 'bg-slate-100 text-slate-500 border-slate-200'
                    : isQCorrect
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold'
                    : 'bg-rose-50 text-rose-700 border-rose-300 font-bold'
                )}
              >
                {idx + 1}
              </button>
            )
          })}
        </div>

        <button
          onClick={handleRestart}
          className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>Practice Drill Again</span>
        </button>
      </div>
    )
  }

  const optionLetters = ['A', 'B', 'C', 'D']

  return (
    <div className="space-y-3.5 pb-4 animate-fade-in">
      {/* Progress Header */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-0.5 font-medium">
        <span className="font-extrabold text-slate-900">
          Question {currentIndex + 1} of {questions.length}
        </span>

        {currentQ.pyqTag && (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold">
            {currentQ.pyqTag}
          </span>
        )}
      </div>

      {/* Segmented Progress Track */}
      <div className="flex items-center gap-1">
        {questions.map((_, i) => {
          const ans = selectedAnswers[i]
          const isDone = ans !== undefined
          const isQCorrect = isDone && ans === questions[i].correctIndex
          const isCurrent = i === currentIndex

          return (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-all duration-150 cursor-pointer',
                isCurrent && 'ring-2 ring-sky-400 bg-sky-500',
                !isDone && 'bg-slate-200',
                isDone && isQCorrect && 'bg-emerald-500',
                isDone && !isQCorrect && 'bg-rose-500'
              )}
            />
          )
        })}
      </div>

      {/* Question Card */}
      <div className="p-4 sm:p-5 rounded-[24px] backdrop-blur-xl bg-white/85 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] space-y-4">
        {/* Question Stem */}
        <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed break-words">
          {currentQ.question}
        </p>

        {/* 4 Options */}
        <div className="space-y-2 pt-1">
          {currentQ.options?.map((optionText, optIdx) => {
            const isChosen = currentSelected === optIdx
            const isCorrectOption = optIdx === currentQ.correctIndex

            let optionStyle =
              'bg-slate-50/80 hover:bg-slate-100/90 border-slate-200/80 text-slate-800'

            if (hasAnsweredCurrent) {
              if (isCorrectOption) {
                optionStyle = 'bg-emerald-50/90 border-emerald-400 text-emerald-950 font-bold shadow-xs'
              } else if (isChosen) {
                optionStyle = 'bg-rose-50/90 border-rose-400 text-rose-950 font-bold shadow-xs'
              } else {
                optionStyle = 'bg-slate-50/40 border-slate-200/40 text-slate-400 opacity-60'
              }
            }

            return (
              <button
                key={optIdx}
                onClick={() => handleSelectOption(optIdx)}
                className={cn(
                  'w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all duration-150 active:scale-[0.99] touch-manipulation cursor-pointer',
                  optionStyle
                )}
              >
                <span
                  className={cn(
                    'w-5 h-5 rounded-md font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border',
                    hasAnsweredCurrent && isCorrectOption
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : hasAnsweredCurrent && isChosen
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-600 border-slate-200 shadow-2xs'
                  )}
                >
                  {optionLetters[optIdx]}
                </span>

                <span className="text-xs sm:text-sm font-medium leading-relaxed flex-1 min-w-0 break-words">
                  {optionText}
                </span>

                {hasAnsweredCurrent && isCorrectOption && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {hasAnsweredCurrent && isChosen && !isCorrectOption && (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
              </button>
            )
          })}
        </div>

        {/* View Rule Out Drawer trigger */}
        {hasAnsweredCurrent && (
          <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="text-xs font-bold text-sky-700 hover:text-sky-900 cursor-pointer transition-colors"
            >
              View 4-Option Rule-Out &rarr;
            </button>

            <button
              onClick={handleNextQuestion}
              className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              <span>{currentIndex < questions.length - 1 ? 'Next' : 'Finish'}</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          </div>
        )}
      </div>

      {/* 4-Option Rule Out Drawer */}
      <RuleOutDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        question={currentQ}
        selectedIndex={currentSelected}
        onNextQuestion={handleNextQuestion}
        isLastQuestion={currentIndex === questions.length - 1}
      />
    </div>
  )
}
