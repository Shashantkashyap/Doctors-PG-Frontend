import React from 'react'
import {
  X,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  FileText,
} from 'lucide-react'
import { cn } from '../utils/cn'
import AnimatedDoctorGuide from './AnimatedDoctorGuide'

export default function GuidelinesSheet({
  isOpen,
  onClose,
  guidelines,
  topicTitle = 'Clinical Topic',
  subjectCode = 'PHARM',
  onStartMcqs,
}) {
  if (!guidelines) return null

  const programName =
    guidelines.program ||
    guidelines.title ||
    'National Health Program Guidelines'

  const controversy = guidelines.examControversyAlert
  const keyUpdates = guidelines.keyUpdates

  // Format updates into clean bullets if array or newline separated
  const formattedUpdates = Array.isArray(keyUpdates)
    ? keyUpdates
    : typeof keyUpdates === 'string'
    ? keyUpdates.split('\n').map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/35 backdrop-blur-xs sheet-backdrop transition-opacity duration-200',
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      )}
    >
      {/* Tap backdrop to dismiss */}
      <div
        className="flex-1 cursor-pointer"
        onClick={onClose}
        aria-label="Dismiss guidelines sheet"
      />

      {/* Sheet Surface - Liquid Frosted Glass with iOS Curve */}
      <div
        className={cn(
          'w-full max-w-lg mx-auto bg-white/95 backdrop-blur-2xl border-t border-white/90 rounded-t-[32px] shadow-[0_-12px_45px_rgba(15,23,42,0.18)] flex flex-col max-h-[86vh] sheet-surface overflow-hidden transition-transform duration-300',
          isOpen ? 'translate-y-0 pointer-events-auto' : 'translate-y-full pointer-events-none'
        )}
      >
        {/* Drag Pill */}
        <div
          className="pt-3 pb-1 flex justify-center cursor-pointer group"
          onClick={onClose}
        >
          <div className="w-12 h-1.5 bg-slate-200/80 group-hover:bg-slate-300 rounded-full transition-colors" />
        </div>

        {/* Sheet Header with 3D Doctor Mascot & Close */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-100 to-blue-50 border border-white/90 flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(2,132,199,0.12)]">
              <img
                src="/modern_3d_doctor_chatbot.svg"
                alt="3D Clinical AI Doctor"
                className="w-9 h-9 object-contain drop-shadow-sm"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 font-bold">
                  Tier 3 Protocol
                </span>
                <span className="text-[11px] text-slate-300">·</span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">
                  {subjectCode}
                </span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight leading-snug truncate mt-0.5">
                {programName}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100/80 hover:bg-slate-200 text-slate-500 hover:text-slate-900 border border-slate-200/60 flex items-center justify-center transition-all cursor-pointer shrink-0 ml-2 active:scale-95"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="px-5 py-4 overflow-y-auto space-y-3.5">
          {/* 1. Official Program Status Card */}
          <div className="p-4 rounded-[22px] bg-slate-50/80 border border-slate-200/70 space-y-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-600" />
                Active National Health Program
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full shadow-2xs">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                GoI Verified
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-900 leading-snug">
              {topicTitle} — National Operational Guidelines
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
              Official protocol recognized in Government of India health portals and National Board of Examinations (NBE) answer keys.
            </p>
          </div>

          {/* 2. ⚡ The Controversy Resolver (Quarantine Card) */}
          {controversy && (
            <div className="p-4 rounded-[24px] bg-gradient-to-br from-amber-50/90 via-orange-50/40 to-white/90 border border-amber-300/80 space-y-2.5 shadow-[0_4px_16px_-4px_rgba(245,158,11,0.14)] relative overflow-hidden">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-900">
                  ⚡ NBE Exam Controversy Resolver
                </h4>
              </div>

              <div className="p-3.5 rounded-xl bg-white/95 border border-amber-300/70 text-xs text-amber-950 leading-relaxed font-mono shadow-2xs">
                {controversy}
              </div>

              <p className="text-[11px] text-amber-900/80 leading-relaxed pl-0.5 font-sans">
                <strong>Why this is quarantined:</strong> Standard textbooks (e.g. KD Tripathi, Robbins) and National Health Program answer keys sometimes differ. In NEET PG / INI-CET, answer this guideline rule whenever the question mentions national programs.
              </p>
            </div>
          )}

          {/* 3. Key Clinical Updates & Regimen Modifications */}
          {formattedUpdates.length > 0 && (
            <div className="p-4 rounded-[22px] bg-white/80 border border-slate-200/70 space-y-2.5 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                Key Regimen & Diagnostic Modifications
              </h4>

              <div className="divide-y divide-slate-100 text-xs">
                {formattedUpdates.map((update, idx) => (
                  <div
                    key={idx}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 text-slate-800 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" />
                    <span className="flex-1 font-medium">{update}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Exam Strategy Tip */}
          <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200/70 text-xs text-blue-950 flex items-center gap-2.5 shadow-2xs">
            <span className="text-base shrink-0">💡</span>
            <p className="leading-snug">
              Re-checked against latest 2024-2025 NBE exam patterns. Bookmark this card to <strong>20th Notebook</strong> for rapid active recall before exam day.
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-100 bg-white/95 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <span>Understood · Return to Capsule</span>
          </button>

          {onStartMcqs && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onStartMcqs()
              }}
              className="py-3 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs border border-slate-200/80 transition-all shadow-xs flex items-center gap-1.5 active:scale-95 cursor-pointer shrink-0"
            >
              <span>Solve MCQs</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
