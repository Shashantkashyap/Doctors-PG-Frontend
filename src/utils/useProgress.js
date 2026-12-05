import { useEffect, useState } from 'react'
import { analyticsStore, mcqIndexOf } from './analyticsStore'

const SUBJECT_BY_PREFIX = {
  pharm: { code: 'PHARM', name: 'Pharmacology', slug: 'pharmacology' },
  path: { code: 'PATH', name: 'Pathology', slug: 'pathology' },
  psm: { code: 'PSM', name: 'PSM / Community Medicine', slug: 'psm' },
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
  const questionKey = `${topicId || topicSlug}#${mcqIndex}`

  analyticsStore.recordAttempt({
    questionKey,
    topicId,
    topicSlug,
    topicTitle: question?.topicTitle || topic?.title,
    subject: question?.subject || topic?.subject || subjectFromSlug(topicSlug),
    isCorrect,
  })

  if (!topicId && !topicSlug) return { ok: false }
  try {
    await apiService.recordAttempt({ topicId: topicId || topicSlug, mcqIndex, selectedOptionIndex: optionIdx, isCorrect, timeSpentMs })
    analyticsStore.markSent(questionKey)
    analyticsStore.syncFromServer()
    return { ok: true }
  } catch (err) {
    console.warn('Answer not sent, kept on this device:', err)
    return { ok: false }
  }
}
