import { useCallback, useEffect, useState } from 'react'
import { apiService } from '../../api/client'
import { PHOTOS_EVENT } from '../../utils/photos'

/** The user's photos (all, or one topic's), refreshed whenever any screen saves or deletes one. */
export function usePhotos({ topicSlug, limit = 100, enabled = true } = {}) {
  const [state, setState] = useState({ photos: [], total: 0, topicsCount: 0, loading: enabled, error: null })

  const load = useCallback(() => {
    if (!enabled) return Promise.resolve()
    return apiService
      .listPhotos({ ...(topicSlug ? { topicId: topicSlug } : {}), limit })
      .then((d) => setState({ photos: d.photos || [], total: d.total || 0, topicsCount: d.topicsCount || 0, loading: false, error: null }))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: e?.response?.status === 401 ? 'signin' : 'network' })))
  }, [topicSlug, limit, enabled])

  useEffect(() => {
    setState((s) => ({ ...s, loading: enabled }))
    load()
    window.addEventListener(PHOTOS_EVENT, load)
    return () => window.removeEventListener(PHOTOS_EVENT, load)
  }, [load])

  return { ...state, reload: load, setPhotos: (fn) => setState((s) => ({ ...s, photos: fn(s.photos) })) }
}

/** Group newest-first photos by topic, keeping the topic order of each group's newest photo. */
export function groupByTopic(photos) {
  const map = new Map()
  for (const p of photos) {
    const key = p.topic?.slug || String(p.topicId)
    if (!map.has(key)) map.set(key, { topic: p.topic, photos: [] })
    map.get(key).photos.push(p)
  }
  return [...map.values()]
}
