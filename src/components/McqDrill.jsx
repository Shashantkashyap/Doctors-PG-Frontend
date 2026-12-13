import React, { useState, useEffect, useRef } from 'react'
import { Check, X, RotateCcw, ChevronRight, Key } from 'lucide-react'
import { apiService } from '../api/client'
import { submitAnswer } from '../utils/useProgress'
import { resolveFallbackQuestions } from '../data/fallbackTopics'
import RuleOutDrawer from './RuleOutDrawer'
import { cn } from '../utils/cn'
import { normaliseQuestion, examTagOf } from '../utils/topicContract'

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

    const ctx = { topicId: topic?.id || topic?._id || null, topicSlug, topicTitle: topic?.title }
    const useFallback = () => {
      const fallbackQs = (resolveFallbackQuestions(topicSlug) || []).map((q, i) => normaliseQuestion({ coreIndex: i, ...q }, ctx))
      setQuestions(fallbackQs.filter(Boolean))
    }

    apiService
      .getTopicQuestions(topicSlug, { limit: 50 })
      .then((data) => {
        if (!mounted) return
        if (data?.questions && data.questions.length > 0) {
          setQuestions(data.questions.map((q) => normaliseQuestion(q, ctx)).filter(Boolean))
        } else {
          useFallback()
        }
      })
      .catch((err) => {
        console.warn('Network question fetch error, loading fallback MCQs:', err)
        if (mounted) useFallback()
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

    const { ok } = await submitAnswer({
      question: currentQ,
      fallbackIndex: currentIndex,
      topic: { ...topic, slug: topic?.slug || topicSlug },
      optionIdx,
      isCorrect,
      timeSpentMs,
      apiService,
    })
    if (ok && onAttemptDone) onAttemptDone()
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
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading questions">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton h-6 w-full" />
        <div className="glass p-5 flex flex-col gap-3">
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
          <div className="skeleton h-4 w-2/3" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-[52px] w-full" />
          ))}
        </div>
      </div>
    )
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="glass p-5 flex flex-col gap-2">
        <p className="font-display font-bold text-base text-ink">No questions for this topic yet</p>
        <p className="text-sm text-ink-2">Revise the 3-minute card for now. Questions appear here once they are published.</p>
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
      <section className="glass p-5 flex flex-col gap-5" aria-labelledby="drill-result">
        <div className="flex flex-col gap-1">
          <h2 id="drill-result" className="text-2xl tabular">
            {correctCount} of {questions.length} correct
          </h2>
          <p className="text-sm text-ink-2">
            Accuracy <span className="text-ink tabular">{accuracy}%</span>. Tap a question to see its rule-out.
          </p>
        </div>

        <ol className="grid grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const chosen = selectedAnswers[idx]
            const isQCorrect = chosen === q.correctIndex
            const state = chosen === undefined ? 'skipped' : isQCorrect ? 'correct' : 'wrong'
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx)
                    setIsCompleted(false)
                    setIsDrawerOpen(true)
                  }}
                  aria-label={`Question ${idx + 1}, ${state}`}
                  className={cn(
                    'w-full h-11 rounded-input text-sm tabular flex items-center justify-center gap-1 cursor-pointer border',
                    'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                    state === 'skipped' && 'bg-paper text-muted border-transparent',
                    state === 'correct' && 'bg-success-soft text-success border-success',
                    state === 'wrong' && 'bg-error-soft text-error border-error'
                  )}
                >
                  {state === 'correct' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  {state === 'wrong' && <X className="w-3.5 h-3.5" aria-hidden="true" />}
                  {idx + 1}
                </button>
              </li>
            )
          })}
        </ol>

        <button type="button" onClick={handleRestart} className="btn btn-primary w-full">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Practise again
        </button>
      </section>
    )
  }

  const optionLetters = ['A', 'B', 'C', 'D']

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-sm text-ink-2">
          Question <span className="text-ink tabular">{currentIndex + 1}</span> of{' '}
          <span className="tabular">{questions.length}</span>
        </p>
        {examTagOf(currentQ) && (
          <span
            className={cn(
              'text-xs px-2.5 py-1 rounded-full truncate max-w-[55%]',
              examTagOf(currentQ).isPast ? 'text-warn bg-warn-soft' : 'text-ink-2 bg-paper-3'
            )}
          >
            {examTagOf(currentQ).text}
          </span>
        )}
      </div>

      {/* Progress track: each segment is a 24px-tall tap target around a 4px bar */}
      <nav aria-label="Questions" className="flex items-center gap-1">
        {questions.map((_, i) => {
          const ans = selectedAnswers[i]
          const isDone = ans !== undefined
          const isQCorrect = isDone && ans === questions[i].correctIndex
          const isCurrent = i === currentIndex
          return (
            <button
              key={i}
              type="button"
              onClick={() => setCurrentIndex(i)}
              aria-label={`Go to question ${i + 1}`}
              aria-current={isCurrent ? 'step' : undefined}
              className="group flex-1 h-6 flex items-center cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span
                className={cn(
                  'block w-full rounded-full transition-colors duration-short ease-out',
                  isCurrent ? 'h-1.5 bg-accent' : 'h-1',
                  !isCurrent && !isDone && 'bg-rule',
                  !isCurrent && isDone && isQCorrect && 'bg-success',
                  !isCurrent && isDone && !isQCorrect && 'bg-error'
                )}
              />
            </button>
          )
        })}
      </nav>

      <section className="glass p-5 flex flex-col gap-4" aria-label={`Question ${currentIndex + 1}`}>
        <p className="text-base text-ink leading-relaxed break-words">{currentQ.question}</p>

        <div className="rows border-y border-rule" role="group" aria-label="Options">
          {currentQ.options?.map((optionText, optIdx) => {
            const isChosen = currentSelected === optIdx
            const isCorrectOption = optIdx === currentQ.correctIndex
            const state = !hasAnsweredCurrent
              ? 'open'
              : isCorrectOption
              ? 'correct'
              : isChosen
              ? 'wrong'
              : 'dim'

            return (
              <button
                key={optIdx}
                type="button"
                onClick={() => handleSelectOption(optIdx)}
                aria-pressed={isChosen}
                className={cn(
                  'w-full min-h-[56px] py-3 text-left flex items-start gap-3 cursor-pointer rounded-none',
                  'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus focus-visible:rounded-chip',
                  state === 'open' && 'text-ink hover:text-accent',
                  state === 'correct' && 'text-ink',
                  state === 'wrong' && 'text-ink',
                  state === 'dim' && 'text-muted'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'w-8 h-8 rounded-full text-sm font-medium flex items-center justify-center shrink-0 border',
                    state === 'correct' ? 'bg-success border-success text-paper-3' : state === 'wrong' ? 'bg-error border-error text-paper-3' : 'bg-paper-3 border-rule text-ink-2'
                  )}
                >
                  {state === 'correct' ? <Check className="w-4 h-4" /> : state === 'wrong' ? <X className="w-4 h-4" /> : optionLetters[optIdx]}
                </span>
                <span className="text-sm leading-relaxed flex-1 min-w-0 break-words pt-1">
                  <span className="visually-hidden">Option {optionLetters[optIdx]}: </span>
                  {optionText}
                  {state === 'correct' && <span className="visually-hidden"> (correct answer)</span>}
                  {state === 'wrong' && <span className="visually-hidden"> (your answer, incorrect)</span>}
                </span>
              </button>
            )
          })}
        </div>

        {/* The answer by name and the one-line takeaway, right under the options */}
        {hasAnsweredCurrent && (
          <div className="flex flex-col gap-1.5 rounded-input bg-[var(--well-fill)] px-3.5 py-3" role="status">
            <p className="text-sm text-ink break-words">
              <span className={cn('font-medium', currentSelected === currentQ.correctIndex ? 'text-success' : 'text-error')}>
                {currentSelected === currentQ.correctIndex ? 'Correct. ' : 'Answer: '}
              </span>
              {currentQ.directAnswer}
            </p>
            {currentQ.keyTakeaway && (
              <p className="text-sm text-ink-2 flex items-start gap-2 break-words">
                <Key className="w-3.5 h-3.5 text-warn shrink-0 mt-1" aria-hidden="true" />
                <span>{currentQ.keyTakeaway}</span>
              </p>
            )}
          </div>
        )}

        {/* Action row is always rendered, so answering never shifts the layout */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            disabled={!hasAnsweredCurrent}
            className="btn btn-ghost -ml-3 text-accent disabled:text-muted"
          >
            Full explanation
          </button>
          <button type="button" onClick={handleNextQuestion} disabled={!hasAnsweredCurrent} className="btn btn-primary">
            {currentIndex < questions.length - 1 ? 'Next question' : 'Finish drill'}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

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
