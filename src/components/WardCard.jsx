import React, { useState } from 'react'
import {
  Clock,
  GitCompare,
  AlertTriangle,
  ArrowRight,
  Share2,
  BookOpen,
  Sparkles,
  Zap,
  ShieldAlert,
} from 'lucide-react'
import { cn } from '../utils/cn'

export default function WardCard({ topic }) {
  if (!topic) return null

  const {
    goldenAnchors = {},
    twinsMatrix = [],
    trapsAndMnemonics = {},
    connectedTopics = [],
  } = topic

  const [activeTwinIndex, setActiveTwinIndex] = useState(0)

  const formatAnchorText = (text) => {
    if (!text) return null
    if (typeof text !== 'string') return [JSON.stringify(text)]
    if (text.includes('|')) {
      return text.split('|').map((part) => part.trim()).filter(Boolean)
    }
    return [text]
  }

  const docItems = formatAnchorText(goldenAnchors?.doc)
  const iocItems = formatAnchorText(goldenAnchors?.ioc)
  const mccItems = formatAnchorText(goldenAnchors?.mcc)

  return (
    <div className="space-y-3.5 pb-6 animate-fade-in font-sans">
      {/* 1. THREE GOLDEN ANCHORS (DOC, IOC, MCC) */}
      <div className="space-y-3">
        {/* DOC: Drug / Treatment of Choice */}
        {docItems && docItems.length > 0 && (
          <div className="rounded-[24px] backdrop-blur-xl bg-white/80 hover:bg-white/95 border border-sky-200/70 shadow-[0_4px_18px_-4px_rgba(2,132,199,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-2 relative overflow-hidden transition-all duration-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0 shadow-xs" />
              <div>
                <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-sky-700">
                  Drug / Treatment of Choice (DOC)
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  First-line gold standard medical therapy
                </span>
              </div>
            </div>
            <div className="divide-y divide-sky-100/80 text-xs sm:text-[13px] pt-1">
              {docItems.map((item, idx) => (
                <div
                  key={idx}
                  className="py-2 first:pt-0 last:pb-0 text-slate-900 leading-relaxed font-bold break-words"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* IOC: Investigation of Choice */}
        {iocItems && iocItems.length > 0 && (
          <div className="rounded-[24px] backdrop-blur-xl bg-white/80 hover:bg-white/95 border border-purple-200/70 shadow-[0_4px_18px_-4px_rgba(124,58,237,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-2 relative overflow-hidden transition-all duration-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shrink-0 shadow-xs" />
              <div>
                <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-purple-700">
                  Investigation of Choice (IOC)
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  Diagnostic gold standard confirmation
                </span>
              </div>
            </div>
            <div className="divide-y divide-purple-100/80 text-xs sm:text-[13px] pt-1">
              {iocItems.map((item, idx) => (
                <div
                  key={idx}
                  className="py-2 first:pt-0 last:pb-0 text-slate-900 leading-relaxed font-bold break-words"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MCC: Most Common Cause */}
        {mccItems && mccItems.length > 0 && (
          <div className="rounded-[24px] backdrop-blur-xl bg-white/80 hover:bg-white/95 border border-amber-200/70 shadow-[0_4px_18px_-4px_rgba(217,119,6,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-2 relative overflow-hidden transition-all duration-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 shadow-xs" />
              <div>
                <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-amber-800">
                  Most Common Cause (MCC)
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  Primary etiology & signature exam recall
                </span>
              </div>
            </div>
            <div className="divide-y divide-amber-100/80 text-xs sm:text-[13px] pt-1">
              {mccItems.map((item, idx) => (
                <div
                  key={idx}
                  className="py-2 first:pt-0 last:pb-0 text-slate-900 leading-relaxed font-bold break-words"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Numerical Cutoffs & Thresholds */}
      {goldenAnchors?.numericalCutoffs && goldenAnchors.numericalCutoffs.length > 0 && (
        <div className="rounded-[24px] backdrop-blur-xl bg-white/80 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-amber-800">
                Numerical Cutoffs & Thresholds
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                High-yield cutoffs tested in NEET PG / INI-CET
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {goldenAnchors.numericalCutoffs.map((item, i) => (
              <div key={i} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                <div className="text-[12.5px] font-bold text-slate-900 leading-snug break-words">
                  {item.parameter || item.label || item.metric}
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="font-mono text-[11.5px] font-bold text-amber-900 bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-lg">
                    {item.value || item.cutoff}
                  </div>
                  {(item.bookPage || item.citation || item.examImplication) && (
                    <span className="text-[10.5px] text-slate-500 font-medium flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-slate-400" />
                      {item.bookPage || item.citation || item.examImplication}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Clinical Regimens & Protocols */}
      {goldenAnchors?.regimenPhases && goldenAnchors.regimenPhases.length > 0 && (
        <div className="rounded-[24px] backdrop-blur-xl bg-white/80 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0" />
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-sky-700">
                Clinical Regimens & Dosing Phases
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Standard phased medical management
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {goldenAnchors.regimenPhases.map((reg, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-2">
                <div className="space-y-1">
                  <h4 className="text-[13px] font-bold text-slate-900 leading-snug">
                    {reg.category || reg.phaseName || `Regimen ${idx + 1}`}
                  </h4>
                  {(reg.totalDuration || reg.duration) && (
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span className="font-semibold text-slate-900">Duration: </span>
                      <span>{reg.totalDuration || reg.duration}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  {(reg.intensivePhase || reg.agents) && (
                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/60 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                          {reg.intensivePhase ? 'Phase 1 · Intensive' : 'Active Agents'}
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed font-semibold break-words pl-3">
                        {reg.intensivePhase || reg.agents}
                      </p>
                    </div>
                  )}

                  {(reg.continuationPhase || reg.notes) && (
                    <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200/60 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-600 shrink-0" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800">
                          {reg.continuationPhase ? 'Phase 2 · Continuation / Maintenance' : 'Clinical Notes'}
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed font-medium break-words pl-3">
                        {reg.continuationPhase || reg.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Twins Matrix ("Don't Confuse X with Y") */}
      {twinsMatrix && twinsMatrix.length > 0 && (
        <div className="rounded-[24px] backdrop-blur-xl bg-white/85 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-3.5 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
              <div>
                <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-indigo-700">
                  Twins Matrix ("Don't Confuse X with Y")
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  Side-by-side exam differentiators
                </span>
              </div>
            </div>

            {twinsMatrix.length > 1 && (
              <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                {twinsMatrix.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTwinIndex(i)}
                    className={cn(
                      'px-2.5 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer',
                      activeTwinIndex === i
                        ? 'bg-white text-slate-900 font-bold shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900'
                    )}
                  >
                    Pair {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {(() => {
            const currentTwin = twinsMatrix[activeTwinIndex] || twinsMatrix[0]
            if (!currentTwin) return null

            return (
              <div className="space-y-3">
                {/* 2-Column Header Bar: Left vs Right */}
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <div className="p-2.5 rounded-xl bg-sky-50 text-sky-900 border border-sky-200/60 leading-snug break-words">
                    {currentTwin.conceptA || currentTwin.conditionA || currentTwin.leftEntity || 'Condition A'}
                  </div>
                  <div className="p-2.5 rounded-xl bg-purple-50 text-purple-900 border border-purple-200/60 leading-snug break-words">
                    {currentTwin.conceptB || currentTwin.conditionB || currentTwin.rightEntity || 'Condition B'}
                  </div>
                </div>

                {/* Discriminator if present */}
                {(currentTwin.discriminator || currentTwin.differentiator) && (
                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/60 text-xs text-amber-900 leading-relaxed space-y-0.5">
                    <span className="font-bold text-amber-800 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-600" />
                      Key Discriminator:
                    </span>
                    <p className="font-medium text-slate-800">
                      {currentTwin.discriminator || currentTwin.differentiator}
                    </p>
                  </div>
                )}

                {/* Key Distinction Explanation */}
                {currentTwin.keyDistinction && (
                  <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900">Clinical Distinction: </span>
                    <span>{currentTwin.keyDistinction}</span>
                  </div>
                )}

                {/* Comparison Rows if present */}
                {currentTwin.rows && (
                  <div className="divide-y divide-slate-100">
                    {currentTwin.rows.map((row, rIdx) => (
                      <div key={rIdx} className="py-2.5 first:pt-1 last:pb-0 space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">
                          {row.parameter}
                        </span>
                        <div className="grid grid-cols-2 gap-2 text-xs leading-relaxed">
                          <div className="text-slate-900 font-semibold pr-1 break-words">
                            {row.leftValue}
                          </div>
                          <div className="text-slate-900 font-semibold pl-2 border-l border-slate-200 break-words">
                            {row.rightValue}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })()}
        </div>
      )}

      {/* 5. Pathognomonic Signs & Buzzwords */}
      {goldenAnchors?.pathognomonic && goldenAnchors.pathognomonic.length > 0 && (
        <div className="rounded-[24px] backdrop-blur-xl bg-white/80 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-emerald-800">
                Pathognomonic Findings & Buzzwords
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Signature histopath & clinical signs
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {goldenAnchors.pathognomonic.map((item, i) => {
              const signName = typeof item === 'object' ? item.sign : item
              const feature = typeof item === 'object' ? item.clinicalFeature : null
              return (
                <div
                  key={i}
                  className="py-2 first:pt-1 last:pb-0 text-slate-800 font-medium leading-relaxed break-words flex items-start gap-2"
                >
                  <span className="text-emerald-600 font-bold mt-0.5 shrink-0">•</span>
                  <div className="flex-1">
                    <span className="font-bold text-slate-900">{signName}</span>
                    {feature && <p className="text-slate-500 text-[11.5px] mt-0.5">{feature}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 6. Diagnostic Triads */}
      {goldenAnchors?.triadOrBuzzwords && goldenAnchors.triadOrBuzzwords.length > 0 && (
        <div className="rounded-[24px] backdrop-blur-xl bg-white/80 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0" />
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-sky-700">
                Diagnostic Triads & Clinical Associations
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Classic triads tested in NEET PG
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {goldenAnchors.triadOrBuzzwords.map((buzz, i) => {
              const name = typeof buzz === 'object' ? buzz.name : buzz
              const elements = typeof buzz === 'object' ? buzz.elements : null
              return (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-sky-50/70 border border-sky-100 text-xs space-y-0.5"
                >
                  <span className="font-bold text-sky-900 block">{name}</span>
                  {elements && <p className="text-slate-700 font-medium">{elements}</p>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 7. Clinical Pitfalls & Examiner Traps */}
      {trapsAndMnemonics && (
        <div className="rounded-[24px] backdrop-blur-xl bg-amber-50/60 border border-amber-200/70 shadow-[0_4px_18px_-4px_rgba(217,119,6,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-amber-900">
                Clinical Traps & Mnemonics
              </h3>
              <span className="text-[11px] text-amber-700 font-medium">
                High-yield recall shortcuts & examiner traps
              </span>
            </div>
          </div>

          {/* Mnemonics */}
          {trapsAndMnemonics.mnemonics && trapsAndMnemonics.mnemonics.length > 0 && (
            <div className="space-y-2">
              {trapsAndMnemonics.mnemonics.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white/80 border border-amber-200/50 space-y-1 text-xs">
                  <div className="font-mono text-xs font-bold text-amber-900 bg-amber-100/70 px-2 py-0.5 rounded border border-amber-300/40 w-fit">
                    {item.text || item.mnemonic}
                  </div>
                  <p className="text-slate-800 font-medium pl-0.5">
                    {item.explanation || item.expansion}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Exam Traps */}
          {trapsAndMnemonics.examTraps && trapsAndMnemonics.examTraps.length > 0 && (
            <div className="space-y-2">
              {trapsAndMnemonics.examTraps.map((trap, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white/80 border border-amber-200/50 text-xs space-y-1">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>⚠️ Exam Trap: {trap.trap || trap.examTrap}</span>
                  </div>
                  {trap.reality && (
                    <p className="text-slate-700 font-medium pl-5">
                      <span className="font-bold text-slate-900">Reality: </span>
                      {trap.reality}
                    </p>
                  )}
                  {trap.tip && (
                    <p className="text-emerald-700 font-semibold pl-5 text-[11.5px]">
                      ✓ {trap.tip}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
