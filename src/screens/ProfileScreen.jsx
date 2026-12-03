import React, { useState, useEffect } from 'react'
import {
  User,
  LogOut,
  Check,
  TrendingUp,
  Target,
  Award,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Search,
  X,
  AlertTriangle,
  RotateCcw,
  Filter,
  Smartphone,
  PlusSquare,
  Stethoscope,
  Microscope,
  Pill,
  ShieldCheck,
  Activity,
  Flame,
  Zap,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiService } from '../api/client'
import { analyticsStore } from '../utils/analyticsStore'
import { cn } from '../utils/cn'
import InstallShortcutModal from '../components/InstallShortcutModal'

const EXAMS = [
  { id: 'NEET_PG', label: 'NEET PG' },
  { id: 'INI_CET', label: 'INI-CET' },
  { id: 'FMGE', label: 'FMGE' },
]

export default function ProfileScreen({
  onSelectTopic,
  onStartPracticeSubject,
  onStartPracticeTopic,
}) {
  const { user, logout, updateTargetExam } = useAuth()
  const [isUpdatingExam, setIsUpdatingExam] = useState(false)
  const [successNote, setSuccessNote] = useState('')
  const [topicFilter, setTopicFilter] = useState('ALL') // 'ALL' | 'PHARM' | 'PATH' | 'PSM' | 'WEAK'
  const [topicSearch, setTopicSearch] = useState('')
  const [topicPage, setTopicPage] = useState(1)
  const TOPICS_PER_PAGE = 6
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [analytics, setAnalytics] = useState(() =>
    analyticsStore.getAnalyticsSummary()
  )

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    setIsStandalone(Boolean(standalone))

    // 1. Initial local analytics
    const localData = analyticsStore.getAnalyticsSummary()
    setAnalytics(localData)

    // 2. Fetch live telemetry from backend
    apiService
      .getProgressSummary()
      .then((res) => {
        if (res?.success && res.summary) {
          setAnalytics((prev) => {
            const bAttempted = res.summary.totalQuestionsAttempted || 0
            const bCorrect = res.summary.totalQuestionsCorrect || 0
            const bAccuracy = res.summary.overallAccuracy || 0
            const bMastered = res.summary.masteryCounts?.mastered || 0

            const rawSubjList = res.summary.subjectBreakdown || res.subjectBreakdown
            let updatedSubjects = prev.subjectBreakdown
            if (Array.isArray(rawSubjList) && rawSubjList.length > 0) {
              updatedSubjects = rawSubjList.map((sb) => {
                const prevSubj = prev.subjectBreakdown.find((s) => s.code === sb.code || s.slug === sb.slug)
                return {
                  ...(prevSubj || {}),
                  code: sb.code,
                  name: sb.name,
                  slug: sb.slug,
                  attempted: sb.attempted,
                  correct: sb.correct,
                  accuracy: sb.accuracyPercent || 0,
                  topicsCount: sb.topicsCount,
                }
              })
            }

            let updatedTopics = [...prev.topicBreakdown]
            if (Array.isArray(res.topicProgressList) && res.topicProgressList.length > 0) {
              const remoteMap = new Map(res.topicProgressList.map((p) => [p.topicSlug, p]))

              // 1. Update existing topics
              updatedTopics = updatedTopics.map((t) => {
                const remote = remoteMap.get(t.topicSlug)
                if (remote) {
                  return {
                    ...t,
                    attempted: remote.attemptedCount,
                    correct: Math.max(0, remote.attemptedCount - remote.wrongCount),
                    accuracy: remote.accuracyPercent,
                    status:
                      remote.masteryStatus === 'mastered'
                        ? 'Mastered'
                        : remote.accuracyPercent >= 60
                        ? 'Solid'
                        : 'Needs Revision',
                  }
                }
                return t
              })

              // 2. Prepend any newly practiced topics not in initial list
              const existingSlugs = new Set(updatedTopics.map((t) => t.topicSlug))
              for (const remote of res.topicProgressList) {
                if (!existingSlugs.has(remote.topicSlug)) {
                  updatedTopics.unshift({
                    topicId: remote.topicId,
                    topicSlug: remote.topicSlug,
                    title: remote.topicTitle,
                    subjectCode: remote.subject?.code || 'PHARM',
                    subjectName: remote.subject?.name || 'Pharmacology',
                    subjectSlug: remote.subject?.slug || 'pharmacology',
                    attempted: remote.attemptedCount,
                    correct: Math.max(0, remote.attemptedCount - remote.wrongCount),
                    accuracy: remote.accuracyPercent,
                    status:
                      remote.masteryStatus === 'mastered'
                        ? 'Mastered'
                        : remote.accuracyPercent >= 60
                        ? 'Solid'
                        : 'Needs Revision',
                  })
                  existingSlugs.add(remote.topicSlug)
                }
              }
            }

            return {
              ...prev,
              overall: {
                ...prev.overall,
                totalAttempted: Math.max(prev.overall.totalAttempted, bAttempted),
                totalCorrect: Math.max(prev.overall.totalCorrect, bCorrect),
                overallAccuracy: bAttempted > 0 ? bAccuracy : prev.overall.overallAccuracy,
                masteredCount: Math.max(prev.overall.masteredCount, bMastered),
              },
              subjectBreakdown: updatedSubjects,
              topicBreakdown: updatedTopics,
            }
          })
        }
      })
      .catch((err) => {
        console.warn('Backend progress summary load fallback:', err)
      })
  }, [])

  if (!user) return null

  // Initials
  const initials = user.name
    ? user.name
        .replace(/^(Dr\.|Dr)\s*/i, '')
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'DR'

  const handleExamChange = async (examId) => {
    if (examId === user.targetExam || isUpdatingExam) return
    setIsUpdatingExam(true)
    const res = await updateTargetExam(examId)
    setIsUpdatingExam(false)
    if (res?.success) {
      setSuccessNote(`Target updated to ${examId.replace('_', ' ')}`)
      setTimeout(() => setSuccessNote(''), 2500)
    }
  }

  // Filter topics based on active tab, search, and prioritize weak topics
  const filteredTopics = analytics.topicBreakdown
    .filter((t) => {
      // Search filter
      if (topicSearch.trim()) {
        const query = topicSearch.toLowerCase().trim()
        const matchesTitle = t.title?.toLowerCase().includes(query)
        const matchesSubtopic = t.subtopic?.toLowerCase().includes(query)
        const matchesSubject = t.subjectName?.toLowerCase().includes(query)
        if (!matchesTitle && !matchesSubtopic && !matchesSubject) return false
      }

      // Subject / status filter
      if (topicFilter === 'ALL') return true
      if (topicFilter === 'WEAK') return t.attempted > 0 && t.accuracy < 70
      return t.subjectCode === topicFilter
    })
    .sort((a, b) => {
      // Prioritize weak/attempted topics first so the most actionable items appear on page 1
      const aWeak = a.attempted > 0 && a.accuracy < 70 ? 2 : a.attempted > 0 ? 1 : 0
      const bWeak = b.attempted > 0 && b.accuracy < 70 ? 2 : b.attempted > 0 ? 1 : 0
      if (aWeak !== bWeak) return bWeak - aWeak
      return 0
    })

  const totalTopicPages = Math.ceil(filteredTopics.length / TOPICS_PER_PAGE) || 1
  const topicStartIndex = (topicPage - 1) * TOPICS_PER_PAGE
  const paginatedTopics = filteredTopics.slice(
    topicStartIndex,
    topicStartIndex + TOPICS_PER_PAGE
  )

  const SUBJECT_ICONS = { PHARM: Pill, PATH: Microscope, PSM: ShieldCheck }

  const statusFor = (accuracy, attempted) => {
    if (attempted === 0) return { label: 'Not attempted', tone: 'text-muted', bar: 'bg-rule' }
    if (accuracy >= 80) return { label: `${accuracy}%, mastered`, tone: 'text-success', bar: 'bg-success' }
    if (accuracy >= 60) return { label: `${accuracy}%, solid`, tone: 'text-warn', bar: 'bg-warn' }
    return { label: `${accuracy}%, needs revision`, tone: 'text-error', bar: 'bg-error' }
  }

  // Study phase, read straight from the user's own accuracy. No rank or percentile claims.
  const overallAcc = analytics.overall.overallAccuracy || 0
  const totalAtt = analytics.overall.totalAttempted || 0
  let phase = {
    title: 'Foundation phase',
    detail: 'Solve 20 questions to see where you stand.',
    tone: 'text-muted',
  }
  if (totalAtt >= 20) {
    if (overallAcc >= 80) {
      phase = { title: 'Exam-ready recall', detail: 'Keep a daily sprint going to hold it.', tone: 'text-success' }
    } else if (overallAcc >= 65) {
      phase = { title: 'Solid recall', detail: 'Clear your weak topics to move up.', tone: 'text-accent' }
    } else {
      phase = { title: 'Drill phase', detail: 'Start with topics under 70%.', tone: 'text-warn' }
    }
  }

  const stats = [
    { label: 'Accuracy', value: `${analytics.overall.overallAccuracy}%`, note: `${analytics.overall.totalCorrect} of ${analytics.overall.totalAttempted} correct`, icon: TrendingUp },
    { label: 'MCQs done', value: analytics.overall.totalAttempted, note: 'Clinical vignettes', icon: Target },
    { label: 'Mastered', value: analytics.overall.masteredCount, note: 'At 80% or above', icon: Award },
    { label: 'Topics', value: analytics.overall.totalTopicsTracked, note: 'Tracked so far', icon: BookOpen },
  ]

  const topicFilters = [
    { id: 'ALL', label: 'All' },
    { id: 'PHARM', label: 'Pharma' },
    { id: 'PATH', label: 'Path' },
    { id: 'PSM', label: 'PSM' },
    { id: 'WEAK', label: 'Under 70%' },
  ]

  return (
    <div className="w-full min-w-0 pt-6 flex flex-col gap-6">
      {/* Identity */}
      <section className="glass p-5 flex flex-col gap-4" aria-label="Your profile">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="w-14 h-14 rounded-card bg-brand text-white font-display text-xl flex items-center justify-center shrink-0">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl truncate">{user.name}</h1>
            <p className="text-sm text-muted truncate">{user.email}</p>
          </div>
          <button type="button" onClick={logout} aria-label="Sign out" className="btn btn-ghost btn-icon rounded-full -mr-2 hover:text-error">
            <LogOut className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="well p-3 flex items-start gap-3">
          <Activity className={cn('w-5 h-5 mt-0.5', phase.tone)} aria-hidden="true" />
          <div className="min-w-0">
            <p className={cn('text-sm', phase.tone)}>{phase.title}</p>
            <p className="text-sm text-ink-2">{phase.detail}</p>
          </div>
        </div>

        <div role="group" aria-labelledby="profile-exam-label" className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <p id="profile-exam-label" className="text-sm text-ink-2">Target exam</p>
            {/* Fixed-height status slot: the note never pushes the layout */}
            <p className="text-xs text-success min-h-[1rem] inline-flex items-center gap-1" aria-live="polite">
              {successNote && (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {successNote}
                </>
              )}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-input bg-paper">
            {EXAMS.map((exam) => {
              const isSelected = user.targetExam === exam.id
              return (
                <button
                  key={exam.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleExamChange(exam.id)}
                  disabled={isUpdatingExam}
                  className={cn(
                    'h-10 rounded-[8px] text-sm cursor-pointer transition-colors duration-short ease-out disabled:cursor-wait',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                    isSelected ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                  )}
                >
                  {exam.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-rule flex items-center gap-3">
          <Smartphone className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink">{isStandalone ? 'Installed on this device' : 'Add to home screen'}</p>
            <p className="text-xs text-muted">{isStandalone ? 'Running full screen' : 'Open ClinIQ in one tap'}</p>
          </div>
          <button type="button" onClick={() => setIsInstallModalOpen(true)} className="btn btn-quiet shrink-0">
            {isStandalone ? <Check className="w-4 h-4 text-success" aria-hidden="true" /> : <PlusSquare className="w-4 h-4" aria-hidden="true" />}
            {isStandalone ? 'Installed' : 'Add shortcut'}
          </button>
        </div>
      </section>

      {/* Scorecard */}
      <section aria-labelledby="profile-stats-title" className="flex flex-col gap-3">
        <h2 id="profile-stats-title" className="visually-hidden">Your numbers</h2>
        <dl className="grid grid-cols-2 gap-[var(--gap-columns)]">
          {stats.map((st) => {
            const Icon = st.icon
            return (
              <div key={st.label} className="glass p-4 flex flex-col gap-1 min-w-0">
                <dt className="flex items-center justify-between gap-2 text-sm text-ink-2">
                  {st.label}
                  <Icon className="w-4 h-4 text-muted" aria-hidden="true" />
                </dt>
                <dd className="figure text-2xl text-ink tabular">{st.value}</dd>
                <dd className="text-xs text-muted truncate">{st.note}</dd>
              </div>
            )
          })}
        </dl>
      </section>

      {/* Subjects */}
      <section aria-labelledby="profile-subjects-title" className="flex flex-col gap-3">
        <h2 id="profile-subjects-title">By subject</h2>
        <ul className="flex flex-col gap-2">
          {analytics.subjectBreakdown.map((subj) => {
            const Icon = SUBJECT_ICONS[subj.code] || Activity
            return (
              <li key={subj.code} className="glass p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-10 h-10 rounded-input bg-paper-3 text-accent flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base truncate">{subj.name}</h3>
                    <p className="text-xs text-muted tabular">
                      {subj.correct} of {subj.attempted} correct
                    </p>
                  </div>
                  <p className="figure text-xl text-ink tabular shrink-0">{subj.accuracy}%</p>
                </div>
                <div
                  className="h-1.5 w-full rounded-full bg-paper overflow-hidden"
                  role="progressbar"
                  aria-label={`${subj.name} accuracy`}
                  aria-valuenow={subj.accuracy}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full rounded-full bg-accent origin-left" style={{ transform: `scaleX(${Math.max(0.04, subj.accuracy / 100)})` }} />
                </div>
                <button
                  type="button"
                  onClick={() => onStartPracticeSubject && onStartPracticeSubject(subj.slug)}
                  className="btn btn-quiet w-full"
                >
                  Practice {subj.name}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Topics */}
      <section aria-labelledby="profile-topics-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="profile-topics-title">By topic</h2>
          <span className="text-sm text-muted tabular">{filteredTopics.length} topics</span>
        </div>

        <div className="-mx-[var(--gutter)] overflow-x-auto no-scrollbar">
          <div role="group" aria-label="Filter topics" className="flex items-center gap-2 px-[var(--gutter)] w-max">
            {topicFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={topicFilter === f.id}
                onClick={() => {
                  setTopicFilter(f.id)
                  setTopicPage(1)
                }}
                className="chip"
              >
                {f.id === 'WEAK' && <AlertTriangle className="w-3.5 h-3.5 text-warn" aria-hidden="true" />}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <label htmlFor="profile-topic-search" className="visually-hidden">
            Search your topics
          </label>
          <Search className="w-5 h-5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="profile-topic-search"
            name="topic"
            type="search"
            autoComplete="off"
            value={topicSearch}
            onChange={(e) => {
              setTopicSearch(e.target.value)
              setTopicPage(1)
            }}
            placeholder="Warfarin, malaria, myeloma"
            className="field pl-11 pr-11"
          />
          {topicSearch && (
            <button
              type="button"
              onClick={() => {
                setTopicSearch('')
                setTopicPage(1)
              }}
              aria-label="Clear search"
              className="btn btn-ghost btn-icon rounded-full absolute right-0 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {paginatedTopics.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {paginatedTopics.map((topic) => {
              const st = statusFor(topic.accuracy, topic.attempted)
              return (
                <li key={topic.topicId} className="glass p-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTopic(topic.topicSlug)}
                    className="text-left flex flex-col gap-1 cursor-pointer rounded-input focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <span className="flex items-center gap-2 text-xs min-w-0">
                      <span className="text-muted shrink-0">{topic.subjectCode}</span>
                      <span className={cn('truncate', st.tone)}>{st.label}</span>
                    </span>
                    <span className="font-display text-base text-ink line-clamp-2">{topic.title}</span>
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 rounded-full bg-paper overflow-hidden" aria-hidden="true">
                      <div className={cn('h-full rounded-full origin-left', st.bar)} style={{ transform: `scaleX(${Math.max(0.06, topic.accuracy / 100)})` }} />
                    </div>
                    <span className="text-xs text-muted tabular shrink-0">
                      {topic.correct} of {topic.attempted}
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartPracticeTopic && onStartPracticeTopic(topic.topicSlug, topic.subjectSlug)}
                      className="btn btn-quiet -my-1 shrink-0"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Practice
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="glass p-5 flex flex-col gap-2">
            <p className="font-display text-base text-ink">No topics here</p>
            <p className="text-sm text-ink-2">
              {topicSearch ? `Nothing matches “${topicSearch}”. Clear the search to see all topics.` : 'Pick another filter to see your topics.'}
            </p>
          </div>
        )}

        {totalTopicPages > 1 && (
          <nav aria-label="Topic pages" className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted tabular">
              {topicStartIndex + 1} to {Math.min(topicStartIndex + TOPICS_PER_PAGE, filteredTopics.length)} of {filteredTopics.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTopicPage((p) => Math.max(1, p - 1))}
                disabled={topicPage === 1}
                aria-label="Previous page"
                className="btn btn-quiet btn-icon"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <span className="text-sm text-ink-2 tabular min-w-[3.5rem] text-center">
                {topicPage} / {totalTopicPages}
              </span>
              <button
                type="button"
                onClick={() => setTopicPage((p) => Math.min(totalTopicPages, p + 1))}
                disabled={topicPage === totalTopicPages}
                aria-label="Next page"
                className="btn btn-quiet btn-icon"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </section>

      <InstallShortcutModal isOpen={isInstallModalOpen} onClose={() => setIsInstallModalOpen(false)} />
    </div>
  )
}
