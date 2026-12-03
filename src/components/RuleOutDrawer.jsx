import React from 'react'
import { Check, X, ChevronRight } from 'lucide-react'
import Sheet from './Sheet'
import { cn } from '../utils/cn'

export default function RuleOutDrawer({ isOpen, onClose, question, selectedIndex, onNextQuestion, isLastQuestion }) {
  if (!question) return null

  const isUserCorrect = selectedIndex === question.correctIndex
  const options = question.options || []
  const explanations = question.ruleOutExplanations || []
  const optionLetters = ['A', 'B', 'C', 'D']

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={isUserCorrect ? 'Correct' : 'Why each option fails'}
      description="The rule-out for all four options"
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
      <ol className="flex flex-col gap-2">
        {options.map((optionText, optIdx) => {
          const isThisCorrect = optIdx === question.correctIndex
          const isThisSelected = optIdx === selectedIndex
          const explanationObj =
            explanations.find((e) => e.optionIndex === optIdx) || (explanations[optIdx] ? explanations[optIdx] : null)
          const reasonText =
            explanationObj?.reason ||
            (isThisCorrect
              ? 'Standard first-line choice based on current clinical consensus and NBE keys.'
              : 'Distractor ruled out in this clinical vignette.')
          const verdict = isThisCorrect ? 'Correct' : isThisSelected ? 'Your answer' : 'Ruled out'

          return (
            <li
              key={optIdx}
              className={cn(
                'p-3 rounded-input border flex gap-3',
                isThisCorrect
                  ? 'bg-success-soft border-success'
                  : isThisSelected
                  ? 'bg-error-soft border-error'
                  : 'bg-[var(--well-fill)] border-transparent'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'w-7 h-7 rounded-[8px] text-sm font-medium flex items-center justify-center shrink-0',
                  isThisCorrect ? 'bg-success text-paper' : isThisSelected ? 'bg-error text-paper' : 'bg-paper-3 text-ink-2'
                )}
              >
                {optionLetters[optIdx]}
              </span>
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-ink break-words">{optionText}</p>
                  <span
                    className={cn(
                      'text-xs shrink-0 pt-0.5',
                      isThisCorrect ? 'text-success' : isThisSelected ? 'text-error' : 'text-muted'
                    )}
                  >
                    {verdict}
                  </span>
                </div>
                <p className="text-sm text-ink-2 break-words">{reasonText}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </Sheet>
  )
}
