import React, { useState } from 'react'
import { X, Flag, AlertCircle, CheckCircle2, Send } from 'lucide-react'
import { apiService } from '../api/client'

export default function FlagErrorDrawer({ isOpen, onClose, topic }) {
  const [section, setSection] = useState('goldenAnchors')
  const [lineRef, setLineRef] = useState('')
  const [comment, setComment] = useState('')
  const [suggestedFix, setSuggestedFix] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!isOpen) return null

  const sections = [
    { id: 'goldenAnchors', label: 'Golden Anchors (DOC / IOC / MCC)' },
    { id: 'twinsMatrix', label: 'Twins Matrix Differentiator' },
    { id: 'completeChecklist', label: '10m Checklist Domain' },
    { id: 'trapsAndMnemonics', label: 'Traps & Mnemonics' },
    { id: 'mcq', label: 'MCQ & Rule-Out Option' },
    { id: 'general', label: 'General Clinical Discrepancy' },
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!comment.trim()) {
      setErrorMsg('Please describe the clinical discrepancy.')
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
      setErrorMsg(err.response?.data?.message || 'Failed to submit clinical flag.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/35 backdrop-blur-xs animate-fade-in">
      <div className="flex-1 cursor-pointer" onClick={onClose} />

      <div className="w-full max-w-lg mx-auto bg-white/95 backdrop-blur-2xl border-t border-white/90 rounded-t-[32px] shadow-[0_-12px_45px_rgba(15,23,42,0.18)] p-5 space-y-4 max-h-[85vh] overflow-y-auto animate-slide-up">
        {/* Drag Handle */}
        <div className="w-12 h-1.5 bg-slate-200/80 rounded-full mx-auto mb-1 cursor-grab" onClick={onClose} />

        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Flag Clinical Discrepancy
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Audited by our editorial board of MD specialists
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100/80 hover:bg-slate-200 text-slate-500 hover:text-slate-900 border border-slate-200/60 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h4 className="text-base font-bold text-slate-900">Flag Submitted</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto font-medium">
              Your observation has been queued for specialist editorial verification.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Section
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-sky-500 focus:bg-white focus:outline-none transition-colors"
              >
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Line Reference (Optional)
              </label>
              <input
                type="text"
                value={lineRef}
                onChange={(e) => setLineRef(e.target.value)}
                placeholder="e.g. DOC regimen phase or Option C"
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-sky-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Clinical Observation *
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                required
                placeholder="Describe the discrepancy with guideline reference (e.g. KDT 9e, Robbins 11e, Park 27e, NTEP 2024)..."
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-sky-500 focus:bg-white focus:outline-none transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Suggested Replacement (Optional)
              </label>
              <input
                type="text"
                value={suggestedFix}
                onChange={(e) => setSuggestedFix(e.target.value)}
                placeholder="e.g. BPaLM regimen 26 weeks as per NTEP update"
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-sky-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit for Specialist Audit</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
