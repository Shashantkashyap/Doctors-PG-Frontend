import React, { useState } from 'react'
import { ChevronRight, Camera } from 'lucide-react'
import { groupByTopic } from './usePhotos'
import PhotoViewer from './PhotoViewer'
import { formatDate } from '../../utils/photos'

/** All the user's photos, grouped under the topic each belongs to. */
export default function PhotoAlbum({ photos, setPhotos, loading, onSelectTopic }) {
  const [viewer, setViewer] = useState(null) // { group, index }
  const groups = groupByTopic(photos)

  if (loading && photos.length === 0) {
    return (
      <ul className="flex flex-col gap-2" aria-busy="true" aria-label="Loading photos">
        {Array.from({ length: 2 }).map((_, i) => (
          <li key={i} className="glass p-4 flex flex-col gap-3">
            <div className="skeleton h-4 w-1/2" />
            <div className="grid grid-cols-4 gap-2">{Array.from({ length: 4 }).map((__, j) => <div key={j} className="skeleton aspect-square rounded-input" />)}</div>
          </li>
        ))}
      </ul>
    )
  }

  if (photos.length === 0) {
    return (
      <div className="glass p-6 flex flex-col items-start gap-3">
        <span aria-hidden="true" className="text-accent"><Camera className="w-5 h-5" /></span>
        <p className="font-display font-bold text-lg text-ink">No photos yet</p>
        <p className="text-sm text-ink-2">
          Open any topic and use <span className="text-ink">My photos</span> to keep a picture of your notes, a class diagram or a page with it. They collect here, by topic.
        </p>
      </div>
    )
  }

  const open = viewer ? groups.find((g) => (g.topic?.slug || '') === viewer.slug) : null

  return (
    <>
      <ul className="flex flex-col gap-2">
        {groups.map((g) => (
          <li key={g.topic?.slug} className="glass p-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => g.topic && onSelectTopic?.(g.topic.slug)}
              className="flex items-center justify-between gap-2 text-left cursor-pointer rounded-input focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-muted">
                  {g.topic?.subject?.code || 'Topic'} · {g.photos.length} {g.photos.length === 1 ? 'photo' : 'photos'} · {formatDate(g.photos[0].createdAt)}
                </span>
                <span className="font-display text-base text-ink line-clamp-2">{g.topic?.title || 'Topic'}</span>
              </span>
              <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden="true" />
            </button>
            <ul className="grid grid-cols-4 gap-2" aria-label={`Photos for ${g.topic?.title || 'this topic'}`}>
              {g.photos.slice(0, 8).map((p, i) => (
                <li key={p.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setViewer({ slug: g.topic?.slug || '', index: i })}
                    aria-label={p.caption ? `Open photo: ${p.caption}` : `Open photo ${i + 1}`}
                    className="block w-full aspect-square rounded-input overflow-hidden bg-paper-3 cursor-pointer press focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <img src={p.thumb} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                  {i === 7 && g.photos.length > 8 && (
                    <span className="pointer-events-none absolute inset-0 rounded-input bg-black/55 text-white text-sm font-medium flex items-center justify-center">
                      +{g.photos.length - 8}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {open && open.photos[viewer.index] && (
        <PhotoViewer
          photos={open.photos}
          index={viewer.index}
          onIndexChange={(index) => setViewer((v) => ({ ...v, index }))}
          onClose={() => setViewer(null)}
          onOpenTopic={(slug) => { setViewer(null); onSelectTopic?.(slug) }}
          onDeleted={(pid) => {
            setPhotos((list) => list.filter((p) => p.id !== pid))
            const left = open.photos.length - 1
            setViewer(left ? { ...viewer, index: Math.min(viewer.index, left - 1) } : null)
          }}
          onCaptionSaved={(pid, caption) => setPhotos((list) => list.map((p) => (p.id === pid ? { ...p, caption } : p)))}
        />
      )}
    </>
  )
}
