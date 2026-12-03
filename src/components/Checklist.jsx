import React, { useState } from 'react'
import {
  ChevronDown,
  CheckCircle2,
  Circle,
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
    <div className="flex flex-col gap-3 text-sm text-ink-2 leading-relaxed">
      {blocks.map((block, i) => {
        if (block.type === 'h2') {
          return (
            <h3 key={i} className="text-sm text-ink pt-2 pb-1 border-b border-rule">
              {block.text}
            </h3>
          )
        }
        if (block.type === 'h3') {
          return (
            <h4 key={i} className="text-sm text-accent pt-1">
              {block.text}
            </h4>
          )
        }
        if (block.type === 'table') {
          const [header, ...bodyRows] = block.rows
          return (
            <div key={i} className="-mx-5 overflow-x-auto no-scrollbar">
              <table className="min-w-full text-left border-collapse text-sm mx-5" style={{ width: 'max-content', maxWidth: 'none' }}>
                {header && (
                  <thead>
                    <tr className="border-b border-rule">
                      {header.map((col, cIdx) => (
                        <th key={cIdx} scope="col" className="py-2 pr-4 font-medium text-ink whitespace-nowrap align-bottom">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody className="divide-y divide-rule">
                  {bodyRows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className={cn('py-2.5 pr-4 align-top min-w-[8rem] max-w-[14rem]', cIdx === 0 ? 'text-ink' : 'text-ink-2')}>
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
            <p key={i} className="flex items-start gap-2.5">
              <span aria-hidden="true" className="mt-[0.6em] w-1.5 h-1.5 rounded-full bg-muted shrink-0" />
              <span className="flex-1 break-words">{block.text}</span>
            </p>
          )
        }
        return (
          <p key={i} className="break-words">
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
      <div className="glass p-5 flex flex-col gap-2">
        <p className="font-display font-bold text-base text-ink">Deep notes are not ready yet</p>
        <p className="text-sm text-ink-2">This topic’s 10-minute checklist is still being written. The 3-minute card and MCQs are ready now.</p>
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
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-sm text-ink-2">
          <span className="text-ink tabular">{checklist.length}</span> domains, tables and checkpoints
        </p>
        <div className="flex items-center -mr-3">
          <button type="button" onClick={expandAll} className="btn btn-ghost px-3">
            Expand all
          </button>
          <button type="button" onClick={collapseAll} className="btn btn-ghost px-3">
            Collapse
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {checklist.map((section, idx) => {
          const isOpen = Boolean(openSections[idx])
          const bullets = section.bullets || []
          const hasMarkdown = Boolean(section.contentMarkdown || section.content)
          const domainName = section.domain || section.title || `Domain ${idx + 1}`
          const panelId = `checklist-panel-${idx}`

          return (
            <section key={idx} className={cn('glass overflow-hidden', isOpen && 'border-rule')}>
              <h3 className="m-0">
                <button
                  type="button"
                  onClick={() => toggleSection(idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full min-h-[56px] px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2 rounded-card"
                >
                  <span className="font-display text-base text-ink break-words min-w-0">{domainName}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn('w-5 h-5 text-muted shrink-0 transition-transform duration-short ease-out', isOpen && 'rotate-180')}
                  />
                </button>
              </h3>

              {isOpen && (
                <div id={panelId} className="px-5 pb-5 pt-1 flex flex-col gap-3">
                  {section.title && section.domain && section.title !== section.domain && (
                    <p className="text-sm text-ink">{section.title}</p>
                  )}
                  {hasMarkdown && <MarkdownDomainRenderer content={section.contentMarkdown || section.content} />}

                  {bullets && bullets.length > 0 && (
                    <ul className="flex flex-col gap-1">
                      {bullets.map((bullet, bIdx) => {
                        const isChecked = Boolean(checkedMap[`${idx}-${bIdx}`])
                        return (
                          <li key={bIdx}>
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={isChecked}
                              onClick={() => toggleBullet(idx, bIdx)}
                              className={cn(
                                'w-full min-h-[44px] -mx-2 px-2 py-2 rounded-input flex items-start gap-3 text-left text-sm cursor-pointer',
                                'transition-colors duration-short ease-out hover:bg-paper-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                                isChecked ? 'text-muted' : 'text-ink-2'
                              )}
                            >
                              {isChecked ? (
                                <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
                              ) : (
                                <Circle className="w-5 h-5 text-muted shrink-0" aria-hidden="true" />
                              )}
                              <span className={cn('flex-1 break-words', isChecked && 'line-through decoration-muted')}>{bullet}</span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
