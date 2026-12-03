import React, { useState } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'
import { LogoIcon } from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { cn } from '../utils/cn'
import Segmented from '../components/Segmented'

const EXAMS = [
  { id: 'NEET_PG', label: 'NEET PG' },
  { id: 'INI_CET', label: 'INI-CET' },
  { id: 'FMGE', label: 'FMGE' },
]

export default function LoginScreen({ onLoginSuccess }) {
  const { login } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [targetExam, setTargetExam] = useState('NEET_PG')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [validationDetails, setValidationDetails] = useState(null)

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    setErrorMessage('')
    setValidationDetails(null)

    if (!name.trim()) {
      setErrorMessage('Please enter your name')
      return
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await login({ name, email, targetExam })
      setIsSubmitting(false)

      if (result.success) {
        if (onLoginSuccess) onLoginSuccess(result.user)
      } else {
        setErrorMessage(result.error || 'Unable to sign in. Please check your details.')
        if (result.details) setValidationDetails(result.details)
      }
    } catch (err) {
      setIsSubmitting(false)
      setErrorMessage(err?.message || 'Authentication error. Please try again.')
    }
  }

  const fieldError = (field) => {
    if (!errorMessage || validationDetails) return false
    if (field === 'name') return errorMessage === 'Please enter your name'
    if (field === 'email') return errorMessage === 'Please enter a valid email address'
    return false
  }

  return (
    <div className="relative min-h-dvh w-full flex flex-col items-center justify-center px-[var(--gutter)] py-10 text-ink">
      <div className="app-ground" aria-hidden="true" />

      <main className="relative w-full max-w-[380px] flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <LogoIcon className="w-12 h-12" />
          <div className="flex flex-col gap-1.5">
            <p className="font-display text-lg text-ink">ClinIQ</p>
            <h1 className="text-3xl">Revise any topic in three minutes</h1>
            <p className="text-sm text-ink-2">Short clinical capsules and exam-calibrated MCQs for MBBS doctors.</p>
          </div>
        </header>

        <form onSubmit={handleSubmit} noValidate className="glass p-5 flex flex-col gap-4">
          <div>
            <label htmlFor="full-name" className="field-label">
              Your name
            </label>
            <input
              id="full-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Aarav Sharma"
              autoComplete="name"
              autoCapitalize="words"
              required
              aria-invalid={fieldError('name')}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="email-address" className="field-label">
              Email
            </label>
            <input
              id="email-address"
              name="email"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@hospital.edu"
              autoComplete="email"
              autoCapitalize="off"
              spellCheck={false}
              required
              aria-invalid={fieldError('email')}
              className="field"
            />
          </div>

          <div>
            <p id="exam-label" className="field-label">
              Target exam
            </p>
            <Segmented
              labelledBy="exam-label"
              value={targetExam}
              onChange={setTargetExam}
              options={EXAMS.map((exam) => ({ value: exam.id, label: exam.label }))}
            />
          </div>

          {/* Error slot: reserved height so a message never pushes the button */}
          <div className="min-h-[1.5rem]" aria-live="polite">
            {validationDetails ? (
              <ul className="text-sm text-error flex flex-col gap-0.5">
                {Object.values(validationDetails)
                  .flat()
                  .map((msg, i) => (
                    <li key={i}>{msg}</li>
                  ))}
              </ul>
            ) : errorMessage ? (
              <p className="text-sm text-error flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </p>
            ) : null}
          </div>

          <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin keep-motion" aria-hidden="true" />}
            {isSubmitting ? 'Signing in…' : 'Enter ClinIQ'}
          </button>
        </form>

        <p className="text-sm text-muted">Your progress syncs across your devices.</p>
      </main>
    </div>
  )
}
