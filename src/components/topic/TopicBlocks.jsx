import React, { useState } from 'react'
import { AlertTriangle, ArrowRight, Trash2 } from 'lucide-react'
import { cn } from '../../utils/cn'

/** A glass section with a heading. `missed` marks a part the user got wrong in practice. */
export function Panel({ title, note, action, missed = false, children, className, id }) {
  return (
    <section
      id={id}
      className={cn('glass px-4 py-5 sm:px-5 flex flex-col gap-4 min-w-0', missed && 'missed-ring', className)}
      aria-label={typeof title === 'string' ? title : undefined}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2 className="text-base">{title}</h2>
            {note && <p className="text-xs text-muted">{note}</p>}
          </div>
          {action}
        </div>
      )}
      {missed && <MissedTag />}
      {children}
    </section>
  )
}

export function MissedTag({ className }) {
  return (
    <p className={cn('self-start inline-flex items-center gap-1.5 text-xs text-warn bg-warn-soft rounded-full px-2.5 py-1', className)}>
      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
      You missed a question on this
    </p>
  )
}

// Let long slash-joined drug lists wrap after each slash instead of mid-word
export function softBreaks(text) {
  if (typeof text !== 'string') return text
  return text.replace(/\//g, '/​')
}

const BIN = {
  yellow: { swatch: 'var(--bin-yellow)', name: 'Yellow' },
  red: { swatch: 'var(--bin-red)', name: 'Red' },
  white: { swatch: 'var(--bin-white)', name: 'White' },
  blue: { swatch: 'var(--bin-blue)', name: 'Blue' },
  black: { swatch: 'var(--bin-black)', name: 'Black' },
  green: { swatch: 'var(--bin-green)', name: 'Green' },
}

/** Colour protocols (BMW bins and the like): one tile per colour, contents, then what is done with it. */
function ColorGrid({ block }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {block.items.map((item, i) => {
        const bin = BIN[item.color] || BIN.blue
        return (
          <li key={i} className="relative rounded-input bg-paper-3 border border-rule overflow-hidden flex">
            <span aria-hidden="true" className="w-2 shrink-0 border-r border-rule" style={{ background: bin.swatch }} />
            <div className="flex-1 min-w-0 p-3.5 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full shrink-0 border border-rule shadow-sm"
                  style={{ background: bin.swatch }}
                />
                <h3 className="text-base min-w-0">{item.label || `${bin.name} category`}</h3>
              </div>
              {item.bullets.length > 0 && (
                <ul className="flex flex-col gap-1.5">
                  {item.bullets.map((b, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-ink-2">
                      <span aria-hidden="true" className="mt-[0.55em] w-1.5 h-1.5 rounded-full shrink-0" style={{ background: bin.swatch, boxShadow: '0 0 0 1px var(--color-rule)' }} />
                      <span className="flex-1 min-w-0 break-words">{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {item.treatment && (
                <p className="text-sm text-ink flex items-start gap-2 pt-2 border-t border-rule">
                  <Trash2 className="w-4 h-4 mt-0.5 text-muted shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-words">
                    <span className="text-muted">Disposal: </span>
                    {item.treatment}
                  </span>
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** Chip row used by the phone comparison view. */
function Chips({ items, value, onChange, label }) {
  return (
    <div role="tablist" aria-label={label} className="-mx-4 sm:-mx-5 px-4 sm:px-5 flex gap-1.5 overflow-x-auto overscroll-x-contain no-scrollbar pb-0.5">
      {items.map((text, i) => {
        const on = i === value
        return (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(i)}
            className={cn(
              'shrink-0 max-w-[14rem] truncate h-9 px-3.5 rounded-full text-sm border cursor-pointer transition-colors duration-short ease-out',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
              on ? 'text-paper-3 border-transparent' : 'bg-paper-3 text-ink-2 border-rule hover:text-ink'
            )}
            style={on ? { background: 'var(--arch)' } : undefined}
          >
            {text}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Phones: a 4–5 column table cannot fit 375px, so it becomes a switcher. "By row" shows one
 * entity (a drug, a disease) with every attribute; "By column" lines up one attribute across all
 * rows, which is the comparison the exam asks for.
 */
function ComparisonCards({ block }) {
  const [mode, setMode] = useState('row')
  const [rowIdx, setRowIdx] = useState(0)
  const [colIdx, setColIdx] = useState(1)
  const cols = block.columns
  const rows = block.rows
  const rowName = (r) => r[0] || '—'
  return (
    <div className="flex flex-col gap-3 sm:hidden">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted">{mode === 'row' ? `Tap a ${cols[0] ? cols[0].toLowerCase() : 'row'}` : 'Tap a feature to compare'}</p>
        <div className="flex gap-0.5 p-0.5 rounded-full bg-[var(--well-fill)]" role="group" aria-label="Compare by">
          {[
            ['row', `By ${cols[0] ? cols[0].toLowerCase() : 'row'}`],
            ['col', 'By feature'],
          ].map(([id, text]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
              className={cn('h-7 px-2.5 rounded-full text-xs cursor-pointer max-w-[8rem] truncate', mode === id ? 'bg-paper-3 text-ink shadow-sm' : 'text-muted')}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      {mode === 'row' ? (
        <>
          <Chips label={`${block.title}: rows`} items={rows.map(rowName)} value={rowIdx} onChange={setRowIdx} />
          <dl className="rounded-input border border-rule bg-paper-3 divide-y divide-[var(--color-rule)]">
            <div className="px-3.5 py-2.5">
              <dt className="visually-hidden">{cols[0]}</dt>
              <dd className="font-display font-bold text-ink">{rowName(rows[rowIdx])}</dd>
            </div>
            {cols.slice(1).map((c, ci) => (
              <div key={ci} className="px-3.5 py-2.5 flex flex-col gap-0.5">
                <dt className="text-xs arch-text font-medium">{c}</dt>
                <dd className="text-sm text-ink-2 break-words">{softBreaks(rows[rowIdx][ci + 1] || '—')}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <>
          <Chips label={`${block.title}: features`} items={cols.slice(1)} value={colIdx - 1} onChange={(i) => setColIdx(i + 1)} />
          <dl className="rounded-input border border-rule bg-paper-3 divide-y divide-[var(--color-rule)]">
            {rows.map((r, ri) => (
              <div key={ri} className="px-3.5 py-2.5 grid grid-cols-[minmax(0,8rem)_1fr] gap-3">
                <dt lang="en" className="text-sm font-display font-medium text-ink break-words hyphens-auto">{rowName(r)}</dt>
                <dd className="text-sm text-ink-2 break-words">{softBreaks(r[colIdx] || '—')}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </div>
  )
}

/**
 * Tablets and up: a fixed-layout table that fills the card. Columns share the width, text wraps
 * inside its cell, and only very wide tables (6+ columns) scroll sideways.
 */
function ComparisonTable({ block }) {
  const head = block.columns
  const n = head.length
  const firstPct = n <= 3 ? 24 : n === 4 ? 20 : 17
  const restPct = (100 - firstPct) / (n - 1)
  return (
    <>
      <ComparisonCards block={block} />
      <div className={cn('hidden sm:block', n >= 6 && 'overflow-x-auto overscroll-x-contain')} tabIndex={n >= 6 ? 0 : undefined} role="region" aria-label={`${block.title}, table`}>
        <table className="w-full table-fixed border-collapse text-sm" style={n >= 6 ? { minWidth: `${n * 9}rem` } : undefined}>
          <colgroup>
            {head.map((_, c) => (
              <col key={c} style={{ width: `${c === 0 ? firstPct : restPct}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b-2 border-rule">
              {head.map((col, c) => (
                <th key={c} scope="col" className={cn('text-left align-bottom font-medium text-xs py-2 px-2.5 first:pl-0', c === 0 ? 'text-muted' : 'arch-text')}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, r) => (
              <tr key={r} className="border-b border-rule last:border-b-0">
                {head.map((_, c) =>
                  c === 0 ? (
                    <th key={c} scope="row" className="text-left align-top font-display font-medium text-ink py-3 pr-2.5 break-words">
                      {row[c]}
                    </th>
                  ) : (
                    <td key={c} className="align-top text-ink-2 py-3 px-2.5 break-words">
                      {softBreaks(row[c] || '—')}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

/** Algorithm: numbered steps on a rail; a condition sits on the step it leads into. */
function Flowchart({ block }) {
  const number = new Map(block.steps.map((s, i) => [s.id, i + 1]))
  return (
    <ol className="flex flex-col">
      {block.steps.map((step, i) => {
        const last = i === block.steps.length - 1
        const branches = step.next.filter((n) => number.has(n))
        const isLinear = branches.length === 0 || (branches.length === 1 && number.get(branches[0]) === i + 2)
        return (
          <li key={step.id} className="relative flex gap-3 pb-4 last:pb-0">
            {!last && <span aria-hidden="true" className="absolute left-[15px] top-8 bottom-0 w-[2px] rounded-full" style={{ background: 'color-mix(in oklch, var(--arch) 30%, transparent)' }} />}
            <span
              aria-hidden="true"
              className="relative z-[1] w-8 h-8 rounded-full text-sm font-medium tabular flex items-center justify-center shrink-0 text-paper-3"
              style={{ background: 'var(--arch)' }}
            >
              {i + 1}
            </span>
            <div className="flex-1 min-w-0 flex flex-col gap-1.5 pt-1">
              {step.condition && (
                <span className="self-start text-2xs font-medium uppercase tracking-wide rounded-full px-2 py-0.5" style={{ color: 'var(--arch)', background: 'color-mix(in oklch, var(--arch) 10%, transparent)' }}>
                  {step.condition}
                </span>
              )}
              <p className="text-sm text-ink break-words">
                <span className="visually-hidden">Step {i + 1}: </span>
                {step.text}
              </p>
              {!isLinear && (
                <p className="text-xs text-muted inline-flex items-center gap-1.5 flex-wrap">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  {branches.map((b) => `Step ${number.get(b)}`).join(' or ')}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function BulletGroups({ block }) {
  return (
    <div className="flex flex-col gap-4">
      {block.groups.map((g, i) => (
        <div key={i} className="flex flex-col gap-2">
          {g.heading && <h3 className="text-sm" style={{ color: 'var(--arch)' }}>{g.heading}</h3>}
          <ul className="flex flex-col gap-1.5">
            {g.bullets.map((b, j) => (
              <li key={j} className="flex items-start gap-2.5 text-sm text-ink-2">
                <span aria-hidden="true" className="mt-[0.6em] w-1.5 h-1.5 rounded-full shrink-0 bg-muted" />
                <span className="flex-1 min-w-0 break-words">{softBreaks(b)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

const NOTES = {
  color_coded_grid: 'Colour, what goes in, how it is disposed of',
  comparison_table: 'Compare side by side',
  flowchart: 'Step by step',
  structured_bullets: null,
}

export function CoreBlock({ block, missed }) {
  const Body = { color_coded_grid: ColorGrid, comparison_table: ComparisonTable, flowchart: Flowchart, structured_bullets: BulletGroups }[block.type]
  if (!Body) return null
  return (
    <Panel title={block.title} note={NOTES[block.type]} missed={missed}>
      <Body block={block} />
    </Panel>
  )
}

/**
 * Revision form of a sentence: its first clause, cut at a word boundary. "Bactericidal; inhibits
 * InhA (mycolic acid) after activation by KatG" -> "Bactericidal". Short text is kept whole.
 */
export function brief(text, max = 80) {
  const s = String(text || '').trim()
  if (s.length <= max) return s
  // Keep whole clauses ("MPO negative; TdT positive; PAS block positive") while they fit
  const clauses = s.split(/;\s+|\.\s+(?=[A-Z])/)
  let out = clauses[0]
  for (const c of clauses.slice(1)) {
    if ((out + '; ' + c).length > max) break
    out += '; ' + c
  }
  // Still long: drop parentheticals, then cut at a word
  if (out.length > max) out = out.replace(/\s*\([^)]*\)/g, '')
  if (out.length > max) out = out.slice(0, max).replace(/\s+\S*$/, '') + '…'
  return out.replace(/[,;:]$/, '')
}

/** "Acute Myeloid Leukemia (AML)" -> "AML"; otherwise a short form of the column name. */
function shortLabel(col) {
  const m = /\(([A-Z][A-Za-z0-9+/-]{0,9})\)/.exec(col)
  return m ? m[1] : brief(col, 22)
}

/** One block, condensed for the 3-minute card: every item kept, each cut to what you revise. */
export function CompactBlock({ block, missed }) {
  let body = null
  if (block.type === 'color_coded_grid') {
    body = (
      <ul className="flex flex-col gap-2">
        {block.items.map((item, i) => {
          const bin = BIN[item.color] || BIN.blue
          return (
            <li key={i} className="flex gap-2.5 items-start">
              <span aria-hidden="true" className="mt-0.5 w-4 h-4 rounded-full shrink-0 border border-rule" style={{ background: bin.swatch }} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-display font-medium text-ink">{item.label || bin.name}</p>
                <p className="text-ink-2 break-words">{item.bullets.map((b) => brief(b, 48)).join(' · ')}</p>
                {item.treatment && <p className="text-xs text-muted break-words">Disposal: {brief(item.treatment, 70)}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    )
  } else if (block.type === 'comparison_table') {
    const cols = block.columns
    body = (
      <ul className="flex flex-col divide-y divide-[var(--color-rule)]">
        {block.rows.map((row, r) => (
          <li key={r} className="py-2 first:pt-0 last:pb-0 text-sm flex flex-col gap-0.5">
            <p className="font-display font-medium text-ink break-words">{row[0]}</p>
            {cols.slice(1).map((c, ci) =>
              row[ci + 1] ? (
                <p key={ci} className="text-ink-2 break-words">
                  <span className="arch-text text-xs font-medium">{shortLabel(c)}: </span>
                  {brief(row[ci + 1], 90)}
                </p>
              ) : null
            )}
          </li>
        ))}
      </ul>
    )
  } else if (block.type === 'flowchart') {
    body = (
      <ol className="flex flex-col gap-1.5">
        {block.steps.map((s, i) => (
          <li key={i} className="flex gap-2.5 text-sm items-start">
            <span aria-hidden="true" className="w-5 h-5 rounded-full text-2xs font-medium tabular flex items-center justify-center shrink-0 text-paper-3 mt-0.5" style={{ background: 'var(--arch)' }}>
              {i + 1}
            </span>
            <span className="text-ink-2 break-words min-w-0">{brief(s.text, 90)}</span>
          </li>
        ))}
      </ol>
    )
  } else if (block.type === 'structured_bullets') {
    body = (
      <div className="flex flex-col gap-2">
        {block.groups.map((g, i) => (
          <div key={i} className="text-sm">
            {g.heading && <p className="font-display font-medium text-ink">{g.heading}</p>}
            <ul className="flex flex-col gap-0.5">
              {g.bullets.map((b, j) => (
                <li key={j} className="text-ink-2 flex gap-2 items-start">
                  <span aria-hidden="true" className="mt-[0.55em] w-1 h-1 rounded-full bg-muted shrink-0" />
                  <span className="break-words min-w-0">{brief(b, 85)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    )
  }
  if (!body) return null
  return (
    <div className={cn('flex flex-col gap-2 min-w-0', missed && 'missed-ring pl-3')}>
      <h3 className="text-sm arch-text inline-flex items-center gap-1.5">
        {block.title}
        {missed && <span className="text-warn text-xs font-normal">· missed</span>}
      </h3>
      {body}
    </div>
  )
}
