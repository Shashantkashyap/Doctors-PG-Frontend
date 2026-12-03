import React from 'react'
import { Search, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { cn } from '../utils/cn'

export default function TopNavbar({
  onOpenSearch,
  className,
}) {
  const { user } = useAuth()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning,' : hour < 17 ? 'Good Afternoon,' : 'Good Evening,'
  const rawName = user?.name || ''
  const stripped = rawName.replace(/^(dr\.?\s*)+/i, '').trim()
  const firstName = stripped ? stripped.split(' ')[0] : 'Resident'
  const displayName = `Dr. ${firstName}`

  return (
    <header
      className={cn(
        'sticky top-0 z-30 -mx-4 px-4 py-3 bg-white/65 backdrop-blur-xl border-b border-white/60 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.04)] transition-all duration-200 flex items-center justify-between gap-3',
        className
      )}
    >
      {/* User Avatar & Clinical Greeting */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-white shadow-sm shrink-0 bg-gradient-to-tr from-[#1D54B7] via-[#2563EB] to-[#60A5FA] flex items-center justify-center">
          <svg className="w-8 h-8 text-white mt-1 drop-shadow-xs" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C9.243 2 7 4.243 7 7c0 2.41 1.708 4.428 4 4.898V13H9c-2.206 0-4 1.794-4 4v4h14v-4c0-2.206-1.794-4-4-4h-2v-1.102c2.292-.47 4-2.488 4-4.898 0-2.757-2.243-5-5-5z" />
          </svg>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[11.5px] font-medium text-slate-400 leading-none mb-0.5">
            {greeting}
          </span>
          <span className="text-[15px] font-bold text-slate-900 tracking-tight truncate leading-tight">
            {displayName}
          </span>
        </div>
      </div>

      {/* Right Controls: Search & Notification Bell */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search medical topics"
          className="w-9 h-9 rounded-full bg-white/75 hover:bg-white backdrop-blur-md border border-white/90 text-slate-600 hover:text-slate-950 flex items-center justify-center shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)] transition-all active:scale-95 cursor-pointer"
        >
          <Search className="w-4 h-4 stroke-[2.2]" />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative w-9 h-9 rounded-full bg-white/75 hover:bg-white backdrop-blur-md border border-white/90 text-slate-600 hover:text-slate-950 flex items-center justify-center shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)] transition-all active:scale-95 cursor-pointer"
        >
          <Bell className="w-4 h-4 stroke-[2.2]" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#CD463E] ring-2 ring-white" />
        </button>
      </div>
    </header>
  )
}
