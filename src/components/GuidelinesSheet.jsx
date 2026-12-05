import React from 'react'
import { AlertTriangle, ChevronRight, Scale } from 'lucide-react'
import Sheet from './Sheet'

/** "NBE Answer Key Protocol: Cat II abolished. DS-TB uses FDCs." -> ["Cat II abolished.", "DS-TB uses FDCs."] */
function toSentences(text) {
  return String(text || '')
    .replace(/^NBE[^:]{0,32}:\s*/i, '')
    .split(/(?<=[.;])\s+(?=[A-Z(])/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** "Yellow: human anatomical waste" -> { label: 'Yellow', body: 'human anatomical waste' } */
function splitLabel(text, max = 44) {
  const m = new RegExp(`^([^:]{2,${max}}):\\s+(.+)$`, 's').exec(text)
  return m ? { label: m[1].trim(), body: m[2].trim() } : { label: null, body: text }
}

export default function GuidelinesSheet({
  isOpen,
  onClose,
  guidelines,
  topicTitle = 'Clinical Topic',
  onStartMcqs,
}) {
  if (!guidelines) return null

  const programName = guidelines.program || guidelines.title || 'National Health Program Guidelines'
  const [first, ...rest] = toSentences(guidelines.examControversyAlert)
  const lead = first ? splitLabel(first, 80) : null
  const keyUpdates = guidelines.keyUpdates
  const updates = (
    Array.isArray(keyUpdates)
      ? keyUpdates
      : typeof keyUpdates === 'string'
      ? keyUpdates.split('\n').map((s) => s.trim()).filter(Boolean)
      : []
  ).map((u) => splitLabel(u))

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={programName}
      description={`Exam guideline for ${topicTitle}`}
      icon={
        <span className="w-11 h-11 flex items-center justify-center shrink-0 -ml-1">
          <img src="/modern_3d_doctor_chatbot.svg" alt="" width="40" height="40" className="w-10 h-10 object-contain" />
        </span>
      }
      footer={
        onStartMcqs && (
          <button
            type="button"
            onClick={() => {
              onClose()
              onStartMcqs()
            }}
            className="btn btn-primary w-full"
          >
            Test yourself on this
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )
      }
    >
      {/* The answer the exam marks correct: the one thing to remember, set large */}
      {lead && (
        <section className="-mx-5 -mt-4 px-5 py-5 bg-warn-soft flex flex-col gap-3" aria-labelledby="gl-answer">
          <h3 id="gl-answer" className="text-sm font-medium text-warn inline-flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            What NBE marks correct
          </h3>
          <div className="flex flex-col gap-1">
            {lead.label && <p className="text-xs text-ink-2">{lead.label}</p>}
            <p className="font-display text-lg font-medium leading-snug text-ink text-pretty">{lead.body}</p>
          </div>
          {rest.length > 0 && (
            <ul className="flex flex-col gap-2">
              {rest.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-ink-2 text-pretty">
                  <span className="mt-[0.55em] w-1.5 h-1.5 rounded-full bg-warn shrink-0" aria-hidden="true" />
                  <span className="flex-1 break-words">{line}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* What changed: numbered, label on its own line so each row scans in one glance */}
      {updates.length > 0 && (
        <section className="pt-5 flex flex-col gap-1" aria-labelledby="gl-updates">
          <h3 id="gl-updates" className="text-base flex items-baseline justify-between">
            What changed
            <span className="text-sm text-muted font-body font-normal tabular">{updates.length} updates</span>
          </h3>
          <ol className="rows">
            {updates.map(({ label, body }, i) => (
              <li key={i} className="py-3.5 flex items-start gap-3.5">
                <span className="font-display text-xl leading-none text-accent tabular w-7 shrink-0 pt-0.5" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  {label && <p className="font-display text-sm font-medium text-ink">{label}</p>}
                  <p className="text-sm text-ink-2 break-words text-pretty">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* The exam rule, once, as a closing line rather than a box */}
      <p className="pt-4 mt-1 border-t border-rule flex items-start gap-2.5 text-sm text-muted">
        <Scale className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          Textbook and program disagree? When the question names a national program, answer by the program.
        </span>
      </p>
    </Sheet>
  )
}
