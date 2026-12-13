/**
 * Progress store: the user's own subject-wise and topic-wise accuracy.
 *
 * The server is the source of truth (`/progress/summary`). It counts each question once per
 * user, by topic and question index. This store keeps, per signed-in user:
 *   - snapshot: the last summary the server sent, so the numbers show offline and at first paint
 *   - pending:  answers given on this device that the snapshot does not include yet, one entry
 *               per question (answering a question again replaces it, never double counts)
 *
 * Nothing is seeded: a new user starts at zero.
 */
import { apiService } from '../api/client'

const KEY_PREFIX = 'cliniq_progress_v2:'
const LEGACY_KEY = 'medrecall_analytics_v1' // held seeded demo numbers; removed on first read
const EVENT = 'cliniq:progress'

const KNOWN_SUBJECTS = [
  { code: 'PHARM', name: 'Pharmacology', slug: 'pharmacology' },
  { code: 'PATH', name: 'Pathology', slug: 'pathology' },
  { code: 'PSM', name: 'PSM / Community Medicine', slug: 'psm' },
  { code: 'MICRO', name: 'Microbiology', slug: 'microbiology' },
]

function userKey() {
  try {
    const u = JSON.parse(localStorage.getItem('medrecall_user') || 'null')
    return KEY_PREFIX + (u?.id || u?._id || u?.email || 'guest')
  } catch {
    return KEY_PREFIX + 'guest'
  }
}

function load() {
  try {
    localStorage.removeItem(LEGACY_KEY)
    const raw = localStorage.getItem(userKey())
    if (raw) {
      const s = JSON.parse(raw)
      return { snapshot: s.snapshot || null, pending: s.pending || {} }
    }
  } catch {
    // unreadable: start clean
  }
  return { snapshot: null, pending: {} }
}

function save(state) {
  try {
    localStorage.setItem(userKey(), JSON.stringify(state))
  } catch (e) {
    console.warn('Could not save progress on this device:', e)
  }
  window.dispatchEvent(new Event(EVENT))
}

/** "<topicId>_core_3" -> 3 */
export function mcqIndexOf(question, fallback) {
  if (Number.isInteger(question?.coreIndex)) return question.coreIndex
  if (Number.isInteger(question?.mcqIndex)) return question.mcqIndex
  const m = /_(\d+)$/.exec(String(question?.id || '').replace(/-var-\d+$/, ''))
  return m ? Number(m[1]) : fallback
}

function normaliseSummary(res) {
  const s = res?.summary || {}
  const subjects = (s.subjectBreakdown || res?.subjectBreakdown || []).map((sb) => ({
    code: sb.code,
    name: sb.name,
    slug: sb.slug,
    topicsCount: sb.topicsCount || 0,
  }))
  const topics = (res?.topicProgressList || []).map((p) => {
    const attempted = p.attemptedCount || 0
    const correct = Number.isFinite(p.correctCount) ? p.correctCount : Math.max(0, attempted - (p.wrongCount || 0))
    return {
      topicId: p.topicId,
      topicSlug: p.topicSlug,
      title: p.topicTitle,
      subjectCode: p.subject?.code || null,
      subjectName: p.subject?.name || null,
      subjectSlug: p.subject?.slug || null,
      attempted,
      correct,
      lastAttemptedAt: p.lastPracticedAt || null,
    }
  })
  return { subjects, topics }
}

function statusOf(accuracy, attempted) {
  if (attempted === 0) return { status: 'Unattempted', statusType: 'neutral' }
  if (accuracy >= 80) return { status: 'Mastered', statusType: 'high' }
  if (accuracy >= 60) return { status: 'Solid', statusType: 'medium' }
  return { status: 'Needs Revision', statusType: 'low' }
}

const pct = (correct, attempted) => (attempted > 0 ? Math.round((correct / attempted) * 100) : 0)

let syncInFlight = null

