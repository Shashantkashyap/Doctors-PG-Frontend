import React, { useState, useEffect } from 'react'
import {
  ChevronLeft,
  Bookmark,
  Flag,
  CheckCircle2,
  Clock,
  Zap,
  BookOpen,
  Target,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react'
import WardCard from '../components/WardCard'
import Checklist from '../components/Checklist'
import McqDrill from '../components/McqDrill'
import FlagErrorDrawer from '../components/FlagErrorDrawer'
import GuidelinesSheet from '../components/GuidelinesSheet'
import ErrorBoundary from '../components/ErrorBoundary'
import { apiService } from '../api/client'
import { resolveTopicGuidelines } from '../utils/guidelinesResolver'
import { resolveFallbackTopic } from '../data/fallbackTopics'
import { cn } from '../utils/cn'

export default function TopicScreen({ topicSlug, onBack, onAttemptDone, initialLayer = 'wardCard' }) {
  const [activeLayer, setActiveLayer] = useState(() => {
    if (initialLayer && ['wardCard', 'checklist', 'mcqDrill'].includes(initialLayer)) {
      return initialLayer
    }
    if (typeof window !== 'undefined') {
      const layer = new URLSearchParams(window.location.search).get('layer')
      if (['wardCard', 'checklist', 'mcqDrill'].includes(layer)) return layer
    }
    return 'wardCard'
  })

  useEffect(() => {
    if (initialLayer && ['wardCard', 'checklist', 'mcqDrill'].includes(initialLayer)) {
      setActiveLayer(initialLayer)
    }
  }, [initialLayer, topicSlug])
  const [topic, setTopic] = useState(null)
  const [isPinned, setIsPinned] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isFlagDrawerOpen, setIsFlagDrawerOpen] = useState(false)
  const [isGuidelinesSheetOpen, setIsGuidelinesSheetOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('sheet') === 'guidelines'
    }
    return false
  })
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    let mounted = true
    setIsLoading(true)

    apiService
      .getTopic(topicSlug)
      .then((data) => {
        if (mounted && data?.topic) {
          setTopic(data.topic)
          setIsPinned(Boolean(data.userState?.isPinnedInNotebook))
        } else if (mounted) {
          const fallback = resolveFallbackTopic(topicSlug)
          if (fallback) setTopic(fallback)
        }
      })
      .catch((err) => {
        console.warn('Network fetch error, using offline fallback topic:', err)
        if (mounted) {
          const fallback = resolveFallbackTopic(topicSlug)
          if (fallback) setTopic(fallback)
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [topicSlug])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 1800)
  }

  const handleTogglePin = async () => {
    if (!topic?.id) return
    const nextState = !isPinned
    setIsPinned(nextState)

    try {
      const res = await apiService.toggleNotebook(topic.id)
      if (res?.bookmarked) {
        showToast('Saved to Notebook')
      } else {
        showToast('Removed from Notebook')
      }
    } catch (err) {
      console.error('Toggle notebook error:', err)
      setIsPinned(!nextState)
      showToast('Could not update notebook')
    }
  }

  if (isLoading) {
    return (
      <div className="w-full min-w-0" aria-busy="true" aria-label="Loading topic">
        <div className="-mx-[var(--gutter)] px-[var(--gutter)] pt-3 pb-3 flex flex-col gap-3">
          <div className="flex items-center justify-between h-11">
            <div className="skeleton h-9 w-28 rounded-full" />
            <div className="flex gap-2">
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="skeleton h-9 w-9 rounded-full" />
            </div>
          </div>
          <div className="skeleton h-6 w-2/3" />
          <div className="skeleton h-11 w-full" />
        </div>
        <div className="flex flex-col gap-3 pt-3">
          <div className="skeleton h-[84px] w-full rounded-card" />
          <div className="skeleton h-[148px] w-full rounded-card" />
          <div className="skeleton h-[148px] w-full rounded-card" />
        </div>
      </div>
    )
  }

  if (!topic) {
    return (
      <div className="pt-16">
        <div className="glass p-6 flex flex-col items-start gap-3">
          <h1 className="text-xl">Topic not found</h1>
          <p className="text-sm text-ink-2">
            This capsule is not on the server or saved on this phone. Go back and pick another topic.
          </p>
          <button type="button" onClick={onBack} className="btn btn-quiet">
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Back to curriculum
          </button>
        </div>
      </div>
    )
  }

  const handleLayerSwitch = (layer) => {
    setActiveLayer(layer)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const layers = [
    { id: 'wardCard', label: '3-min rapid', icon: Zap },
    { id: 'checklist', label: '10-min deep', icon: BookOpen },
    { id: 'mcqDrill', label: '10 MCQs', icon: Target },
  ]

  // Tier 3 Guidelines & Controversy Alert data
  const guidelines = resolveTopicGuidelines(topic, topicSlug)

  return (
    <div className="relative w-full min-w-0">
      {/* Toast: fixed, takes no layout space */}
      {toastMessage && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 z-toast glass-chrome rounded-full px-4 py-2 text-sm text-ink flex items-center gap-2 animate-scale-up"
          style={{ top: 'calc(var(--sat) + 12px)' }}
        >
          <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sticky glass header: back, actions, title and the three layers */}
      <header
        className="sticky top-0 z-sticky -mx-[var(--gutter)] px-[var(--gutter)] pb-3 flex flex-col gap-2 glass-chrome border-x-0 border-t-0 rounded-none"
        style={{ marginTop: 'calc(-1 * var(--sat))', paddingTop: 'calc(var(--sat) + 8px)' }}
      >
        <div className="flex items-center justify-between gap-2 h-11">
          <button type="button" onClick={onBack} className="btn btn-ghost -ml-3 pl-2 pr-3">
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            Curriculum
          </button>

          <div className="flex items-center gap-1 min-w-0">
            <span className="text-xs text-ink-2 px-2.5 py-1 rounded-full bg-paper-3 truncate max-w-[9rem]">
              {topic.subject?.name || 'Medical'}
            </span>
            <button
              type="button"
              onClick={handleTogglePin}
              aria-pressed={isPinned}
              aria-label={isPinned ? 'Remove from notebook' : 'Save to notebook'}
              className={cn('btn btn-ghost btn-icon rounded-full', isPinned && 'text-accent')}
            >
              <Bookmark className={cn('w-5 h-5', isPinned && 'fill-current')} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsFlagDrawerOpen(true)}
              aria-label="Report a mistake in this topic"
              className="btn btn-ghost btn-icon rounded-full -mr-3"
            >
              <Flag className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h1 className="text-xl max-w-none line-clamp-2">{topic.title}</h1>

        {/* Segmented control: equal thirds, fixed height, the active fill never resizes anything */}
        <div role="tablist" aria-label="Study mode" className="grid grid-cols-3 gap-1 p-1 rounded-input bg-paper">
          {layers.map((layer) => {
            const Icon = layer.icon
            const isActive = activeLayer === layer.id
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleLayerSwitch(layer.id)}
                className={cn(
                  'h-10 rounded-[8px] text-sm font-medium flex items-center justify-center gap-1.5 min-w-0 cursor-pointer',
                  'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                  isActive ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive && 'text-accent')} aria-hidden="true" />
                <span className="truncate">{layer.label}</span>
              </button>
            )
          })}
        </div>
      </header>

      <div className="flex flex-col gap-3 pt-4">
        {/* Guidelines banner: opens the guidelines sheet */}
        <button
          type="button"
          onClick={() => setIsGuidelinesSheetOpen(true)}
          className="glass press w-full p-4 text-left flex items-center gap-3 cursor-pointer"
        >
          <span className="relative w-12 h-12 rounded-input bg-paper-3 flex items-center justify-center shrink-0">
            <img src="/modern_3d_doctor_chatbot.svg" alt="" width="40" height="40" className="w-10 h-10 object-contain" />
          </span>
          <span className="flex-1 min-w-0 flex flex-col gap-1">
            <span className="flex items-center gap-1.5 flex-wrap text-xs">
              <span className="text-accent">2024–25 guidelines</span>
              {guidelines?.examControversyAlert && (
                <span className="inline-flex items-center gap-1 text-warn">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  Controversy resolved
                </span>
              )}
            </span>
            <span className="font-display text-sm text-ink line-clamp-2">
              {guidelines?.program || 'Active National Health Protocol'}
            </span>
            <span className="text-xs text-muted line-clamp-1">Official NBE answer key protocol and WHO updates</span>
          </span>
          <span className="btn btn-quiet h-9 min-h-0 px-3 shrink-0" aria-hidden="true">View</span>
        </button>

        <ErrorBoundary>
          {activeLayer === 'wardCard' && <WardCard topic={topic} />}
          {activeLayer === 'checklist' && <Checklist checklist={topic.completeChecklist} />}
          {activeLayer === 'mcqDrill' && (
            <McqDrill topic={topic} topicSlug={topicSlug} onAttemptDone={onAttemptDone} />
          )}
        </ErrorBoundary>
      </div>

      {/* Floating doctor: opens the guidelines sheet. Fixed, so it never moves the page. */}
      <div
        className="fixed inset-x-0 z-nav pointer-events-none"
        style={{ bottom: 'calc(var(--sab) + 16px)' }}
      >
        <div className="mx-auto w-full max-w-[var(--container)] px-[var(--gutter)] flex justify-end">
          <button
            type="button"
            onClick={() => setIsGuidelinesSheetOpen(true)}
            aria-label={guidelines?.examControversyAlert ? 'Open guidelines, controversy resolved' : 'Open guidelines'}
            className="pointer-events-auto relative w-14 h-14 rounded-card glass-chrome flex items-center justify-center cursor-pointer press"
          >
            <img src="/modern_3d_doctor_chatbot.svg" alt="" width="44" height="44" className="w-11 h-11 object-contain" />
            {guidelines?.examControversyAlert && (
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-warn text-paper flex items-center justify-center"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
              </span>
            )}
          </button>
        </div>
      </div>

      <GuidelinesSheet
        isOpen={isGuidelinesSheetOpen}
        onClose={() => setIsGuidelinesSheetOpen(false)}
        guidelines={guidelines}
        topicTitle={topic.title}
        subjectCode={topic.subject?.code || 'PHARM'}
        onStartMcqs={() => handleLayerSwitch('mcqDrill')}
      />

      <FlagErrorDrawer isOpen={isFlagDrawerOpen} onClose={() => setIsFlagDrawerOpen(false)} topic={topic} />
    </div>
  )
}
