import React, { useState } from 'react'
import { Camera, ChevronRight } from 'lucide-react'
import { usePhotos } from './usePhotos'
import PhotoViewer from './PhotoViewer'

/** Profile card: how many photos, across how many topics, the latest few, and a way into all of them. */
export default function ProfilePhotos({ onOpenAll, onSelectTopic }) {
  const { photos, total, topicsCount, loading, error, setPhotos } = usePhotos({ limit: 12 })
  const [viewer, setViewer] = useState(null)
  if (error === 'signin') return null
  const latest = photos.slice(0, 6)

  return (
    <section aria-labelledby="profile-photos-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="profile-photos-title">My photos</h2>
        {total > 0 && (
          <button type="button" onClick={onOpenAll} className="text-sm text-accent inline-flex items-center gap-0.5 cursor-pointer">
            See all <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="glass p-4 flex flex-col gap-3">
        {loading ? (
          <div className="grid grid-cols-6 gap-1.5">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton aspect-square rounded-input" />)}</div>
        ) : total === 0 ? (
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0" aria-hidden="true">
              <Camera className="w-5 h-5" />
            </span>
            <p className="text-sm text-ink-2">
              Keep photos of your own notes with any topic. Open a topic and tap <span className="text-ink">Take photo</span> under My photos.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-ink-2">
              <span className="figure text-2xl text-ink tabular mr-1">{total}</span>
              {total === 1 ? 'photo' : 'photos'} across <span className="text-ink tabular">{topicsCount}</span> {topicsCount === 1 ? 'topic' : 'topics'}
            </p>
            <ul className="grid grid-cols-6 gap-1.5" aria-label="Latest photos">
              {latest.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setViewer(i)}
                    aria-label={`Open photo for ${p.topic?.title || 'topic'}`}
                    className="block w-full aspect-square rounded-input overflow-hidden bg-paper-3 cursor-pointer press focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <img src={p.thumb} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {viewer !== null && latest[viewer] && (
        <PhotoViewer
          photos={latest}
          index={viewer}
          onIndexChange={setViewer}
          onClose={() => setViewer(null)}
          onOpenTopic={(slug) => { setViewer(null); onSelectTopic?.(slug) }}
          onDeleted={(pid) => { setPhotos((l) => l.filter((p) => p.id !== pid)); setViewer(null) }}
          onCaptionSaved={(pid, caption) => setPhotos((l) => l.map((p) => (p.id === pid ? { ...p, caption } : p)))}
        />
      )}
    </section>
  )
}
