import React from 'react'
import { cn } from '../utils/cn'

/**
 * AnimatedDoctorGuide:
 * Renders the high-end 3D Doctor Robot Chatbot holding a medical guidelines clipboard.
 * Features:
 * - Ultra-modern 3D volumetric mascot (/modern_3d_doctor_chatbot.svg)
 * - Soft floating animation (animate-float) & hover scale
 * - Live amber controversy alert indicator (⚡)
 */
export default function AnimatedDoctorGuide({
  className = 'w-12 h-12',
  hasAlert = false,
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative inline-flex items-center justify-center select-none cursor-pointer group touch-manipulation',
        className
      )}
      title="Click to open Clinical Guidelines & NBE Controversy Sheet"
    >
      {/* 3D Doctor Robot SVG */}
      <img
        src="/modern_3d_doctor_chatbot.svg"
        alt="Clinical Guidelines AI Guide"
        className="w-full h-full object-contain filter drop-shadow-[0_4px_12px_rgba(29,84,183,0.18)] transition-transform duration-200 group-hover:scale-105 active:scale-95"
      />

      {/* Live Controversy Alert Pulse */}
      {hasAlert && (
        <span className="absolute -top-1 -right-1 flex h-4 w-4 z-10 pointer-events-none">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex items-center justify-center rounded-full h-4 w-4 bg-amber-500 text-[9px] font-bold text-slate-950 border border-white shadow-xs">
            ⚡
          </span>
        </span>
      )}
    </div>
  )
}
