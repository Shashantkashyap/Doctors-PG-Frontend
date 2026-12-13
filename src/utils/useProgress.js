import { useEffect, useState } from 'react'
import { analyticsStore, mcqIndexOf } from './analyticsStore'

const SUBJECT_BY_PREFIX = {
  pharm: { code: 'PHARM', name: 'Pharmacology', slug: 'pharmacology' },
  path: { code: 'PATH', name: 'Pathology', slug: 'pathology' },
  psm: { code: 'PSM', name: 'PSM / Community Medicine', slug: 'psm' },
  micro: { code: 'MICRO', name: 'Microbiology', slug: 'microbiology' },
}

/** Topic slugs carry their subject: "psm-ntep" -> PSM */
export function subjectFromSlug(slug) {
  return SUBJECT_BY_PREFIX[String(slug || '').split('-')[0]] || null
}

/** The user's progress summary, live: re-renders on every answer and on every server sync. */
export function useProgress({ sync = true } = {}) {
  const [summary, setSummary] = useState(() => analyticsStore.getAnalyticsSummary())

  useEffect(() => {
    const refresh = () => setSummary(analyticsStore.getAnalyticsSummary())
    const off = analyticsStore.subscribe(refresh)
    refresh()
    if (sync) analyticsStore.syncFromServer()
    return off
  }, [sync])

  return summary
}

/**
 * Record an answer locally (instant), send it to the server, then pull the fresh summary.
 * `question` is the MCQ object; its topic and index decide which question this is.
 */
export async function submitAnswer({ question, fallbackIndex, topic, optionIdx, isCorrect, timeSpentMs, apiService }) {
  const topicId = question?.topicId || topic?.id || topic?._id || null
  const topicSlug = question?.topicSlug || topic?.slug || null
  const mcqIndex = mcqIndexOf(question, fallbackIndex)
  // v3: every question carries a stable id (`<topicId>_core_<n>` or a bank id). Answering the
  // same question twice, from any screen, replaces the first answer instead of adding to it.
  const questionId = question?.questionId || (topicId && Number.isInteger(mcqIndex) ? `${topicId}_core_${mcqIndex}` : null)
  const questionKey = questionId || `${topicId || topicSlug}#${mcqIndex}`

  analyticsStore.recordAttempt({
    questionKey,
    topicId,
    topicSlug,
    topicTitle: question?.topicTitle || topic?.title,
    subject: question?.subject || topic?.subject || subjectFromSlug(topicSlug),
    isCorrect,
  })

  if (!topicId && !topicSlug) return { ok: false }
  // Offline fallback questions have no server id: keep them on this device only
  const isServerQuestion = Boolean(question?.questionId) || /^[a-f0-9]{24}$/i.test(String(topicId || ''))
  if (!isServerQuestion) return { ok: false }
  try {
    await apiService.recordAttempt({
      topicId: topicId || topicSlug,
      ...(questionId ? { questionId } : { mcqIndex }),
      selectedOptionIndex: optionIdx,
      isCorrect,
      timeSpentMs: Math.max(0, Math.round(timeSpentMs || 0)),
    })
    analyticsStore.markSent(questionKey)
    analyticsStore.syncFromServer()
    return { ok: true }
  } catch (err) {
    console.warn('Answer not sent, kept on this device:', err)
    return { ok: false }
  }
}
