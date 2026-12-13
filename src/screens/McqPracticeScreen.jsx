import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import {
  Target,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Clock,
  Filter,
  Layers,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Check,
  X,
  TrendingUp,
  BarChart2,
  AlertTriangle,
  Loader2,
  Pill,
  Microscope,
  ShieldCheck,
  Bug,
  Zap,
} from 'lucide-react'
import { apiService } from '../api/client'
import { useProgress, submitAnswer } from '../utils/useProgress'
import { FALLBACK_QUESTIONS_MAP } from '../data/fallbackTopics'
import { normaliseQuestion, examTagOf } from '../utils/topicContract'
import RuleOutDrawer from '../components/RuleOutDrawer'
import { cn } from '../utils/cn'

/** Offline: the hand-checked question sets kept on the device, in the shared question shape. */
function offlineQuestions(topicSlug) {
  const slugs = topicSlug && topicSlug !== 'ALL' ? [topicSlug] : Object.keys(FALLBACK_QUESTIONS_MAP)
  return slugs.flatMap((slug) =>
    (FALLBACK_QUESTIONS_MAP[slug] || []).map((q, i) => normaliseQuestion({ coreIndex: i, ...q }, { topicSlug: slug }))
  )
}

export default function McqPracticeScreen({
  onSelectTopic,
  onUpdateCounts,
  initialTopicSlug,
  initialSubjectSlug,
  wrongCount = 0,
}) {
  const [subjects] = useState([
    { id: 'pharm', name: 'Pharmacology', slug: 'pharmacology', code: 'PHARM' },
    { id: 'path', name: 'Pathology', slug: 'pathology', code: 'PATH' },
    { id: 'psm', name: 'PSM', slug: 'psm', code: 'PSM' },
    { id: 'micro', name: 'Microbiology', slug: 'microbiology', code: 'MICRO' },
  ])

  // Topic counts per subject, from the server (it knows how many topics are really ready)
  const [topicCounts, setTopicCounts] = useState({})
  useEffect(() => {
    let alive = true
    apiService
      .getSubjects()
      .then((res) => {
        if (!alive || !Array.isArray(res?.subjects)) return
        setTopicCounts(Object.fromEntries(res.subjects.map((s) => [s.slug, s.readyTopics || s.totalTopics || 0])))
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const [selectedSubject, setSelectedSubject] = useState(initialSubjectSlug || 'ALL')
  const [selectedTopic, setSelectedTopic] = useState(initialTopicSlug || 'ALL')
  const [selectedMode, setSelectedMode] = useState('ALL') // 'ALL' | 'MISTAKES'
  const [questionCountLimit, setQuestionCountLimit] = useState(10)
  const [isCustomOpen, setIsCustomOpen] = useState(Boolean(initialTopicSlug))

  // Active drill states
  const [isDrillActive, setIsDrillActive] = useState(false)
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false)
  const [activeQuestions, setActiveQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [activeSetTitle, setActiveSetTitle] = useState('')

  const drawerTimerRef = useRef(null)
  const questionStartRef = useRef(Date.now())
  useEffect(() => {
    questionStartRef.current = Date.now()
  }, [currentIndex, activeQuestions])
  const lastInitialLaunchRef = useRef(null)

  // Cleanup pending drawer timer on unmount
  useEffect(() => {
    return () => {
      if (drawerTimerRef.current) clearTimeout(drawerTimerRef.current)
    }
  }, [])

  const analytics = useProgress()

  // Topic picker: the subject's full topic list from the server, with the user's own accuracy on
  // each. With no subject chosen, the topics the user has practised.
  const [subjectTopics, setSubjectTopics] = useState({})
  useEffect(() => {
    if (selectedSubject === 'ALL' || subjectTopics[selectedSubject]) return
    let alive = true
    apiService
      .getSubjectTopics(selectedSubject)
      .then((res) => {
        if (alive && Array.isArray(res?.topics)) {
          setSubjectTopics((prev) => ({ ...prev, [selectedSubject]: res.topics }))
        }
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [selectedSubject, subjectTopics])

  const availableTopics = useMemo(() => {
    const progressBySlug = new Map(analytics.topicBreakdown.map((t) => [t.topicSlug, t]))
    if (selectedSubject === 'ALL') return analytics.topicBreakdown
    const code = subjects.find((s) => s.slug === selectedSubject)?.code
    const list = subjectTopics[selectedSubject]
    if (!list) return analytics.topicBreakdown.filter((t) => t.subjectSlug === selectedSubject || t.subjectCode === code)
    return list
      .filter((t) => t.isContentReady !== false)
      .map((t) => {
        const p = progressBySlug.get(t.slug)
        return {
          topicId: t.id,
          topicSlug: t.slug,
          title: t.title,
          subjectCode: code,
          attempted: p?.attempted || 0,
          accuracy: p?.accuracy || 0,
        }
      })
  }, [analytics, selectedSubject, subjectTopics, subjects])

  // Start the drill and fetch questions (from API or Curated Bank)
  const executeStartDrill = useCallback(
    async (subjectSlug, topicSlug, count, mode) => {
      setIsDrillActive(true)
      setIsLoadingQuestions(true)
      setCurrentIndex(0)
      setSelectedAnswers({})
      setIsCompleted(false)
      setIsDrawerOpen(false)

      let rawQuestions = []
      let title = 'Clinical MCQ Drill'

      try {
        // Call the unified Backend Practice Drill Engine!
        const drillRes = await apiService.getPracticeDrill({
          subjectSlug: subjectSlug || 'all',
          topicSlug: topicSlug && topicSlug !== 'ALL' ? topicSlug : undefined,
          mode: mode === 'MISTAKES' ? 'mistakes' : 'all',
          limit: count,
        })

        if (drillRes?.success && Array.isArray(drillRes.questions) && drillRes.questions.length > 0) {
          title = drillRes.drillTitle || title
          rawQuestions = drillRes.questions
            .map((q) => normaliseQuestion(q, { topicSlug: topicSlug !== 'ALL' ? topicSlug : null }))
            .filter(Boolean)
        }
      } catch (err) {
        console.warn('Backend drill engine fetch failed, using fallback:', err)
      }

      // Offline (or nothing on the server yet): the hand-checked sets on this device. Never pad a
      // short set with repeats: a drill has as many questions as really exist.
      if (rawQuestions.length === 0 && mode !== 'MISTAKES') {
        rawQuestions = offlineQuestions(topicSlug)
      }

      const finalSet = rawQuestions.slice(0, count)
      setActiveQuestions(finalSet)
      setActiveSetTitle(title)
      setIsLoadingQuestions(false)
    },
    []
  )

  // React to initial navigation props (e.g. from Profile Screen Practice buttons)
  useEffect(() => {
    if (initialSubjectSlug) {
      setSelectedSubject(initialSubjectSlug)
    }
    if (initialTopicSlug) {
      setSelectedTopic(initialTopicSlug)
      const launchKey = `${initialSubjectSlug || 'ALL'}__${initialTopicSlug}`
      if (lastInitialLaunchRef.current !== launchKey) {
        lastInitialLaunchRef.current = launchKey
        executeStartDrill(
          initialSubjectSlug || 'ALL',
          initialTopicSlug,
          questionCountLimit,
          selectedMode
        )
      }
    }
  }, [initialTopicSlug, initialSubjectSlug, executeStartDrill])

  // Answer handler
  const handleSelectOption = async (optionIdx) => {
    // Clear any prior timer
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }

    // If already answered, open drawer immediately without delay
    if (selectedAnswers[currentIndex] !== undefined) {
      setIsDrawerOpen(true)
      return
    }

    const currentQ = activeQuestions[currentIndex]
    if (!currentQ) return

    const isCorrect = optionIdx === currentQ.correctIndex
    const timeSpentMs = Math.max(1000, Date.now() - questionStartRef.current)

    // Immediately highlight the option chosen (green/red feedback)
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIdx,
    }))

    setIsDrawerOpen(true)

    // Credit the question's own topic and index, never a placeholder topic
    const { ok } = await submitAnswer({
      question: currentQ,
      fallbackIndex: currentIndex,
      topic: selectedTopic !== 'ALL' ? { slug: selectedTopic } : null,
      optionIdx,
      isCorrect,
      timeSpentMs,
      apiService,
    })
    if (ok && onUpdateCounts) onUpdateCounts()
  }

  const handleNextQuestion = () => {
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }

    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((i) => i + 1)
      setIsDrawerOpen(false)
    } else {
      // Each answer was already sent as it was given (submitAnswer), so nothing is re-sent here
      setIsCompleted(true)
      setIsDrawerOpen(false)
    }
  }

  const handleRestart = () => {
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }
    setCurrentIndex(0)
    setSelectedAnswers({})
    setIsCompleted(false)
    setIsDrawerOpen(false)
  }

  // Active question details
  const currentQ = activeQuestions[currentIndex]
  const currentSelected = selectedAnswers[currentIndex]
  const hasAnsweredCurrent = currentSelected !== undefined

  // Results calculation
  const correctCount = Object.entries(selectedAnswers).filter(([idx, ans]) => {
    return activeQuestions[idx] && ans === activeQuestions[idx].correctIndex
  }).length
  const accuracy =
    activeQuestions.length > 0
      ? Math.round((correctCount / activeQuestions.length) * 100)
      : 0

  const optionLetters = ['A', 'B', 'C', 'D']

  const sprintTiles = [
    { slug: 'pharmacology', name: 'Pharmacology', short: 'Pharma', icon: Pill },
    { slug: 'pathology', name: 'Pathology', short: 'Pathology', icon: Microscope },
    { slug: 'psm', name: 'PSM', short: 'PSM', icon: ShieldCheck },
    { slug: 'microbiology', name: 'Microbiology', short: 'Micro', icon: Bug },
  ].map((t) => ({ ...t, topics: topicCounts[t.slug] }))

  const accuracyTone = (t) =>
    t.attempted > 0 ? (t.accuracy >= 80 ? 'text-success' : t.accuracy >= 60 ? 'text-warn' : 'text-error') : 'text-muted'

  return (
    <div className="w-full min-w-0 pt-6">
      {!isDrillActive ? (
        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-2xl">MCQ practice</h1>
            <p className="text-sm text-ink-2">
              Exam-style clinical vignettes. Every answer named, every wrong option explained.
            </p>
          </header>

          {/* Mistakes queue: only when there is something to fix */}
          {wrongCount > 0 && (
            <section
              onClick={() => executeStartDrill('ALL', 'ALL', Math.min(20, wrongCount), 'MISTAKES')}
              className="glass press p-5 flex flex-col gap-3 cursor-pointer"
              aria-labelledby="mistakes-title"
            >
              <p className="text-xs text-warn inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="tabular">{wrongCount}</span> missed questions waiting
              </p>
              <div className="flex flex-col gap-1">
                <h2 id="mistakes-title">Fix your negative marking</h2>
                <p className="text-sm text-ink-2">Retest the traps you missed. Spaced repetition brings each one back until you get it right.</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  executeStartDrill('ALL', 'ALL', Math.min(20, wrongCount), 'MISTAKES')
                }}
                className="btn btn-quiet self-start"
              >
                Review {wrongCount} mistakes
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </section>
          )}

          {/* Primary: the mixed 10-question sprint */}
          <section className="glass relative overflow-hidden p-5 flex flex-col gap-4" aria-labelledby="sprint-title">
            <span aria-hidden="true" className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r-full bg-accent" />
            <div className="flex flex-col gap-1">
              <p className="text-xs text-muted">10 questions, all subjects, NBE pattern</p>
              <h2 id="sprint-title" className="text-xl">Rapid clinical vignette sprint</h2>
              <p className="text-sm text-ink-2">Cross-specialty cases with a rule-out for every distractor.</p>
            </div>
            <button type="button" onClick={() => executeStartDrill('ALL', 'ALL', 10, 'ALL')} className="btn btn-primary w-full">
              <Play className="w-4 h-4" aria-hidden="true" />
              Start 10-question sprint
            </button>
          </section>

          {/* Subject sprints */}
          <section className="flex flex-col gap-3" aria-labelledby="specialty-title">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="specialty-title">Subject sprints</h2>
              <span className="text-sm text-muted">10 questions each</span>
            </div>
            <div className="grid grid-cols-2 gap-[var(--gap-columns)]">
              {sprintTiles.map((tile) => {
                const Icon = tile.icon
                return (
                  <button
                    key={tile.slug}
                    type="button"
                    onClick={() => executeStartDrill(tile.slug, 'ALL', 10, 'ALL')}
                    aria-label={`Start 10 ${tile.name} questions`}
                    className="glass press p-3 min-h-[96px] flex flex-col justify-between gap-2 text-left min-w-0 cursor-pointer"
                  >
                    <span aria-hidden="true" className="w-9 h-9 -ml-1.5 text-accent flex items-center justify-start">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display font-bold text-sm text-ink truncate">{tile.short}</span>
                      <span className="block text-xs text-muted tabular">{tile.topics ? `${tile.topics} topics` : "10 questions"}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Custom drill */}
          <section className="glass overflow-hidden">
            <h2 className="m-0 text-base">
              <button
                type="button"
                onClick={() => setIsCustomOpen((prev) => !prev)}
                aria-expanded={isCustomOpen}
                aria-controls="custom-drill-panel"
                className="w-full min-h-[64px] px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span aria-hidden="true" className="w-9 h-9 text-ink-2 flex items-center justify-center shrink-0">
                    <Filter className="w-[18px] h-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-base text-ink">Build a custom drill</span>
                    <span className="block font-body font-normal text-sm text-muted tracking-normal">Pick a subject, a topic and how many questions</span>
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn('w-5 h-5 text-muted shrink-0 transition-transform duration-short ease-out', isCustomOpen && 'rotate-180')}
                />
              </button>
            </h2>

            {isCustomOpen && (
              <div id="custom-drill-panel" className="px-5 pb-5 pt-1 flex flex-col gap-5 border-t border-rule">
                <fieldset className="flex flex-col gap-2 pt-4">
                  <legend className="field-label">Subject</legend>
                  <div className="grid grid-cols-5 gap-1 p-1 rounded-input bg-paper">
                    {[{ id: 'all', slug: 'ALL', name: 'All' }, ...subjects].map((s) => {
                      const isSelected = selectedSubject === s.slug
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedSubject(s.slug)
                            setSelectedTopic('ALL')
                          }}
                          className={cn(
                            'h-10 rounded-[8px] text-sm truncate px-1 cursor-pointer transition-colors duration-short ease-out',
                            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                            isSelected ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                          )}
                        >
                          {s.name.split(' ')[0]}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>

                <div role="group" aria-labelledby="custom-topic-label" className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <p id="custom-topic-label" className="field-label mb-0">Topic</p>
                    <span className="text-xs text-muted tabular">{availableTopics.length} available</span>
                  </div>
                  <ul className="flex flex-col gap-1 max-h-[232px] overflow-y-auto overscroll-contain -mx-1 px-1">
                    {[{ topicId: '__all', topicSlug: 'ALL', title: 'All topics together', subjectCode: null, attempted: 0 }, ...availableTopics].map((topic) => {
                      const isSelected = selectedTopic === topic.topicSlug
                      const isAll = topic.topicSlug === 'ALL'
                      return (
                        <li key={topic.topicId}>
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedTopic(topic.topicSlug)}
                            className={cn(
                              'w-full min-h-[44px] px-3 py-2 rounded-input border text-left text-sm flex items-center justify-between gap-2 cursor-pointer',
                              'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                              isSelected ? 'bg-paper-3 border-accent text-ink' : 'bg-[var(--well-fill)] border-transparent text-ink-2 hover:text-ink'
                            )}
                          >
                            <span className="flex items-center gap-2 min-w-0 flex-1">
                              {!isAll && <span className="text-xs text-muted shrink-0 w-11">{topic.subjectCode}</span>}
                              <span className="truncate">{topic.title}</span>
                            </span>
                            <span className="flex items-center gap-2 shrink-0">
                              {!isAll && (
                                <span className={cn('text-xs tabular', accuracyTone(topic))}>
                                  {topic.attempted > 0 ? `${topic.accuracy}%` : 'New'}
                                </span>
                              )}
                              <Check aria-hidden="true" className={cn('w-4 h-4 text-accent', !isSelected && 'invisible')} />
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div role="group" aria-labelledby="custom-count-label" className="flex items-center justify-between gap-3">
                  <p id="custom-count-label" className="field-label mb-0">Questions</p>
                  <div className="flex gap-1 p-1 rounded-input bg-paper">
                    {[5, 10, 20].map((count) => (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={questionCountLimit === count}
                        onClick={() => setQuestionCountLimit(count)}
                        className={cn(
                          'h-9 min-w-[3rem] px-3 rounded-[8px] text-sm tabular cursor-pointer transition-colors duration-short ease-out',
                          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                          questionCountLimit === count ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                        )}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => executeStartDrill(selectedSubject, selectedTopic, questionCountLimit, 'ALL')}
                  className="btn btn-primary w-full"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Start {questionCountLimit}-question drill
                </button>
              </div>
            )}
          </section>
        </div>
      ) : isLoadingQuestions ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <p role="status" className="text-sm text-ink-2 inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin keep-motion text-accent" aria-hidden="true" />
            Preparing {questionCountLimit} questions…
          </p>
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
      ) : isCompleted ? (
        <section className="glass p-5 flex flex-col gap-5" aria-labelledby="practice-result">
          <div className="flex flex-col gap-1">
            <p className="text-xs text-muted">Drill complete</p>
            <h1 id="practice-result" className="text-2xl tabular">
              {correctCount} of {activeQuestions.length} correct
            </h1>
            <p className="text-sm text-ink-2">
              Accuracy <span className="text-ink tabular">{accuracy}%</span>.{' '}
              {accuracy >= 80
                ? 'This set is mastered.'
                : accuracy >= 60
                ? 'A solid base. Read the rule-outs for the ones you missed.'
                : 'Revise this topic’s 3-minute card, then try again.'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button type="button" onClick={handleRestart} className="btn btn-primary w-full">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Practise again
            </button>
            <button type="button" onClick={() => setIsDrillActive(false)} className="btn btn-quiet w-full">
              Change subject or topic
            </button>
          </div>
        </section>
      ) : activeQuestions.length > 0 && currentQ ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => setIsDrillActive(false)} className="btn btn-ghost -ml-3 pl-2 pr-3">
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              Change drill
            </button>
            <p className="text-sm text-ink-2">
              <span className="text-ink tabular">{currentIndex + 1}</span> of <span className="tabular">{activeQuestions.length}</span>
            </p>
          </div>

          {activeSetTitle && <h1 className="text-lg">{activeSetTitle}</h1>}

          <div className="flex items-center gap-1" aria-hidden="true">
            {activeQuestions.map((_, i) => {
              const ans = selectedAnswers[i]
              const isDone = ans !== undefined
              const isQCorrect = isDone && ans === activeQuestions[i].correctIndex
              const isCurrent = i === currentIndex
              return (
                <span
                  key={i}
                  className={cn(
                    'flex-1 rounded-full transition-colors duration-short ease-out',
                    isCurrent ? 'h-1.5 bg-accent' : 'h-1',
                    !isCurrent && (isDone ? (isQCorrect ? 'bg-success' : 'bg-error') : 'bg-rule')
                  )}
                />
              )
            })}
          </div>

          <section className="glass p-5 flex flex-col gap-4" aria-label={`Question ${currentIndex + 1}`}>
            {(examTagOf(currentQ) || currentQ?.topicTitle) && (
              <div className="flex items-center gap-2 flex-wrap">
                {examTagOf(currentQ) && (
                  <span
                    className={cn(
                      'text-xs px-2.5 py-1 rounded-full max-w-full truncate',
                      examTagOf(currentQ).isPast ? 'text-warn bg-warn-soft' : 'text-ink-2 bg-paper-3'
                    )}
                  >
                    {examTagOf(currentQ).text}
                  </span>
                )}
                {currentQ?.topicTitle && selectedTopic === 'ALL' && hasAnsweredCurrent && (
                  <span className="text-xs text-muted truncate max-w-full">{currentQ.topicTitle}</span>
                )}
              </div>
            )}
            <p className="text-base text-ink leading-relaxed break-words">{currentQ?.question}</p>

            <div className="rows border-y border-rule" role="group" aria-label="Options">
              {currentQ?.options?.map((optionText, optIdx) => {
                const isSelected = currentSelected === optIdx
                const isCorrect = optIdx === currentQ.correctIndex
                const state = !hasAnsweredCurrent ? 'open' : isCorrect ? 'correct' : isSelected ? 'wrong' : 'dim'
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(optIdx)}
                    aria-pressed={isSelected}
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

            {hasAnsweredCurrent && (
              <div className="flex flex-col gap-1.5 rounded-input bg-[var(--well-fill)] px-3.5 py-3" role="status">
                <p className="text-sm text-ink break-words">
                  <span className={cn('font-medium', currentSelected === currentQ.correctIndex ? 'text-success' : 'text-error')}>
                    {currentSelected === currentQ.correctIndex ? 'Correct. ' : 'Answer: '}
                  </span>
                  {currentQ.directAnswer}
                </p>
                {currentQ.keyTakeaway && <p className="text-sm text-ink-2 break-words">{currentQ.keyTakeaway}</p>}
              </div>
            )}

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
                {currentIndex < activeQuestions.length - 1 ? 'Next question' : 'Finish drill'}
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
            isLastQuestion={currentIndex === activeQuestions.length - 1}
          />
        </div>
      ) : (
        <div className="glass p-5 flex flex-col items-start gap-3">
          <h1 className="text-xl">No questions match this drill</h1>
          <p className="text-sm text-ink-2">This subject and topic have no published questions yet. Pick a wider filter.</p>
          <button type="button" onClick={() => setIsDrillActive(false)} className="btn btn-quiet">
            Change subject or topic
          </button>
        </div>
      )}
    </div>
  )
}
