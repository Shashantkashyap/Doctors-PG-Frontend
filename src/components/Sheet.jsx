import React, { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../utils/cn'

/**
 * Bottom sheet on glass. Always mounted so opening and closing are a transform, never a
 * re-layout of the page. Closed sheets are `inert`, so focus and screen readers skip them.
 */
export default function Sheet({ isOpen, onClose, title, description, icon, footer, children, className }) {
  const surfaceRef = useRef(null)
  const titleId = useRef(`sheet-${Math.random().toString(36).slice(2, 8)}`).current

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    const t = setTimeout(() => surfaceRef.current?.focus({ preventScroll: true }), 50)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [isOpen, onClose])

  return (
    <div
      className={cn('fixed inset-0 z-modal flex flex-col justify-end', !isOpen && 'pointer-events-none')}
      aria-hidden={!isOpen}
      inert={!isOpen ? '' : undefined}
    >
      <div
        className={cn('absolute inset-0 bg-scrim sheet-backdrop', isOpen ? 'opacity-100' : 'opacity-0')}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={surfaceRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-open={isOpen ? 'true' : 'false'}
        className={cn(
          'relative w-full max-w-[var(--container)] mx-auto glass-chrome rounded-t-sheet rounded-b-none border-b-0',
          'flex flex-col max-h-[85dvh] overflow-hidden sheet-surface outline-none',
          isOpen ? 'translate-y-0' : 'translate-y-full',
          className
        )}
      >
        <div className="pt-2.5 pb-1 flex justify-center" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-rule" />
        </div>

        <div className="px-5 pt-2 pb-4 flex items-start justify-between gap-3 border-b border-rule">
          <div className="flex items-start gap-3 min-w-0">
            {icon}
            <div className="min-w-0 flex flex-col gap-0.5">
              <h2 id={titleId} className="text-base line-clamp-3">
                {title}
              </h2>
              {description && <p className="text-sm text-muted">{description}</p>}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="btn btn-quiet btn-icon rounded-full -mr-1 shrink-0">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>

        {footer && (
          <div className="px-5 pt-3 border-t border-rule flex items-center gap-2 shrink-0" style={{ paddingBottom: 'calc(var(--sab) + 16px)' }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
