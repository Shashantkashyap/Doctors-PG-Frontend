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
import AnimatedDoctorGuide from '../components/AnimatedDoctorGuide'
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
      <div className="py-28 text-center space-y-3">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-sky-500 rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Loading clinical capsule...</p>
      </div>
    )
  }

  if (!topic) {
    return (
      <div className="py-16 text-center space-y-4 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/80 p-6 shadow-sm">
        <p className="text-sm font-semibold text-slate-700">Topic capsule not found.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
        >
          &larr; Return to Curriculum
        </button>
      </div>
    )
  }

  const handleLayerSwitch = (layer) => {
    setActiveLayer(layer)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  // Subject theme styling
  const subjectCode = topic.subject?.code || 'PHARM'
  const subjectAccentClass =
    subjectCode === 'PHARM'
      ? 'bg-sky-50 text-sky-700 border-sky-200/80 shadow-[0_1px_3px_rgba(2,132,199,0.06)]'
      : subjectCode === 'PATH'
      ? 'bg-purple-50 text-purple-700 border-purple-200/80 shadow-[0_1px_3px_rgba(147,51,234,0.06)]'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-[0_1px_3px_rgba(5,150,105,0.06)]'

  // Tier 3 Guidelines & Controversy Alert data
  const guidelines = resolveTopicGuidelines(topic, topicSlug)

  return (
    <div className="space-y-3.5 animate-fade-in relative pb-20">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/90 backdrop-blur-md text-white border border-slate-700/60 text-xs font-semibold shadow-xl flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-white/70 -mx-4 px-4 pt-2 pb-2.5 space-y-2.5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.03)] transition-all">
        {/* Top Action Row: Back Button & Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 py-1 px-2.5 -ml-1 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white/70 hover:bg-white border border-white/80 shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-all active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.2] text-slate-700" />
            <span>Curriculum</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border',
                subjectAccentClass
              )}
            >
              {topic.subject?.name || 'Medical'}
            </span>

            <button
              onClick={handleTogglePin}
              title={isPinned ? 'Remove from Notebook' : 'Save to Notebook'}
              className={cn(
                'w-8 h-8 rounded-full border flex items-center justify-center transition-all active:scale-95 shadow-[0_2px_8px_rgba(0,0,0,0.03)] cursor-pointer',
                isPinned
                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                  : 'bg-white/80 text-slate-500 border-white/80 hover:text-slate-900 hover:bg-white'
              )}
            >
              <Bookmark className={cn('w-3.5 h-3.5', isPinned && 'fill-amber-500 text-amber-500')} />
            </button>

            <button
              onClick={() => setIsFlagDrawerOpen(true)}
              title="Flag Discrepancy"
              className="w-8 h-8 rounded-full bg-white/80 border border-white/80 shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white transition-all active:scale-95 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5 stroke-[1.8]" />
            </button>
          </div>
        </div>

        {/* Topic Title */}
        <div className="px-0.5">
          <h1 className="text-base sm:text-lg font-extrabold font-sans text-slate-900 tracking-tight leading-snug line-clamp-1">
            {topic.title}
          </h1>
        </div>

        {/* 3-Mode Segmented Floating Toggle */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100/70 backdrop-blur-md rounded-2xl border border-white/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]">
          <button
            onClick={() => handleLayerSwitch('wardCard')}
            className={cn(
              'py-2 px-1 rounded-xl text-xs font-bold transition-all duration-150 text-center touch-manipulation cursor-pointer flex items-center justify-center gap-1.5',
              activeLayer === 'wardCard'
                ? 'bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] border border-white'
                : 'text-slate-500 hover:text-slate-800'
            )}
          >
            <Zap className={cn('w-3.5 h-3.5', activeLayer === 'wardCard' ? 'text-amber-500 fill-amber-500/20' : 'text-slate-400')} />
            <span>3-Min Rapid</span>
          </button>

          <button
            onClick={() => handleLayerSwitch('checklist')}
            className={cn(
              'py-2 px-1 rounded-xl text-xs font-bold transition-all duration-150 text-center touch-manipulation cursor-pointer flex items-center justify-center gap-1.5',
              activeLayer === 'checklist'
                ? 'bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] border border-white'
                : 'text-slate-500 hover:text-slate-800'
            )}
          >
            <BookOpen className={cn('w-3.5 h-3.5', activeLayer === 'checklist' ? 'text-sky-600' : 'text-slate-400')} />
            <span>10-Min Deep</span>
          </button>

          <button
            onClick={() => handleLayerSwitch('mcqDrill')}
            className={cn(
              'py-2 px-1 rounded-xl text-xs font-bold transition-all duration-150 text-center touch-manipulation cursor-pointer flex items-center justify-center gap-1.5',
              activeLayer === 'mcqDrill'
                ? 'bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] border border-white'
                : 'text-slate-500 hover:text-slate-800'
            )}
          >
            <Target className={cn('w-3.5 h-3.5', activeLayer === 'mcqDrill' ? 'text-emerald-600' : 'text-slate-400')} />
            <span>10 MCQs</span>
          </button>
        </div>
      </header>

      {/* 2024-2025 Clinical Guidelines Spotlight Banner featuring User's 3D Doctor Mascot */}
      <div
        onClick={() => setIsGuidelinesSheetOpen(true)}
        className="group relative overflow-hidden rounded-[24px] backdrop-blur-xl bg-gradient-to-br from-white/95 via-sky-50/50 to-indigo-50/60 border border-white/90 shadow-[0_4px_20px_-4px_rgba(59,130,246,0.12),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 transition-all duration-300 hover:shadow-[0_8px_30px_-6px_rgba(59,130,246,0.2)] hover:border-sky-300/80 cursor-pointer"
      >
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-sky-400/10 via-indigo-400/10 to-transparent rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex items-center gap-3.5">
          {/* 3D Doctor Mascot */}
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-100/90 to-blue-50/70 border border-white flex items-center justify-center shadow-[0_4px_12px_rgba(2,132,199,0.12)] group-hover:scale-105 transition-transform duration-300">
              <img
                src="/modern_3d_doctor_chatbot.svg"
                alt="3D Clinical AI Doctor"
                className="w-12 h-12 object-contain drop-shadow-md"
              />
            </div>
            {guidelines?.examControversyAlert && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex items-center justify-center rounded-full h-4 w-4 bg-amber-500 text-[9px] font-bold text-white shadow-xs">
                  ⚡
                </span>
              </span>
            )}
          </div>

          {/* Banner Text */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-800 border border-sky-300/60">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                2024-2025 Guidelines
              </span>
              {guidelines?.examControversyAlert && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300/70">
                  Controversy Resolved
                </span>
              )}
            </div>

            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight leading-snug mt-1 group-hover:text-blue-600 transition-colors">
              {guidelines?.program || 'Active National Health Protocol'}
            </h3>

            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
              Official NBE exam answer key protocol & WHO updates
            </p>
          </div>

          {/* View Action Pill */}
          <div className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 group-hover:bg-blue-600 text-white text-[11px] font-bold shadow-sm transition-colors">
            <span>View</span>
            <span className="text-xs">&rarr;</span>
          </div>
        </div>
      </div>

      {/* Active Layer View */}
      <div className="pt-0.5">
        <ErrorBoundary>
          {activeLayer === 'wardCard' && <WardCard topic={topic} />}
          {activeLayer === 'checklist' && <Checklist checklist={topic.completeChecklist} />}
          {activeLayer === 'mcqDrill' && (
            <McqDrill
              topic={topic}
              topicSlug={topicSlug}
              onAttemptDone={onAttemptDone}
            />
          )}
        </ErrorBoundary>
      </div>

      {/* Floating Clinical Doctor Guide (Fixed to Bottom-Right) */}
      <div className="fixed bottom-6 left-0 right-0 z-40 pointer-events-none select-none">
        <div className="w-full max-w-[430px] mx-auto px-4 relative flex justify-end">
          <button
            type="button"
            onClick={() => setIsGuidelinesSheetOpen(true)}
            className="pointer-events-auto relative flex items-center justify-center w-14 h-16 rounded-[22px] bg-white/90 hover:bg-white backdrop-blur-2xl border border-white/90 shadow-[0_12px_36px_rgba(15,23,42,0.18),0_2px_8px_rgba(0,0,0,0.06),inset_0_1px_1px_rgba(255,255,255,1)] hover:scale-105 transition-all duration-200 cursor-pointer active:scale-95 group"
            title="Clinical Guidelines & Controversy Sheet"
            aria-label="Open Clinical Guidelines"
          >
            {/* Live amber controversy indicator dot at top-right */}
            {guidelines?.examControversyAlert && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 z-10 pointer-events-none">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex items-center justify-center rounded-full h-5 w-5 bg-gradient-to-tr from-amber-500 to-amber-400 text-[10px] font-black text-white shadow-md border-2 border-white">
                  ⚡
                </span>
              </span>
            )}

            {/* Mascot Container */}
            <div className="w-12 h-14 pointer-events-none flex items-center justify-center">
              <img
                src="/modern_3d_doctor_chatbot.svg"
                alt="Doctor Assistant"
                className="w-11 h-13 object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300"
              />
            </div>
          </button>
        </div>
      </div>

      {/* Guidelines Bottom Sheet */}
      <GuidelinesSheet
        isOpen={isGuidelinesSheetOpen}
        onClose={() => setIsGuidelinesSheetOpen(false)}
        guidelines={guidelines}
        topicTitle={topic.title}
        subjectCode={topic.subject?.code || 'PHARM'}
        onStartMcqs={() => handleLayerSwitch('mcqDrill')}
      />

      {/* Flag Drawer */}
      <FlagErrorDrawer
        isOpen={isFlagDrawerOpen}
        onClose={() => setIsFlagDrawerOpen(false)}
        topic={topic}
      />
    </div>
  )
}
