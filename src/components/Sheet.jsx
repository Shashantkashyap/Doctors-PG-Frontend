import React, { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../utils/cn'

/**
 * Bottom sheet. Always mounted so opening and closing are a transform, never a re-layout of the
 * page. Closed sheets are `inert`, so focus and screen readers skip them.
 *
 * Smoothness: the moving panel is opaque (no backdrop-filter, which re-blurs every frame), runs
 * on its own compositor layer, and the page under it stops scrolling while it is open. The grab
 * strip and header drag the sheet down; a long or fast drag closes it.
 */
export default function Sheet({ isOpen, onClose, title, description, icon, footer, children, className }) {
  const surfaceRef = useRef(null)
  const backdropRef = useRef(null)
  const drag = useRef(null)
  const titleId = useRef(`sheet-${Math.random().toString(36).slice(2, 8)}`).current

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    const root = document.documentElement
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const t = setTimeout(() => surfaceRef.current?.focus({ preventScroll: true }), 60)
    return () => {
      window.removeEventListener('keydown', onKey)
      root.style.overflow = prevOverflow
      clearTimeout(t)
    }
  }, [isOpen, onClose])

  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('button')) return
    drag.current = { y: e.clientY, dy: 0, t: performance.now() }
    surfaceRef.current.style.transition = 'none'
    backdropRef.current.style.transition = 'none'
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (!drag.current) return
    const raw = e.clientY - drag.current.y
    // Free travel downward, a stiff rubber band upward
    const dy = raw > 0 ? raw : raw / 6
    drag.current.dy = dy
    surfaceRef.current.style.transform = `translate3d(0, ${dy}px, 0)`
    const h = surfaceRef.current.offsetHeight || 1
    backdropRef.current.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / h))
  }

  const endDrag = () => {
    if (!drag.current) return
    const { dy, t } = drag.current
    drag.current = null
    const el = surfaceRef.current
    const velocity = dy / Math.max(1, performance.now() - t)
    el.style.transition = ''
    el.style.transform = ''
    backdropRef.current.style.transition = ''
    backdropRef.current.style.opacity = ''
    if (dy > el.offsetHeight * 0.25 || velocity > 0.6) onClose?.()
  }

  return (
    <div
      className={cn('sheet-root fixed inset-0 z-modal flex flex-col justify-end', !isOpen && 'pointer-events-none')}
      data-open={isOpen ? 'true' : 'false'}
      aria-hidden={!isOpen}
      inert={!isOpen ? '' : undefined}
    >
      <div ref={backdropRef} className="sheet-backdrop absolute inset-0 bg-scrim" onClick={onClose} aria-hidden="true" />

      <div
        ref={surfaceRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'sheet-surface relative w-full max-w-[var(--container)] mx-auto rounded-t-sheet',
          'flex flex-col max-h-[88dvh] overflow-hidden outline-none',
          className
        )}
      >
        <div
          className="sheet-grab shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div className="pt-2.5 pb-1 flex justify-center" aria-hidden="true">
            <span className="w-9 h-[5px] rounded-full bg-rule" />
          </div>

          <div className="px-5 pt-2 pb-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              {icon}
              <div className="min-w-0 flex flex-col gap-0.5">
                <h2 id={titleId} className="text-lg leading-tight line-clamp-3 text-balance">
                  {title}
                </h2>
                {description && <p className="text-sm text-muted">{description}</p>}
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="btn btn-quiet btn-icon rounded-full -mr-1 shrink-0">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 border-t border-rule">{children}</div>

        {footer && (
          <div className="px-5 pt-3 border-t border-rule flex items-center gap-2 shrink-0" style={{ paddingBottom: 'calc(var(--sab) + 16px)' }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
