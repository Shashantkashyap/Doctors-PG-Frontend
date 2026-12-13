import React from 'react'
import { Check, X, ChevronRight, Key, Lightbulb, ListChecks } from 'lucide-react'
import Sheet from './Sheet'
import { cn } from '../utils/cn'

const LETTERS = ['A', 'B', 'C', 'D']

/**
 * The explanation, in the order a student needs it:
 * the answer by name → the one-line takeaway → why it is right → why each other option is wrong
 * → what else to remember from the topic.
 */
export default function RuleOutDrawer({ isOpen, onClose, question, selectedIndex, onNextQuestion, isLastQuestion }) {
  if (!question) return null

  const isUserCorrect = selectedIndex === question.correctIndex
  const options = question.options || []
  const explanations = question.ruleOutExplanations || []
  const reasonFor = (i) => (explanations.find((e) => e.optionIndex === i) || explanations[i] || {}).reason || ''
  const correctText = options[question.correctIndex] || ''
  const directAnswer = question.directAnswer || `${LETTERS[question.correctIndex]}. ${correctText}`
  const whyCorrect = question.whyCorrect || reasonFor(question.correctIndex)
  const others = options.map((text, i) => ({ text, i })).filter(({ i }) => i !== question.correctIndex)
  const takeaways = (question.topicKeyTakeaways || []).slice(0, 4)

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={isUserCorrect ? 'Correct' : selectedIndex == null ? 'Explanation' : 'Not quite'}
      description={isUserCorrect ? 'Here is why, and why the others fail' : 'The answer, the reason, and why each option fails'}
      icon={
        <span
          aria-hidden="true"
          className={cn(
            'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
            isUserCorrect ? 'bg-success-soft text-success' : 'bg-error-soft text-error'
          )}
        >
          {isUserCorrect ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
        </span>
      }
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-quiet flex-1">
            Back to question
          </button>
          {onNextQuestion && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onNextQuestion()
              }}
              className="btn btn-primary flex-1"
            >
              {isLastQuestion ? 'Finish drill' : 'Next question'}
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* 1. The answer, named */}
        <section className="rounded-input bg-success-soft border border-success p-3.5 flex flex-col gap-1" aria-label="Correct answer">
          <p className="text-xs text-success font-medium">Correct answer</p>
          <p className="font-display font-bold text-ink text-base break-words">{directAnswer}</p>
          {!isUserCorrect && selectedIndex != null && options[selectedIndex] && (
            <p className="text-sm text-ink-2 break-words">
              You chose {LETTERS[selectedIndex]}. {String(options[selectedIndex]).replace(/^\s*[A-D][.)]\s*/, '')}
            </p>
          )}
        </section>

        {/* 2. One line to carry into the exam */}
        {question.keyTakeaway && (
          <section className="flex items-start gap-3" aria-label="Key takeaway">
            <span aria-hidden="true" className="w-8 h-8 rounded-full bg-warn-soft text-warn flex items-center justify-center shrink-0">
              <Key className="w-4 h-4" />
            </span>
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <h3 className="text-xs text-muted font-medium">Key takeaway</h3>
              <p className="text-[0.95rem] text-ink font-medium break-words">{question.keyTakeaway}</p>
            </div>
          </section>
        )}

        {/* 3. Why it is right */}
        {whyCorrect && (
          <section className="flex flex-col gap-1.5" aria-label="Why this is correct">
            <h3 className="text-sm">Why {LETTERS[question.correctIndex]} is right</h3>
            <p className="text-sm text-ink-2 break-words leading-relaxed">{whyCorrect}</p>
          </section>
        )}

        {/* 4. Why each other option fails */}
        <section className="flex flex-col gap-2" aria-label="Why the other options are wrong">
          <h3 className="text-sm">Why the others are wrong</h3>
          <ol className="flex flex-col gap-2">
            {others.map(({ text, i }) => {
              const isThisSelected = i === selectedIndex
              return (
                <li
                  key={i}
                  className={cn(
                    'p-3 rounded-input border flex gap-3',
                    isThisSelected ? 'bg-error-soft border-error' : 'bg-[var(--well-fill)] border-transparent'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'w-7 h-7 rounded-[8px] text-sm font-medium flex items-center justify-center shrink-0',
                      isThisSelected ? 'bg-error text-paper' : 'bg-paper-3 text-ink-2'
                    )}
                  >
                    {LETTERS[i]}
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-ink break-words">{text}</p>
                      {isThisSelected && <span className="text-xs text-error shrink-0 pt-0.5">Your answer</span>}
                    </div>
                    {reasonFor(i) && <p className="text-sm text-ink-2 break-words">{reasonFor(i)}</p>}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {/* 5. The rest of the topic, in a few lines */}
        {takeaways.length > 0 && (
          <section className="rounded-input border border-dashed border-rule p-3.5 flex flex-col gap-2" aria-label="Remember from this topic">
            <h3 className="text-sm inline-flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-accent" aria-hidden="true" />
              Remember from {question.topicTitle || 'this topic'}
            </h3>
            <ul className="flex flex-col gap-1.5">
              {takeaways.map((t, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink-2">
                  <Lightbulb className="w-3.5 h-3.5 text-muted shrink-0 mt-1" aria-hidden="true" />
                  <span className="flex-1 min-w-0 break-words">{t}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Sheet>
  )
}
