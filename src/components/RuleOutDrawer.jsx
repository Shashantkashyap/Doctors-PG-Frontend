import React from 'react'
import {
  X,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react'
import { cn } from '../utils/cn'

export default function RuleOutDrawer({
  isOpen,
  onClose,
  question,
  selectedIndex,
  onNextQuestion,
  isLastQuestion,
}) {
  if (!question) return null

  const isUserCorrect = selectedIndex === question.correctIndex
  const options = question.options || []
  const explanations = question.ruleOutExplanations || []
  const optionLetters = ['A', 'B', 'C', 'D']

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/35 backdrop-blur-xs sheet-backdrop transition-opacity duration-200',
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      )}
    >
      {/* Backdrop tap to close */}
      <div
        className="flex-1 cursor-pointer"
        onClick={onClose}
        aria-label="Close drawer"
      />

      {/* Drawer Surface - Liquid Frosted Glass */}
      <div
        className={cn(
          'w-full max-w-lg mx-auto bg-white/95 backdrop-blur-2xl border-t border-white/90 rounded-t-[32px] shadow-[0_-12px_45px_rgba(15,23,42,0.18)] flex flex-col max-h-[78vh] sheet-surface overflow-hidden transition-transform duration-300',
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

        {/* Clean Header */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {isUserCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 stroke-[2] shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600 stroke-[2] shrink-0" />
            )}
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
                {isUserCorrect ? 'Correct Decision' : 'Distractor Analysis'}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Clinical rule-out rationale
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100/80 hover:bg-slate-200 text-slate-500 hover:text-slate-900 border border-slate-200/60 flex items-center justify-center transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Explanations */}
        <div className="p-4 overflow-y-auto overscroll-contain space-y-2.5 flex-1">
          {options.map((optionText, optIdx) => {
            const isThisCorrect = optIdx === question.correctIndex
            const isThisSelected = optIdx === selectedIndex
            const explanationObj =
              explanations.find((e) => e.optionIndex === optIdx) ||
              (explanations[optIdx] ? explanations[optIdx] : null)

            const reasonText =
              explanationObj?.reason ||
              (isThisCorrect
                ? 'Standard first-line choice based on current clinical consensus and NBE keys.'
                : 'Distractor ruled out in this clinical vignette.')

            return (
              <div
                key={optIdx}
                className={cn(
                  'p-3.5 rounded-2xl border transition-colors text-xs',
                  isThisCorrect
                    ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-2xs'
                    : isThisSelected
                    ? 'bg-rose-50/80 border-rose-300 text-rose-950 shadow-2xs'
                    : 'bg-slate-50/70 border-slate-200/70 text-slate-800'
                )}
              >
                {/* Option Header */}
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span
                      className={cn(
                        'w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-xs shrink-0 mt-0.5 border',
                        isThisCorrect
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : isThisSelected
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-slate-600 border-slate-200 shadow-2xs'
                      )}
                    >
                      {optionLetters[optIdx]}
                    </span>
                    <span className="text-xs font-bold text-slate-900 leading-snug break-words">
                      {optionText}
                    </span>
                  </div>

                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 border',
                      isThisCorrect
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : isThisSelected
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    )}
                  >
                    {isThisCorrect ? '✓ Correct' : isThisSelected ? '✗ Selected' : 'Ruled Out'}
                  </span>
                </div>

                {/* Clinical Rationale */}
                <div className="text-[12px] text-slate-600 pl-7.5 leading-relaxed break-words font-medium">
                  {reasonText}
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 bg-white/95 border-t border-slate-100 flex items-center gap-2.5 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-white border border-slate-200/80 text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer active:scale-95"
          >
            Review Question
          </button>

          {onNextQuestion && (
            <button
              onClick={() => {
                onClose()
                onNextQuestion()
              }}
              className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-sm cursor-pointer"
            >
              <span>{isLastQuestion ? 'Finish' : 'Next Question'}</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
