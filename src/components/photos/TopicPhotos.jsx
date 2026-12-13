import React, { useRef, useState } from 'react'
import { Camera, ImagePlus, Loader2, AlertCircle, X } from 'lucide-react'
import { apiService } from '../../api/client'
import { compressPhoto, notifyPhotosChanged, photoErrorMessage } from '../../utils/photos'
import { usePhotos } from './usePhotos'
import PhotoViewer from './PhotoViewer'
import { cn } from '../../utils/cn'

export const MAX_PER_TOPIC = 20

/**
 * "My photos" on a topic: the user's own notes, a class diagram, a page from a book, kept next to
 * this capsule for revision. Several photos per topic; pick many at once from the gallery.
 */
export default function TopicPhotos({ topicSlug, topicTitle, id = 'my-photos' }) {
  const { photos, total, loading, error, setPhotos } = usePhotos({ topicSlug, limit: MAX_PER_TOPIC })
  const [pending, setPending] = useState([]) // { key, preview, status: 'working' | 'error', message }
  const [viewer, setViewer] = useState(null)
  const cameraRef = useRef(null)
  const galleryRef = useRef(null)

  const room = Math.max(0, MAX_PER_TOPIC - total - pending.filter((p) => p.status === 'working').length)

  const addFiles = async (fileList) => {
    const files = [...(fileList || [])].filter((f) => /^image\//.test(f.type) || !f.type)
    if (!files.length) return
    const accepted = files.slice(0, room)
    const skipped = files.length - accepted.length
    const items = accepted.map((f, i) => ({ key: `${Date.now()}-${i}`, file: f, preview: URL.createObjectURL(f), status: 'working' }))
    if (skipped > 0) {
      items.push({ key: `skip-${Date.now()}`, status: 'error', message: `${skipped} not added: a topic holds up to ${MAX_PER_TOPIC} photos.` })
    }
    setPending((p) => [...p, ...items])

    // One at a time: keeps memory low on phones and the order matches the pick order
    for (const item of items.filter((x) => x.file)) {
      try {
        const c = await compressPhoto(item.file)
        const res = await apiService.uploadPhoto({ topicId: topicSlug, image: c.image, thumb: c.thumb, width: c.width, height: c.height })
        setPhotos((list) => [res.photo, ...list])
        setPending((p) => p.filter((x) => x.key !== item.key))
        URL.revokeObjectURL(item.preview)
        notifyPhotosChanged()
      } catch (e) {
        setPending((p) => p.map((x) => (x.key === item.key ? { ...x, status: 'error', message: photoErrorMessage(e) } : x)))
      }
    }
  }

  const dismiss = (key) =>
    setPending((p) => {
      const it = p.find((x) => x.key === key)
      if (it?.preview) URL.revokeObjectURL(it.preview)
      return p.filter((x) => x.key !== key)
    })

  const errors = pending.filter((p) => p.status === 'error')
  const working = pending.filter((p) => p.status === 'working')
  const empty = !loading && photos.length === 0 && working.length === 0

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="glass px-4 py-5 sm:px-5 flex flex-col gap-4 min-w-0 scroll-mt-24">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h2 id={`${id}-title`} className="text-base">My photos</h2>
          <p className="text-xs text-muted">
            {total > 0 ? `${total} saved · only you can see these` : 'Your own notes and diagrams for this topic · only you can see these'}
          </p>
        </div>
      </div>

      {error === 'signin' ? (
        <p className="text-sm text-ink-2">Sign in to save photos with this topic.</p>
      ) : (
        <>
          {empty ? (
            <div className="well p-4 flex items-start gap-3">
              <span className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0" aria-hidden="true">
                <Camera className="w-5 h-5" />
              </span>
              <p className="text-sm text-ink-2">
                Something from class or your notes that is not in this capsule? Take a photo and it stays with {topicTitle ? <span className="text-ink">{topicTitle}</span> : 'this topic'}, in Saved and on your profile.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-3 sm:grid-cols-4 gap-2" aria-label="Photos for this topic" aria-busy={loading}>
              {working.map((p) => (
                <li key={p.key} className="relative aspect-square rounded-input overflow-hidden bg-paper-3">
                  <img src={p.preview} alt="" className="w-full h-full object-cover opacity-50" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin keep-motion text-ink" aria-label="Saving photo" />
                  </span>
                </li>
              ))}
              {loading && photos.length === 0
                ? Array.from({ length: 3 }).map((_, i) => <li key={i} className="skeleton aspect-square rounded-input" />)
                : photos.map((p, i) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setViewer(i)}
                        aria-label={p.caption ? `Open photo: ${p.caption}` : `Open photo ${i + 1}`}
                        className="relative block w-full aspect-square rounded-input overflow-hidden bg-paper-3 cursor-pointer press focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
                      >
                        <img src={p.thumb} alt="" loading="lazy" className="w-full h-full object-cover" />
                        {p.caption && (
                          <span className="absolute inset-x-0 bottom-0 px-1.5 pb-1 pt-4 text-[11px] leading-tight text-white text-left line-clamp-2 bg-gradient-to-t from-black/70 to-transparent">
                            {p.caption}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
            </ul>
          )}

          {errors.map((e) => (
            <div key={e.key} role="alert" className="flex items-start gap-2 text-sm text-error">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{e.message}</span>
              <button type="button" onClick={() => dismiss(e.key)} aria-label="Dismiss" className="-m-1 p-1 cursor-pointer">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => cameraRef.current?.click()} disabled={room === 0} className="btn btn-quiet justify-center">
              <Camera className="w-4 h-4" aria-hidden="true" />
              Take photo
            </button>
            <button type="button" onClick={() => galleryRef.current?.click()} disabled={room === 0} className="btn btn-quiet justify-center">
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
              From gallery
            </button>
          </div>
          {room === 0 && <p className="text-xs text-muted">This topic has {MAX_PER_TOPIC} photos, the most it can hold. Delete one to add another.</p>}

          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
          <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
        </>
      )}

      {viewer !== null && photos[viewer] && (
        <PhotoViewer
          photos={photos}
          index={viewer}
          onIndexChange={setViewer}
          onClose={() => setViewer(null)}
          onDeleted={(pid) => {
            const next = photos.filter((p) => p.id !== pid)
            setPhotos(() => next)
            setViewer(next.length ? Math.min(viewer, next.length - 1) : null)
          }}
          onCaptionSaved={(pid, caption) => setPhotos((list) => list.map((p) => (p.id === pid ? { ...p, caption } : p)))}
        />
      )}
    </section>
  )
}
