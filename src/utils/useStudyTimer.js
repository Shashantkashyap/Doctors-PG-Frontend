import { useEffect } from 'react'
import { flushEvents, trackEvent } from './usageTracker'

const IDLE_AFTER_MS = 90 * 1000 // no scroll, tap or key for 90 s: the reader has stopped
const MIN_SESSION_MS = 2000 // shorter visits are mis-taps, not reading
const ACTIVITY_EVENTS = ['scroll', 'pointerdown', 'keydown', 'touchstart', 'wheel']

/**
 * Measures active reading time for one topic in one study mode and sends it as `time_spent`
 * when the mode or topic changes, or the page is hidden (a session interrupted by switching
 * apps is sent in parts; the dashboard averages per event). Time counts only while the page is
 * visible and the reader is active. `endRef` marks the end of the view: if it scrolls into
 * sight, the session is sent with `reachedEnd: true`.
 *
 * @param {{ topicId: string|null, tab: string, endRef: React.RefObject<Element> }} params
 */
export function useStudyTimer({ topicId, tab, endRef }) {
  useEffect(() => {
    if (!topicId || !tab) return undefined
    const now = () => Date.now()
    const session = { activeMs: 0, since: null, lastActivity: now(), reachedEnd: false }

    const isVisible = () => document.visibilityState === 'visible'
    const pause = () => {
      if (session.since !== null) {
        // Count up to the moment the reader went idle, not to the moment we noticed
        const end = Math.min(now(), session.lastActivity + IDLE_AFTER_MS)
        session.activeMs += Math.max(0, end - session.since)
        session.since = null
      }
    }
    const resume = () => {
      if (session.since === null && isVisible()) session.since = now()
    }
    const onActivity = () => {
      if (session.since !== null && now() - session.lastActivity > IDLE_AFTER_MS) pause()
      session.lastActivity = now()
      resume()
    }
    // Send what has been read so far. Called when the page is hidden (app switched or closed:
    // React never unmounts then) and when the mode or topic changes.
    const report = () => {
      pause()
      if (session.activeMs >= MIN_SESSION_MS) {
        trackEvent('time_spent', {
          topicId,
          metadata: { timeSpentMs: Math.round(session.activeMs), cardTab: tab, reachedEnd: session.reachedEnd },
        })
      }
      session.activeMs = 0
    }
    const onVisibility = () => {
      if (isVisible()) return onActivity()
      report()
      flushEvents({ keepalive: true })
    }

    resume()
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    document.addEventListener('visibilitychange', onVisibility)

    let observer = null
    if (endRef?.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          session.reachedEnd = true
          observer.disconnect()
        }
      })
      observer.observe(endRef.current)
    }

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
      document.removeEventListener('visibilitychange', onVisibility)
      observer?.disconnect()
      report()
    }
  }, [topicId, tab, endRef])
}
