import React from 'react'
import { cn } from '../utils/cn'

/**
 * Segmented control with one sliding thumb. The thumb moves by transform (--seg-i), so a
 * change of selection never reflows the row. `tabs` renders it as a tablist instead of a
 * group of toggle buttons.
 */
export default function Segmented({
  options,
  value,
  onChange,
  label,
  labelledBy,
  tabs = false,
  disabled = false,
  size,
  className,
  itemClassName,
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value))

  return (
    <div
      role={tabs ? 'tablist' : 'group'}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      className={cn('seg', size === 'lg' && 'seg-lg', className)}
      style={{ '--seg-n': options.length, '--seg-i': index }}
    >
      <span className="seg-thumb" aria-hidden="true" />
      {options.map((opt) => {
        const selected = opt.value === value
        const Icon = opt.icon
        return (
          <button
            key={opt.value}
            type="button"
            role={tabs ? 'tab' : undefined}
            aria-selected={tabs ? selected : undefined}
            aria-pressed={tabs ? undefined : selected}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={cn('flex items-center justify-center gap-1.5 px-1 min-w-0', opt.sub && 'flex-col gap-1 py-2', itemClassName)}
          >
            {Icon && <Icon className={cn('w-4 h-4 shrink-0', selected && 'text-accent')} aria-hidden="true" />}
            <span className="truncate">{opt.label}</span>
            {opt.sub != null && <span className="text-2xs tabular text-muted leading-none">{opt.sub}</span>}
          </button>
        )
      })}
    </div>
  )
}
