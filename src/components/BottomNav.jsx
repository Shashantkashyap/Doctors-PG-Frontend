import React from 'react'
import { Home, Layers, Target, Bookmark, User } from 'lucide-react'
import { cn } from '../utils/cn'

export default function BottomNav({ activeTab, setActiveTab, wrongCount = 0, notebookCount = 0 }) {
  const tabs = [
    {
      id: 'explore',
      label: 'Home',
      icon: Home,
      badge: null,
    },
    {
      id: 'subjects',
      label: 'Subjects',
      icon: Layers,
      badge: null,
    },
    {
      id: 'mcqs',
      label: 'MCQs',
      icon: Target,
      badge: wrongCount > 0 ? wrongCount : null,
    },
    {
      id: 'notebook',
      label: 'Saved',
      icon: Bookmark,
      badge: notebookCount > 0 ? notebookCount : null,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      badge: null,
    },
  ]

  return (
    <div className="fixed bottom-3.5 left-0 right-0 z-30 pointer-events-none px-4 flex justify-center">
      <div className="w-full max-w-[398px] px-2 py-1.5 bg-white/75 backdrop-blur-2xl rounded-full border border-white/90 shadow-[0_16px_40px_-6px_rgba(15,23,42,0.12),inset_0_1px_1px_0_rgba(255,255,255,0.95)] pointer-events-auto">
        <nav className="flex items-center justify-between gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive =
              activeTab === tab.id ||
              (tab.id === 'mcqs' && activeTab === 'mistakes')

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-full transition-all duration-150 touch-manipulation active:scale-[0.94] cursor-pointer',
                  isActive
                    ? 'text-blue-600 font-bold'
                    : 'text-slate-400 hover:text-slate-700 font-medium'
                )}
              >
                <div className="relative flex items-center justify-center">
                  <Icon
                    className={cn(
                      'w-[19px] h-[19px] transition-transform duration-150',
                      isActive ? 'stroke-[2.5] text-blue-600' : 'stroke-[1.8] text-slate-400'
                    )}
                  />
                  {tab.badge !== null && (
                    <span
                      className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-1 text-[9px] font-bold rounded-full flex items-center justify-center shadow-xs bg-rose-500 text-white"
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>

                <span className={cn('text-[10px] tracking-tight leading-none mt-0.5', isActive ? 'font-bold text-blue-600' : 'font-medium text-slate-400')}>
                  {tab.label}
                </span>

                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-blue-600 mt-0.5" />
                )}
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
