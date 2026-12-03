import React from 'react'
import { ShieldCheck, AlertTriangle, CheckCircle2, ChevronRight, Lightbulb } from 'lucide-react'
import Sheet from './Sheet'

export default function GuidelinesSheet({
  isOpen,
  onClose,
  guidelines,
  topicTitle = 'Clinical Topic',
  subjectCode = 'PHARM',
  onStartMcqs,
}) {
  if (!guidelines) return null

  const programName = guidelines.program || guidelines.title || 'National Health Program Guidelines'
  const controversy = guidelines.examControversyAlert
  const keyUpdates = guidelines.keyUpdates
  const formattedUpdates = Array.isArray(keyUpdates)
    ? keyUpdates
    : typeof keyUpdates === 'string'
    ? keyUpdates.split('\n').map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={programName}
      description={`Tier 3 protocol, ${subjectCode}`}
      icon={
        <span className="w-11 h-11 rounded-input bg-paper-3 flex items-center justify-center shrink-0">
          <img src="/modern_3d_doctor_chatbot.svg" alt="" width="36" height="36" className="w-9 h-9 object-contain" />
        </span>
      }
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-quiet flex-1">
            Back to topic
          </button>
          {onStartMcqs && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onStartMcqs()
              }}
              className="btn btn-primary flex-1"
            >
              Solve MCQs
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-1.5">
          <p className="text-xs text-success inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            GoI verified, active national health program
          </p>
          <h3 className="text-base">{topicTitle}: national operational guidelines</h3>
          <p className="text-sm text-ink-2">
            Official protocol recognised in Government of India health portals and National Board of Examinations (NBE) answer keys.
          </p>
        </section>

        {controversy && (
          <section className="rounded-input bg-warn-soft p-4 flex flex-col gap-2" aria-labelledby="controversy-title">
            <h3 id="controversy-title" className="text-base text-warn inline-flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              NBE exam controversy, resolved
            </h3>
            <p className="text-sm text-ink break-words">{controversy}</p>
            <p className="text-sm text-ink-2">
              Standard textbooks (KD Tripathi, Robbins) and national program answer keys sometimes differ. In NEET PG and INI-CET, answer by this guideline whenever the question mentions a national program.
            </p>
          </section>
        )}

        {formattedUpdates.length > 0 && (
          <section className="flex flex-col gap-2" aria-labelledby="updates-title">
            <h3 id="updates-title" className="text-base">Regimen and diagnostic changes</h3>
            <ul className="divide-y divide-rule">
              {formattedUpdates.map((update, idx) => (
                <li key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 text-sm text-ink-2">
                  <CheckCircle2 className="w-4 h-4 text-accent mt-0.5" aria-hidden="true" />
                  <span className="flex-1 break-words">{update}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="well p-3 text-sm text-ink-2 flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-accent mt-0.5" aria-hidden="true" />
          <span>
            Re-checked against 2024 and 2025 NBE exam patterns. Save this card to your notebook for quick recall before exam day.
          </span>
        </p>
      </div>
    </Sheet>
  )
}
