import React, { useEffect, useState } from 'react'
import { Flag, AlertCircle, CheckCircle2, Send } from 'lucide-react'
import { apiService } from '../api/client'
import Sheet from './Sheet'

export default function FlagErrorDrawer({ isOpen, onClose, topic, preset = null }) {
  const [section, setSection] = useState('goldenAnchors')
  const [lineRef, setLineRef] = useState('')
  const [comment, setComment] = useState('')
  const [suggestedFix, setSuggestedFix] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Opened from under a photo or diagram: start on that visual
  useEffect(() => {
    if (isOpen && preset) {
      setSection(preset.section)
      setLineRef(preset.lineRef || '')
    }
  }, [isOpen, preset])

  const sections = [
    { id: 'goldenAnchors', label: 'Must-know anchors' },
    { id: 'twinsMatrix', label: 'Tables, algorithms and why-this-not-that' },
    { id: 'completeChecklist', label: '10-minute deep checklist' },
    { id: 'trapsAndMnemonics', label: 'Traps and memory hooks' },
    { id: 'mcq', label: 'MCQ or its explanation' },
    { id: 'visual', label: 'Photo or diagram' },
    { id: 'general', label: 'Something else' },
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!comment.trim()) {
      setErrorMsg('Describe what is wrong before sending.')
      document.getElementById('flag-comment')?.focus()
      return
    }

    setIsSubmitting(true)
    setErrorMsg('')

    try {
      await apiService.flagError({
        topicId: topic?.id,
        section,
        lineRef: lineRef.trim() || 'General Card',
        comment: comment.trim(),
        suggestedFix: suggestedFix.trim() || undefined,
      })

      setIsSuccess(true)
      setTimeout(() => {
        setIsSuccess(false)
        onClose()
        setComment('')
        setSuggestedFix('')
        setLineRef('')
      }, 1800)
    } catch (err) {
      console.error('Flag submit error:', err)
      setErrorMsg(err.response?.data?.message || 'The report did not send. Check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="Report a mistake"
      description="Reviewed by our editorial board of MD specialists"
      icon={
        <span aria-hidden="true" className="w-9 h-9 rounded-full bg-warn-soft text-warn flex items-center justify-center shrink-0">
          <Flag className="w-4 h-4" />
        </span>
      }
    >
      {isSuccess ? (
        <div role="status" className="py-8 flex flex-col items-center text-center gap-2">
          <CheckCircle2 className="w-10 h-10 text-success" aria-hidden="true" />
          <p className="font-display text-lg text-ink">Report sent</p>
          <p className="text-sm text-ink-2 max-w-xs">A specialist will check it against the reference you gave.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 pb-[calc(var(--sab)+8px)]">
          <div>
            <label htmlFor="flag-section" className="field-label">
              Section
            </label>
            <select id="flag-section" name="section" value={section} onChange={(e) => setSection(e.target.value)} className="field">
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="flag-line" className="field-label">
              Which line <span className="text-muted font-normal">(optional)</span>
            </label>
            <input
              id="flag-line"
              name="lineRef"
              type="text"
              autoComplete="off"
              value={lineRef}
              onChange={(e) => setLineRef(e.target.value)}
              placeholder="DOC regimen phase, or option C"
              className="field"
            />
          </div>

          <div>
            <label htmlFor="flag-comment" className="field-label">
              What is wrong
            </label>
            <textarea
              id="flag-comment"
              name="comment"
              value={comment}
              onChange={(e) => {
                setComment(e.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              rows={3}
              required
              aria-invalid={Boolean(errorMsg) && !comment.trim()}
              aria-describedby="flag-comment-hint"
              placeholder="Name the guideline or book, for example KDT 9e or NTEP 2024"
              className="field"
            />
            <p id="flag-comment-hint" className="field-hint" aria-live="polite">
              {errorMsg ? (
                <span className="text-error inline-flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {errorMsg}
                </span>
              ) : null}
            </p>
          </div>

          <div>
            <label htmlFor="flag-fix" className="field-label">
              Suggested correction <span className="text-muted font-normal">(optional)</span>
            </label>
            <input
              id="flag-fix"
              name="suggestedFix"
              type="text"
              autoComplete="off"
              value={suggestedFix}
              onChange={(e) => setSuggestedFix(e.target.value)}
              placeholder="BPaLM regimen, 26 weeks, per NTEP update"
              className="field"
            />
          </div>

          <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-accent-ink border-t-transparent rounded-full animate-spin keep-motion" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            {isSubmitting ? 'Sending report…' : 'Send report'}
          </button>
        </form>
      )}
    </Sheet>
  )
}
