import React from 'react'
import { Search, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { cn } from '../utils/cn'

export default function TopNavbar({ onOpenSearch, className }) {
  const { user } = useAuth()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const rawName = user?.name || ''
  const stripped = rawName.replace(/^(dr\.?\s*)+/i, '').trim()
  const firstName = stripped ? stripped.split(' ')[0] : 'Resident'
  const initial = firstName.charAt(0).toUpperCase()

  return (
    <header
      className={cn(
        'sticky top-0 z-sticky -mx-[var(--gutter)] px-[var(--gutter)] flex items-center justify-between gap-3',
        'glass-chrome border-x-0 border-t-0 rounded-none',
        className
      )}
      style={{ marginTop: 'calc(-1 * var(--sat))', paddingTop: 'var(--sat)', height: 'calc(var(--topbar-h) + var(--sat))' }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-full bg-brand text-accent-ink font-display text-base flex items-center justify-center shrink-0 ring-2 ring-paper-3 shadow-[var(--accent-glow)]"
        >
          {initial}
        </div>
        <p className="min-w-0 leading-tight">
          <span className="block text-xs text-muted">{greeting},</span>
          <span className="block font-display text-base text-ink truncate">Dr. {firstName}</span>
        </p>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button type="button" onClick={onOpenSearch} aria-label="Search topics" className="btn btn-ghost btn-icon rounded-full">
          <Search className="w-5 h-5" aria-hidden="true" />
        </button>
        <button type="button" aria-label="Notifications" className="btn btn-ghost btn-icon rounded-full">
          <Bell className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
