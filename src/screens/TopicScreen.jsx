import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Camera,
  ChevronLeft,
  Bookmark,
  Flag,
  CheckCircle2,
  Zap,
  BookOpen,
  Target,
  AlertTriangle,
} from 'lucide-react'
import { RapidView, DeepView, ReportVisualContext } from '../components/topic/TopicCapsule'
import { normaliseTopic, archetypeOf } from '../utils/topicContract'
import McqDrill from '../components/McqDrill'
import TopicPhotos from '../components/photos/TopicPhotos'
import FlagErrorDrawer from '../components/FlagErrorDrawer'
import GuidelinesSheet from '../components/GuidelinesSheet'
import ErrorBoundary from '../components/ErrorBoundary'
import { apiService } from '../api/client'
import { resolveTopicGuidelines } from '../utils/guidelinesResolver'
import { resolveFallbackTopic } from '../data/fallbackTopics'
import { cn } from '../utils/cn'
import Segmented from '../components/Segmented'
import { trackEvent } from '../utils/usageTracker'
import { useStudyTimer } from '../utils/useStudyTimer'

export default function TopicScreen({ topicSlug, onBack, onAttemptDone, initialLayer = 'wardCard' }) {
  // True only when the reader reached 10-min from the end of the 3-min view: it then starts at what is new
  const [deepFromRapid, setDeepFromRapid] = useState(false)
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
  const [mistakeTags, setMistakeTags] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFlagDrawerOpen, setIsFlagDrawerOpen] = useState(false)
  // Set when the report sheet is opened from under a photo or diagram, so it opens on that visual
  const [flagPreset, setFlagPreset] = useState(null)
  const reportVisual = useCallback((what) => {
    setFlagPreset({ section: 'visual', lineRef: what })
    setIsFlagDrawerOpen(true)
  }, [])
  const [isGuidelinesSheetOpen, setIsGuidelinesSheetOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('sheet') === 'guidelines'
    }
    return false
  })
  const [toastMessage, setToastMessage] = useState('')
  const viewEndRef = useRef(null)

  useEffect(() => {
    let mounted = true
    setIsLoading(true)

    apiService
      .getTopic(topicSlug)
      .then((data) => {
        if (mounted && data?.topic) {
          setTopic(normaliseTopic(data.topic))
          setIsPinned(Boolean(data.userState?.isBookmarked ?? data.userState?.isPinnedInNotebook))
          setMistakeTags(Array.isArray(data.userState?.mistakeConceptTags) ? data.userState.mistakeConceptTags : [])
        } else if (mounted) {
          const fallback = resolveFallbackTopic(topicSlug)
          if (fallback) setTopic(normaliseTopic(fallback))
        }
      })
      .catch((err) => {
        console.warn('Network fetch error, using offline fallback topic:', err)
        if (mounted) {
          const fallback = resolveFallbackTopic(topicSlug)
          if (fallback) setTopic(normaliseTopic(fallback))
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [topicSlug])

  // Reading time per study mode, and whether the reader reached the end of the view
  useStudyTimer({ topicId: topic && !isLoading ? topic.id || topic._id || topic.slug || topicSlug : null, tab: activeLayer, endRef: viewEndRef })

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

  const handleLayerSwitch = (layer, fromRapid = false) => {
    setDeepFromRapid(fromRapid)
    if (layer !== activeLayer) {
      trackEvent('card_tab_switch', { topicId: topic.id || topic._id || topic.slug || topicSlug, metadata: { fromTab: activeLayer, cardTab: layer } })
    }
    setActiveLayer(layer)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const layers = [
    { id: 'wardCard', label: '3-min', icon: Zap },
    { id: 'checklist', label: '10-min', icon: BookOpen },
    { id: 'mcqDrill', label: 'Practice', icon: Target },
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
          <button type="button" onClick={onBack} aria-label="Back" className="btn btn-ghost -ml-3 pl-2 pr-3 shrink-0">
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Curriculum</span>
          </button>

          <div className="flex items-center gap-1 min-w-0">
            <span
              className="text-xs px-2.5 py-1 rounded-full bg-paper-3 truncate font-medium"
              style={{ color: archetypeOf(topic).hue }}
            >
              {topic.subject?.code || topic.subject?.name || 'Medical'} · {archetypeOf(topic).short}
            </span>
            <button
              type="button"
              onClick={() => {
                if (activeLayer === 'mcqDrill') handleLayerSwitch('wardCard')
                setTimeout(() => document.getElementById('my-photos')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
              }}
              aria-label="My photos for this topic"
              className="btn btn-ghost btn-icon rounded-full"
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
            </button>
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
              onClick={() => {
                setFlagPreset(null)
                setIsFlagDrawerOpen(true)
              }}
              aria-label="Report a mistake in this topic"
              className="btn btn-ghost btn-icon rounded-full -mr-3"
            >
              <Flag className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* The reading views carry the title in the sheet itself; only Practice needs it up here */}
        {activeLayer === 'mcqDrill' && <h1 className="text-xl max-w-none line-clamp-2">{topic.title}</h1>}

        <Segmented
          tabs
          size="lg"
          label="Study mode"
          value={activeLayer}
          onChange={(id) => handleLayerSwitch(id)}
          options={layers.map((layer) => ({ value: layer.id, label: layer.label, icon: layer.icon }))}
        />
      </header>

      <div className="flex flex-col gap-3 pt-4">
        <ErrorBoundary>
          <ReportVisualContext.Provider value={reportVisual}>
          {activeLayer === 'wardCard' && (
            <RapidView
              topic={topic}
              mistakeTags={mistakeTags}
              onDeeper={() => handleLayerSwitch('checklist', true)}
              onPractice={() => handleLayerSwitch('mcqDrill')}
            />
          )}
          {activeLayer === 'checklist' && (
            <DeepView topic={topic} mistakeTags={mistakeTags} fromRapid={deepFromRapid} onPractice={() => handleLayerSwitch('mcqDrill')} />
          )}
          </ReportVisualContext.Provider>
          {activeLayer === 'mcqDrill' && (
            <McqDrill topic={topic} topicSlug={topicSlug} onAttemptDone={onAttemptDone} />
          )}
        </ErrorBoundary>
        {/* End of the current view: seen = the reader got through it (time_spent.reachedEnd) */}
        <div ref={viewEndRef} aria-hidden="true" className="h-px" />
        {activeLayer !== 'mcqDrill' && (
          <ErrorBoundary>
            <TopicPhotos topicSlug={topic.slug || topicSlug} topicTitle={topic.title} />
          </ErrorBoundary>
        )}
      </div>

      {/* Floating doctor: opens the guidelines sheet. Fixed, so it never moves the page. */}
      {guidelines && (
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
      )}

      <GuidelinesSheet
        isOpen={isGuidelinesSheetOpen}
        onClose={() => setIsGuidelinesSheetOpen(false)}
        guidelines={guidelines}
        topicTitle={topic.title}
        onStartMcqs={() => handleLayerSwitch('mcqDrill')}
      />

      <FlagErrorDrawer isOpen={isFlagDrawerOpen} onClose={() => setIsFlagDrawerOpen(false)} topic={topic} preset={flagPreset} />
    </div>
  )
}
