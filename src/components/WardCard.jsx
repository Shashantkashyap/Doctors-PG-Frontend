import React, { useState } from 'react'
import {
  Clock,
  BookOpen,
  Zap,
  ShieldAlert,
  Check,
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

  const anchors = [
    { code: 'DOC', name: 'Drug or treatment of choice', items: docItems },
    { code: 'IOC', name: 'Investigation of choice', items: iocItems },
    { code: 'MCC', name: 'Most common cause', items: mccItems },
  ].filter((a) => a.items && a.items.length > 0)

  const hasTraps =
    trapsAndMnemonics &&
    ((trapsAndMnemonics.mnemonics && trapsAndMnemonics.mnemonics.length > 0) ||
      (trapsAndMnemonics.examTraps && trapsAndMnemonics.examTraps.length > 0))

  const currentTwin = twinsMatrix[activeTwinIndex] || twinsMatrix[0]

  return (
    <div className="flex flex-col gap-3">
      {/* Signature: the three golden anchors, set as rows on a ward chart */}
      {anchors.length > 0 && (
        <section className="glass relative overflow-hidden" aria-labelledby="anchors-title">
          <span aria-hidden="true" className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r-full bg-accent" />
          <h2 id="anchors-title" className="visually-hidden">Golden anchors</h2>
          <dl className="divide-y divide-rule">
            {anchors.map((anchor) => (
              <div key={anchor.code} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3 px-5 py-4">
                <dt className="flex flex-col gap-0.5 pt-0.5">
                  <abbr title={anchor.name} className="font-display text-base text-accent no-underline">
                    {anchor.code}
                  </abbr>
                </dt>
                <dd className="flex flex-col gap-2 min-w-0">
                  <span className="text-xs text-muted">{anchor.name}</span>
                  {anchor.items.map((item, idx) => (
                    <p key={idx} className="text-base text-ink leading-snug break-words">
                      {softBreaks(item)}
                    </p>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Numerical cutoffs */}
      {goldenAnchors?.numericalCutoffs && goldenAnchors.numericalCutoffs.length > 0 && (
        <Panel title="Numerical cutoffs" note="Thresholds tested in NEET PG and INI-CET">
          <ul className="divide-y divide-rule">
            {goldenAnchors.numericalCutoffs.map((item, i) => (
              <li key={i} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-1.5">
                <p className="text-sm text-ink-2 break-words">{item.parameter || item.label || item.metric}</p>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="font-display text-lg text-ink tabular break-words">{item.value || item.cutoff}</span>
                  {(item.bookPage || item.citation || item.examImplication) && (
                    <span className="text-xs text-muted inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.bookPage || item.citation || item.examImplication}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {/* Regimens */}
      {goldenAnchors?.regimenPhases && goldenAnchors.regimenPhases.length > 0 && (
        <Panel title="Regimens and dosing phases" note="Standard phased management">
          <div className="flex flex-col gap-4">
            {goldenAnchors.regimenPhases.map((reg, idx) => (
              <div key={idx} className="flex flex-col gap-2 pt-4 first:pt-0 border-t border-rule first:border-t-0">
                <h3 className="text-base">{reg.category || reg.phaseName || `Regimen ${idx + 1}`}</h3>
                {(reg.totalDuration || reg.duration) && (
                  <p className="text-sm text-ink-2 inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-accent" aria-hidden="true" />
                    Duration: <span className="text-ink">{reg.totalDuration || reg.duration}</span>
                  </p>
                )}
                {(reg.intensivePhase || reg.agents) && (
                  <div className="well p-3 flex flex-col gap-1">
                    <p className="text-xs text-muted">{reg.intensivePhase ? 'Phase 1, intensive' : 'Active agents'}</p>
                    <p className="text-sm text-ink break-words">{reg.intensivePhase || reg.agents}</p>
                  </div>
                )}
                {(reg.continuationPhase || reg.notes) && (
                  <div className="well p-3 flex flex-col gap-1">
                    <p className="text-xs text-muted">
                      {reg.continuationPhase ? 'Phase 2, continuation or maintenance' : 'Clinical notes'}
                    </p>
                    <p className="text-sm text-ink break-words">{reg.continuationPhase || reg.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* Twins matrix */}
      {twinsMatrix && twinsMatrix.length > 0 && currentTwin && (
        <Panel
          title="Don’t confuse"
          note="Side-by-side exam differentiators"
          action={
            twinsMatrix.length > 1 ? (
              <div role="tablist" aria-label="Pairs" className="flex gap-1 p-1 rounded-input bg-paper shrink-0">
                {twinsMatrix.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={activeTwinIndex === i}
                    onClick={() => setActiveTwinIndex(i)}
                    className={cn(
                      'h-8 min-w-[2.25rem] px-2 rounded-[8px] text-sm tabular cursor-pointer transition-colors duration-short ease-out',
                      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                      activeTwinIndex === i ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                    )}
                  >
                    <span className="visually-hidden">Pair </span>
                    {i + 1}
                  </button>
                ))}
              </div>
            ) : null
          }
        >
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <p className="font-display text-sm text-ink break-words">
                {currentTwin.conceptA || currentTwin.conditionA || currentTwin.leftEntity || 'Condition A'}
              </p>
              <p className="font-display text-sm text-ink break-words border-l border-rule pl-3">
                {currentTwin.conceptB || currentTwin.conditionB || currentTwin.rightEntity || 'Condition B'}
              </p>
            </div>

            {(currentTwin.discriminator || currentTwin.differentiator) && (
              <div className="rounded-input bg-accent-soft p-3 flex flex-col gap-1">
                <p className="text-xs text-accent inline-flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  Key discriminator
                </p>
                <p className="text-sm text-ink">{currentTwin.discriminator || currentTwin.differentiator}</p>
              </div>
            )}

            {currentTwin.keyDistinction && (
              <p className="text-sm text-ink-2">
                <span className="text-ink">Clinical distinction: </span>
                {currentTwin.keyDistinction}
              </p>
            )}

            {currentTwin.rows && (
              <dl className="divide-y divide-rule border-t border-rule">
                {currentTwin.rows.map((row, rIdx) => (
                  <div key={rIdx} className="py-3 flex flex-col gap-1.5">
                    <dt className="text-xs text-muted">{row.parameter}</dt>
                    <dd className="grid grid-cols-2 gap-3 text-sm text-ink">
                      <span className="break-words">{row.leftValue}</span>
                      <span className="break-words border-l border-rule pl-3">{row.rightValue}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </Panel>
      )}

      {/* Pathognomonic */}
      {goldenAnchors?.pathognomonic && goldenAnchors.pathognomonic.length > 0 && (
        <Panel title="Pathognomonic findings" note="Signature histopath and clinical signs">
          <ul className="divide-y divide-rule">
            {goldenAnchors.pathognomonic.map((item, i) => {
              const signName = typeof item === 'object' ? item.sign : item
              const feature = typeof item === 'object' ? item.clinicalFeature : null
              return (
                <li key={i} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-0.5">
                  <p className="text-sm text-ink break-words">{signName}</p>
                  {feature && <p className="text-sm text-muted break-words">{feature}</p>}
                </li>
              )
            })}
          </ul>
        </Panel>
      )}

      {/* Triads */}
      {goldenAnchors?.triadOrBuzzwords && goldenAnchors.triadOrBuzzwords.length > 0 && (
        <Panel title="Triads and associations" note="Classic triads tested in NEET PG">
          <ul className="flex flex-col gap-2">
            {goldenAnchors.triadOrBuzzwords.map((buzz, i) => {
              const name = typeof buzz === 'object' ? buzz.name : buzz
              const elements = typeof buzz === 'object' ? buzz.elements : null
              return (
                <li key={i} className="well p-3 flex flex-col gap-0.5">
                  <p className="text-sm text-ink break-words">{name}</p>
                  {elements && <p className="text-sm text-ink-2 break-words">{elements}</p>}
                </li>
              )
            })}
          </ul>
        </Panel>
      )}

      {/* Traps and mnemonics */}
      {hasTraps && (
        <Panel title="Traps and mnemonics" note="Recall shortcuts and examiner traps">
          <div className="flex flex-col gap-2">
            {trapsAndMnemonics.mnemonics &&
              trapsAndMnemonics.mnemonics.map((item, idx) => (
                typeof item === 'string' ? (
                  <div key={`m-${idx}`} className="well p-3">
                    <p className="text-sm text-ink break-words">{softBreaks(item)}</p>
                  </div>
                ) : (
                  <div key={`m-${idx}`} className="well p-3 flex flex-col gap-1">
                    <p className="font-display text-base text-accent break-words">{softBreaks(item.text || item.mnemonic)}</p>
                    <p className="text-sm text-ink-2 break-words">{item.explanation || item.expansion}</p>
                  </div>
                )
              ))}
            {trapsAndMnemonics.examTraps &&
              trapsAndMnemonics.examTraps.map((trap, idx) => (
                <div key={`t-${idx}`} className="well p-3 flex flex-col gap-1.5">
                  <p className="text-sm text-ink flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-warn mt-0.5" aria-hidden="true" />
                    <span>
                      <span className="text-warn">Exam trap: </span>
                      {typeof trap === 'string' ? trap : trap.trap || trap.examTrap}
                    </span>
                  </p>
                  {trap?.reality && (
                    <p className="text-sm text-ink-2 pl-6">
                      <span className="text-ink">Reality: </span>
                      {trap.reality}
                    </p>
                  )}
                  {trap?.tip && (
                    <p className="text-sm text-success pl-6 flex items-start gap-1.5">
                      <Check className="w-4 h-4 mt-0.5" aria-hidden="true" />
                      <span>{trap.tip}</span>
                    </p>
                  )}
                </div>
              ))}
          </div>
        </Panel>
      )}
    </div>
  )
}

// Let long slash-joined drug lists wrap after each slash instead of mid-word
function softBreaks(text) {
  if (typeof text !== 'string') return text
  return text.replace(/\//g, '/\u200B')
}

function Panel({ title, note, action, children }) {
  return (
    <section className="glass p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h2 className="text-base">{title}</h2>
          {note && <p className="text-xs text-muted">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
