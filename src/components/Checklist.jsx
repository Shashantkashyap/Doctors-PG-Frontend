import React, { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  BookOpen,
} from 'lucide-react'
import { cn } from '../utils/cn'

// Helper to render markdown tables and formatted bullet lines cleanly
function MarkdownDomainRenderer({ content = '' }) {
  if (!content) return null

  const lines = content.split('\n')
  const blocks = []
  let tableRows = []
  let inTable = false

  lines.forEach((line) => {
    const trimmed = line.trim()
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      inTable = true
      if (!trimmed.match(/^\|[\s-:]+\|$/)) {
        const cells = trimmed
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim())
        tableRows.push(cells)
      }
    } else {
      if (inTable && tableRows.length > 0) {
        blocks.push({ type: 'table', rows: [...tableRows] })
        tableRows = []
        inTable = false
      }
      if (trimmed.startsWith('###')) {
        blocks.push({ type: 'h3', text: trimmed.replace(/^###\s*/, '') })
      } else if (trimmed.startsWith('##')) {
        blocks.push({ type: 'h2', text: trimmed.replace(/^##\s*/, '') })
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        blocks.push({ type: 'bullet', text: trimmed.replace(/^[-*]\s*/, '') })
      } else if (trimmed.length > 0) {
        blocks.push({ type: 'p', text: trimmed })
      }
    }
  })

  if (inTable && tableRows.length > 0) {
    blocks.push({ type: 'table', rows: tableRows })
  }

  return (
    <div className="space-y-2 text-xs text-slate-700 leading-relaxed font-sans">
      {blocks.map((block, i) => {
        if (block.type === 'h2') {
          return (
            <h3 key={i} className="text-xs sm:text-sm font-bold text-slate-900 pt-2 border-b border-slate-100 pb-1">
              {block.text}
            </h3>
          )
        }
        if (block.type === 'h3') {
          return (
            <h4 key={i} className="text-xs font-bold text-blue-700 pt-1">
              {block.text}
            </h4>
          )
        }
        if (block.type === 'table') {
          const [header, ...bodyRows] = block.rows
          return (
            <div key={i} className="overflow-x-auto my-2 rounded-xl border border-slate-200/80 bg-slate-50/70 shadow-2xs">
              <table className="w-full text-left border-collapse text-xs">
                {header && (
                  <thead>
                    <tr className="bg-slate-100/80 border-b border-slate-200/70 text-slate-900">
                      {header.map((col, cIdx) => (
                        <th key={cIdx} className="p-2.5 font-bold border-r border-slate-200/70 last:border-r-0">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody className="divide-y divide-slate-200/60 text-slate-800">
                  {bodyRows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-white transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-2.5 border-r border-slate-200/60 last:border-r-0">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        if (block.type === 'bullet') {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-blue-600 font-bold mt-0.5">•</span>
              <span className="flex-1">{block.text}</span>
            </div>
          )
        }
        return (
          <p key={i} className="text-slate-700">
            {block.text}
          </p>
        )
      })}
    </div>
  )
}

export default function Checklist({ checklist = [] }) {
  const [openSections, setOpenSections] = useState({ 0: true, 1: true })
  const [checkedMap, setCheckedMap] = useState({})

  if (!checklist || checklist.length === 0) {
    return (
      <div className="py-16 text-center text-slate-400 font-medium">
        <p className="text-xs">Clinical knowledge base is in editorial preparation.</p>
      </div>
    )
  }

  const toggleSection = (index) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  const toggleBullet = (sIdx, bIdx) => {
    const key = `${sIdx}-${bIdx}`
    setCheckedMap((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const expandAll = () => {
    const all = {}
    checklist.forEach((_, i) => {
      all[i] = true
    })
    setOpenSections(all)
  }

  const collapseAll = () => {
    setOpenSections({})
  }

  return (
    <div className="space-y-3 pb-4 animate-fade-in font-sans">
      {/* Controls & Domain Progress Header */}
      <div className="p-3.5 rounded-[22px] backdrop-blur-xl bg-white/80 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-blue-600 stroke-[2] shrink-0" />
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              10-Minute Knowledge Base ({checklist.length} Domains)
            </h3>
            <span className="text-[10.5px] text-slate-500 font-medium">
              Structured clinical checklist & comparative tables
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={expandAll}
            className="text-slate-500 hover:text-slate-900 transition-colors text-[11px] font-semibold cursor-pointer"
          >
            Expand
          </button>
          <span className="text-slate-300">·</span>
          <button
            onClick={collapseAll}
            className="text-slate-500 hover:text-slate-900 transition-colors text-[11px] font-semibold cursor-pointer"
          >
            Collapse
          </button>
        </div>
      </div>

      {/* Accordion Cards for Domains */}
      <div className="space-y-2.5">
        {checklist.map((section, idx) => {
          const isOpen = Boolean(openSections[idx])
          const bullets = section.bullets || []
          const hasMarkdown = Boolean(section.contentMarkdown || section.content)
          const domainName = section.domain || section.title || `Domain ${idx + 1}`

          return (
            <div
              key={idx}
              className={cn(
                'rounded-[22px] border transition-all duration-150 overflow-hidden',
                isOpen
                  ? 'backdrop-blur-xl bg-white/90 border-blue-500/40 shadow-xs ring-1 ring-blue-500/10'
                  : 'backdrop-blur-xl bg-white/75 hover:bg-white/90 border-white/85 shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04)]'
              )}
            >
              {/* Accordion Header */}
              <button
                onClick={() => toggleSection(idx)}
                className="w-full p-3.5 flex items-center justify-between text-left transition-colors gap-2 cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug break-words">
                    {domainName}
                  </h4>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Accordion Body */}
              {isOpen && (
                <div className="px-4 pb-4 pt-1 space-y-2 border-t border-slate-100">
                  {hasMarkdown && (
                    <MarkdownDomainRenderer content={section.contentMarkdown || section.content} />
                  )}

                  {bullets && bullets.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {bullets.map((bullet, bIdx) => {
                        const isChecked = Boolean(checkedMap[`${idx}-${bIdx}`])
                        return (
                          <div
                            key={bIdx}
                            onClick={() => toggleBullet(idx, bIdx)}
                            className={cn(
                              'p-2 rounded-xl flex items-start gap-2.5 text-xs leading-relaxed transition-all cursor-pointer select-none active:scale-[0.99]',
                              isChecked
                                ? 'bg-emerald-50 text-slate-400 line-through'
                                : 'hover:bg-slate-50 text-slate-700 font-medium'
                            )}
                          >
                            <div className="mt-0.5 shrink-0">
                              {isChecked ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-400 hover:text-blue-600 transition-colors" />
                              )}
                            </div>
                            <span className="flex-1 break-words">{bullet}</span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
