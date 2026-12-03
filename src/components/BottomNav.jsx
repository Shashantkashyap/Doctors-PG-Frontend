import React from 'react'
import { Home, Layers, Target, Bookmark, User } from 'lucide-react'
import { cn } from '../utils/cn'

export default function BottomNav({ activeTab, setActiveTab, wrongCount = 0, notebookCount = 0 }) {
  const tabs = [
    { id: 'explore', label: 'Home', icon: Home, badge: null, badgeLabel: '' },
    { id: 'subjects', label: 'Subjects', icon: Layers, badge: null, badgeLabel: '' },
    { id: 'mcqs', label: 'MCQs', icon: Target, badge: wrongCount > 0 ? wrongCount : null, badgeLabel: 'to review' },
    { id: 'notebook', label: 'Saved', icon: Bookmark, badge: notebookCount > 0 ? notebookCount : null, badgeLabel: 'saved' },
    { id: 'profile', label: 'Profile', icon: User, badge: null, badgeLabel: '' },
  ]

  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => activeTab === t.id || (t.id === 'mcqs' && activeTab === 'mistakes'))
  )

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-nav pointer-events-none flex justify-center px-[var(--gutter)]"
      style={{ paddingBottom: 'calc(var(--sab) + 12px)' }}
    >
      <nav
        aria-label="Main"
        className="glass-chrome pointer-events-auto relative isolate w-full max-w-[calc(var(--container)-2*var(--gutter))] h-dock rounded-full p-1.5 grid grid-cols-5 items-stretch"
        style={{ '--seg-n': tabs.length, '--seg-i': activeIndex }}
      >
        {/* One pill slides under the active tab: transform only, nothing reflows */}
        <span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 left-1.5 rounded-full bg-accent-soft -z-10"
          style={{
            width: 'calc((100% - 12px) / var(--seg-n))',
            transform: 'translateX(calc(100% * var(--seg-i)))',
            transition: 'transform var(--dur-long) var(--ease-spring)',
          }}
        />
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id || (tab.id === 'mcqs' && activeTab === 'mistakes')
          const badgeText = tab.badge > 99 ? '99+' : tab.badge

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={tab.badge !== null ? `${tab.label}, ${tab.badge} ${tab.badgeLabel}` : tab.label}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 min-w-0 rounded-full cursor-pointer',
                'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2',
                isActive ? 'text-accent' : 'text-muted hover:text-ink-2'
              )}
            >
              <span className="relative flex items-center justify-center w-6 h-6">
                <Icon className={cn('w-[22px] h-[22px]', isActive ? 'stroke-[2.2]' : 'stroke-[1.8]')} aria-hidden="true" />
                {tab.badge !== null && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 left-[14px] min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-accent-ink text-2xs font-medium tabular flex items-center justify-center ring-2 ring-paper-3"
                  >
                    {badgeText}
                  </span>
                )}
              </span>
              <span className={cn('text-2xs leading-none truncate max-w-full', isActive ? 'font-bold' : 'font-medium')}>{tab.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
