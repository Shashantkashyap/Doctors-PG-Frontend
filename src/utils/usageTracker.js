/**
 * Usage events for the founder dashboard: how long people read each study mode, whether they
 * reach the end, and how they move between 3-min, 10-min and Practice.
 *
 * Events are queued and sent in small batches to /analytics/track. When the page is hidden or
 * closed the queue is sent with `keepalive`, so the last reading session is not lost.
 * topic_view is not sent from here: the server logs it when the topic is fetched.
 */
import { API_BASE_URL } from '../api/client'

const ANON_KEY = 'cliniq_anon_id'
const FLUSH_EVERY_MS = 20000
const MAX_BATCH = 50 // the server accepts up to 50 events per request
const MAX_QUEUE = 200

let queue = []
let timer = null

function anonymousId() {
  try {
    let id = localStorage.getItem(ANON_KEY)
    if (!id) {
      id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `a-${Date.now()}-${Math.random().toString(36).slice(2)}`
      localStorage.setItem(ANON_KEY, id)
    }
    return id
  } catch {
    return null
  }
}

function send(events, { keepalive = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = localStorage.getItem('medrecall_token')
  if (token) headers.Authorization = `Bearer ${token}`
  const anon = anonymousId()
  return fetch(`${API_BASE_URL}/analytics/track`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ events, ...(anon ? { anonymousId: anon } : {}) }),
    keepalive,
  })
}

export function flushEvents({ keepalive = false } = {}) {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  while (queue.length) {
    const batch = queue.splice(0, MAX_BATCH)
    send(batch, { keepalive }).catch(() => {
      // Offline: keep the batch for the next flush; if the queue is full, the newest events win
      queue = [...batch, ...queue].slice(-MAX_QUEUE)
    })
    if (keepalive) break // browsers cap keepalive bodies at 64 KB in total; one batch is enough
  }
}

export function trackEvent(eventType, { topicId = null, metadata = {} } = {}) {
  queue.push({ eventType, ...(topicId ? { topicId: String(topicId) } : {}), metadata, timestamp: new Date().toISOString() })
  if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE)
  if (queue.length >= MAX_BATCH) flushEvents()
  else if (!timer) timer = setTimeout(() => flushEvents(), FLUSH_EVERY_MS)
}

if (typeof window !== 'undefined') {
  // pagehide covers closing the tab and leaving the PWA on iOS, where unload never fires
  window.addEventListener('pagehide', () => flushEvents({ keepalive: true }))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushEvents({ keepalive: true })
  })
}