export const analyticsStore = {
  EVENT,

  /**
   * Record one answer. `questionKey` must identify the question (topic + index), so a second
   * answer to the same question replaces the first instead of adding to the count.
   */
  recordAttempt({ questionKey, topicId, topicSlug, topicTitle, subject, isCorrect }) {
    if (!questionKey || (!topicId && !topicSlug)) return
    const state = load()
    state.pending[questionKey] = {
      topicId: topicId || null,
      topicSlug: topicSlug || null,
      title: topicTitle || null,
      subjectCode: subject?.code || null,
      subjectName: subject?.name || null,
      subjectSlug: subject?.slug || null,
      isCorrect: Boolean(isCorrect),
      at: Date.now(),
      sent: false,
    }
    save(state)
  },

  /** The server has stored this answer; the next snapshot will include it. */
  markSent(questionKey) {
    const state = load()
    if (state.pending[questionKey]) {
      state.pending[questionKey].sent = true
      state.pending[questionKey].sentAt = Date.now()
      save(state)
    }
  },

  /** Pull the server summary and make it the snapshot. Concurrent calls share one request. */
  syncFromServer() {
    if (syncInFlight) return syncInFlight
    const startedAt = Date.now()
    syncInFlight = apiService
      .getProgressSummary()
      .then((res) => {
        if (!res?.success) return
        const state = load()
        state.snapshot = { ...normaliseSummary(res), fetchedAt: startedAt }
        // Answers the server already had when this request started are inside the snapshot now
        for (const [k, p] of Object.entries(state.pending)) {
          if (p.sent && (p.sentAt || p.at) <= startedAt) delete state.pending[k]
        }
        save(state)
      })
      .catch((err) => console.warn('Progress sync failed, showing saved numbers:', err))
      .finally(() => {
        syncInFlight = null
      })
    return syncInFlight
  },

  /** Subscribe to changes. Returns an unsubscribe function. */
  subscribe(fn) {
    window.addEventListener(EVENT, fn)
    const onStorage = (e) => e.key === userKey() && fn()
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(EVENT, fn)
      window.removeEventListener('storage', onStorage)
    }
  },

  getAnalyticsSummary() {
    const { snapshot, pending } = load()

    // Topics: server rows, plus answers given since
    const topics = new Map()
    for (const t of snapshot?.topics || []) topics.set(t.topicSlug || t.topicId, { ...t })
    for (const p of Object.values(pending)) {
      const key = p.topicSlug || p.topicId
      const match =
        topics.get(key) || [...topics.values()].find((t) => (p.topicId && t.topicId === p.topicId) || (p.topicSlug && t.topicSlug === p.topicSlug))
      const row = match || {
        topicId: p.topicId,
        topicSlug: p.topicSlug,
        title: p.title,
        subjectCode: p.subjectCode,
        subjectName: p.subjectName,
        subjectSlug: p.subjectSlug,
        attempted: 0,
        correct: 0,
        lastAttemptedAt: null,
      }
      row.attempted += 1
      row.correct += p.isCorrect ? 1 : 0
      row.lastAttemptedAt = new Date(Math.max(Date.parse(row.lastAttemptedAt || 0) || 0, p.at)).toISOString()
      if (!match) topics.set(key, row)
    }

    // Subjects: the server's list (with topic totals), else the three live subjects
    const subjectMap = new Map()
    for (const s of snapshot?.subjects?.length ? snapshot.subjects : KNOWN_SUBJECTS) {
      subjectMap.set(s.code, { ...s, topicsCount: s.topicsCount || 0, attempted: 0, correct: 0, topicsPracticed: 0 })
    }

    let totalAttempted = 0
    let totalCorrect = 0
    let masteredCount = 0
    const topicBreakdown = [...topics.values()].map((t) => {
      const accuracy = pct(t.correct, t.attempted)
      totalAttempted += t.attempted
      totalCorrect += t.correct
      if (accuracy >= 80 && t.attempted >= 5) masteredCount++
      if (t.subjectCode) {
        if (!subjectMap.has(t.subjectCode)) {
          subjectMap.set(t.subjectCode, {
            code: t.subjectCode,
            name: t.subjectName || t.subjectCode,
            slug: t.subjectSlug,
            topicsCount: 0,
            attempted: 0,
            correct: 0,
            topicsPracticed: 0,
          })
        }
        const subj = subjectMap.get(t.subjectCode)
        subj.attempted += t.attempted
        subj.correct += t.correct
        subj.topicsPracticed += 1
      }
      return { ...t, accuracy, ...statusOf(accuracy, t.attempted) }
    })

    topicBreakdown.sort((a, b) => (Date.parse(b.lastAttemptedAt || 0) || 0) - (Date.parse(a.lastAttemptedAt || 0) || 0))

    const subjectBreakdown = [...subjectMap.values()].map((s) => {
      const accuracy = pct(s.correct, s.attempted)
      let status = 'Unattempted'
      if (s.attempted > 0) status = accuracy >= 75 ? 'Strong' : accuracy >= 60 ? 'Moderate' : 'Needs Drill'
      return { ...s, accuracy, status }
    })

    return {
      overall: {
        totalAttempted,
        totalCorrect,
        overallAccuracy: pct(totalCorrect, totalAttempted),
        masteredCount,
        totalTopicsTracked: topicBreakdown.length,
      },
      subjectBreakdown,
      topicBreakdown,
      syncedAt: snapshot?.fetchedAt || null,
    }
  },
}
