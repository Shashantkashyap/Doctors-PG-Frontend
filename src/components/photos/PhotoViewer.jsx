import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Loader2, Pencil, Trash2, X, Check, BookOpen } from 'lucide-react'
import { apiService } from '../../api/client'
import { forgetFullImage, formatDate, getFullImageUrl, notifyPhotosChanged } from '../../utils/photos'
import { cn } from '../../utils/cn'

/**
 * Full-screen viewer for a set of photos: swipe or arrows to move, pinch/double-tap zoom (native
 * via a scrollable zoom layer), caption edit, delete with confirm, and a link back to the topic.
 */
export default function PhotoViewer({ photos, index, onClose, onIndexChange, onOpenTopic, onDeleted, onCaptionSaved }) {
  const photo = photos[index]
  const [url, setUrl] = useState(null)
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(false)
  const [editing, setEditing] = useState(false)
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const touch = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!photo) return
    let alive = true
    setUrl(null)
    setFailed(false)
    setZoom(false)
    setEditing(false)
    setConfirmDelete(false)
    setCaption(photo.caption || '')
    getFullImageUrl(photo)
      .then((u) => alive && setUrl(u))
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [photo?.id])

  // Lock page scroll and focus Close once, when the viewer opens
  useEffect(() => {
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      root.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (editing) return
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!photo) return null

  function go(step) {
    const next = index + step
    if (next >= 0 && next < photos.length) onIndexChange(next)
  }

  const saveCaption = async () => {
    setBusy(true)
    try {
      await apiService.updatePhotoCaption(photo.id, caption.trim())
      onCaptionSaved?.(photo.id, caption.trim())
      notifyPhotosChanged()
      setEditing(false)
    } catch {
      // keep the editor open so nothing typed is lost
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await apiService.deletePhoto(photo.id)
      forgetFullImage(photo.id)
      onDeleted?.(photo.id)
      notifyPhotosChanged()
    } catch {
      setConfirmDelete(false)
    } finally {
      setBusy(false)
    }
  }

  // Portal to <body>: a glass card (backdrop-filter) would otherwise trap a fixed overlay inside it
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Photo" className="fixed inset-0 z-modal bg-black text-white flex flex-col animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center gap-2 px-2 shrink-0" style={{ paddingTop: 'calc(var(--sat) + 6px)', minHeight: 'calc(var(--sat) + 56px)' }}>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photo" className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer">
          <X className="w-6 h-6" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          {photo.topic && (
            <button
              type="button"
              onClick={() => onOpenTopic?.(photo.topic.slug)}
              disabled={!onOpenTopic}
              className="block max-w-full text-left text-sm font-medium truncate enabled:hover:underline enabled:cursor-pointer"
            >
              {photo.topic.title}
            </button>
          )}
          <p className="text-xs text-white/60 tabular">
            {photos.length > 1 && `${index + 1} of ${photos.length} · `}
            {formatDate(photo.createdAt)}
          </p>
        </div>
        {onOpenTopic && photo.topic && (
          <button type="button" onClick={() => onOpenTopic(photo.topic.slug)} aria-label="Open topic" className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={() => setConfirmDelete(true)} aria-label="Delete photo" className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer">
          <Trash2 className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Image: tap to zoom, swipe to move */}
      <div
        className={cn('relative flex-1 min-h-0', zoom ? 'overflow-auto' : 'overflow-hidden flex items-center justify-center')}
        onTouchStart={(e) => {
          if (zoom || e.touches.length > 1) return
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }}
        onTouchEnd={(e) => {
          if (!touch.current || zoom) return
          const dx = e.changedTouches[0].clientX - touch.current.x
          const dy = e.changedTouches[0].clientY - touch.current.y
          touch.current = null
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
        }}
      >
        {url ? (
          <img
            src={url}
            onError={() => setFailed(true) || setUrl(null)}
            alt={photo.caption || `Your photo for ${photo.topic?.title || 'this topic'}`}
            onClick={() => setZoom((z) => !z)}
            className={cn('select-none', zoom ? 'max-w-none w-[200%] cursor-zoom-out' : 'max-w-full max-h-full object-contain cursor-zoom-in')}
            draggable={false}
          />
        ) : failed ? (
          <p className="text-sm text-white/70 px-6 text-center">This photo could not load. Check your connection and open it again.</p>
        ) : (
          <>
            {photo.thumb && <img src={photo.thumb} alt="" aria-hidden="true" className="max-w-full max-h-full object-contain blur-sm opacity-60" />}
            <Loader2 className="absolute w-8 h-8 animate-spin keep-motion text-white/80" aria-label="Loading photo" />
          </>
        )}

        {photos.length > 1 && !zoom && (
          <>
            <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous photo" className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 items-center justify-center disabled:opacity-30 cursor-pointer">
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} disabled={index === photos.length - 1} aria-label="Next photo" className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 items-center justify-center disabled:opacity-30 cursor-pointer">
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Caption / delete confirm */}
      <div className="shrink-0 px-4 pt-3 bg-gradient-to-t from-black via-black/90 to-transparent" style={{ paddingBottom: 'calc(var(--sab) + 14px)' }}>
        {confirmDelete ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm">Delete this photo? It is removed from this topic, Saved and your profile. This cannot be undone.</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="flex-1 h-11 rounded-full bg-white/10 text-sm cursor-pointer">
                Keep it
              </button>
              <button type="button" onClick={remove} disabled={busy} className="flex-1 h-11 rounded-full bg-[var(--color-error)] text-white text-sm font-medium cursor-pointer disabled:opacity-60">
                {busy ? 'Deleting…' : 'Delete photo'}
              </button>
            </div>
          </div>
        ) : editing ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="photo-caption-edit" className="text-xs text-white/60">Caption</label>
            <textarea
              id="photo-caption-edit"
              value={caption}
              onChange={(e) => setCaption(e.target.value.slice(0, 280))}
              rows={2}
              autoFocus
              placeholder="What this photo is for, e.g. ‘Sir’s flowchart for AML subtypes’"
              className="w-full rounded-input bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-white/40"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { setEditing(false); setCaption(photo.caption || '') }} className="h-10 px-4 rounded-full text-sm hover:bg-white/10 cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={saveCaption} disabled={busy} className="h-10 px-4 rounded-full bg-white text-black text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60">
                <Check className="w-4 h-4" aria-hidden="true" />
                {busy ? 'Saving…' : 'Save caption'}
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setEditing(true)} className="w-full min-h-[44px] text-left flex items-start gap-3 cursor-pointer rounded-input">
            <span className={cn('flex-1 text-sm break-words', photo.caption ? 'text-white' : 'text-white/50')}>
              {photo.caption || 'Add a caption'}
            </span>
            <Pencil className="w-4 h-4 text-white/60 mt-0.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>,
    document.body
  )
}
