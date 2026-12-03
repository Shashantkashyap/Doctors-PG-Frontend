import React, { useState, useEffect, useMemo } from 'react'
import {
  Layers,
  Search,
  Clock,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  CheckCircle2,
  Filter,
  Sparkles,
  X,
  Pill,
  Microscope,
  ShieldCheck,
} from 'lucide-react'
import { apiService } from '../api/client'
import { cn } from '../utils/cn'
import { CURRICULUM_METADATA, CURRICULUM_TOPICS } from '../data/curriculumData'

export default function SubjectsScreen({ onSelectTopic, onBack }) {
  // 'ALL' | 'pharmacology' | 'pathology' | 'psm'
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search)
    return searchParams.get('subject') || 'ALL'
  })
  const [selectedSubtopic, setSelectedSubtopic] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [liveStats, setLiveStats] = useState({
    total: 234,
    ready: 234,
    subjects: { PHARM: 78, PATH: 86, PSM: 70 },
  })

  // Load Live Progress Counts from Cloud Run backend
  useEffect(() => {
    apiService
      .getLiveProgress()
      .then((res) => {
        if (res?.ok && res.subjects) {
          const statsMap = {}
          res.subjects.forEach((s) => {
            statsMap[s.code] = s.ready
          })
          setLiveStats({
            total: res.overall?.ready || 234,
            ready: res.overall?.ready || 234,
            subjects: statsMap,
          })
        }
      })
      .catch((err) => console.warn('Live progress fetch error:', err))
  }, [])

  // Combine or fetch all topics
  const allCurriculumTopics = useMemo(() => {
    return [
      ...CURRICULUM_TOPICS.pharmacology,
      ...CURRICULUM_TOPICS.pathology,
      ...CURRICULUM_TOPICS.psm,
    ]
  }, [])

  // Current active subject pool
  const currentTopicsPool = useMemo(() => {
    if (selectedSubjectSlug === 'ALL') {
      return allCurriculumTopics
    }
    return CURRICULUM_TOPICS[selectedSubjectSlug] || []
  }, [selectedSubjectSlug, allCurriculumTopics])

  // Extract unique subtopics for the active subject
  const subtopics = useMemo(() => {
    if (selectedSubjectSlug === 'ALL') return []
    return ['ALL', ...new Set(currentTopicsPool.map((t) => t.subtopic).filter(Boolean))]
  }, [selectedSubjectSlug, currentTopicsPool])

  // Reset subtopic when subject changes
  const handleSubjectChange = (slug) => {
    setSelectedSubjectSlug(slug)
    setSelectedSubtopic('ALL')
  }

  // Filter topics by subtopic & search query
  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return currentTopicsPool.filter((t) => {
      const matchesSubtopic =
        selectedSubtopic === 'ALL' || t.subtopic === selectedSubtopic
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.subtopic && t.subtopic.toLowerCase().includes(q)) ||
        (t.acronyms && t.acronyms.some((a) => a.toLowerCase().includes(q))) ||
        (t.highYieldTag && t.highYieldTag.toLowerCase().includes(q)) ||
        (t.subjectName && t.subjectName.toLowerCase().includes(q)) ||
        (t.subjectCode && t.subjectCode.toLowerCase().includes(q))
      return matchesSubtopic && matchesQuery
    })
  }, [currentTopicsPool, selectedSubtopic, searchQuery])

  // Dynamic search placeholder based on current view
  const searchPlaceholder = useMemo(() => {
    if (selectedSubjectSlug === 'ALL') {
      return 'Search 234 topics (Pharma, Path, PSM)...'
    }
    const meta = CURRICULUM_METADATA[selectedSubjectSlug]
    return meta?.searchPlaceholder || `Search ${meta?.shortName || ''} topics...`
  }, [selectedSubjectSlug])

  const currentMeta = selectedSubjectSlug !== 'ALL' ? CURRICULUM_METADATA[selectedSubjectSlug] : null

  const subjectOptions = [
    { slug: 'ALL', label: 'All', count: 234, icon: Layers },
    { slug: 'pharmacology', label: 'Pharma', count: 78, icon: Pill },
    { slug: 'pathology', label: 'Path', count: 86, icon: Microscope },
    { slug: 'psm', label: 'PSM', count: 70, icon: ShieldCheck },
  ]

  return (
    <div className="w-full min-w-0">
      {/* Sticky glass bar */}
      <header
        className="sticky top-0 z-sticky -mx-[var(--gutter)] px-[var(--gutter)] flex items-center gap-2 glass-chrome border-x-0 border-t-0 rounded-none"
        style={{ marginTop: 'calc(-1 * var(--sat))', paddingTop: 'var(--sat)', height: 'calc(var(--topbar-h) + var(--sat))' }}
      >
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Back to home" className="btn btn-ghost btn-icon rounded-full -ml-3">
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-lg leading-tight">Curriculum</h1>
          <p className="text-xs text-muted truncate">3 live subjects, 234 verified topics</p>
        </div>
        <span className="text-xs text-success inline-flex items-center gap-1 shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          234 audited
        </span>
      </header>

      <div className="flex flex-col gap-5 pt-4">
        {/* Search */}
        <div className="relative">
          <label htmlFor="subjects-search" className="visually-hidden">
            Search topics
          </label>
          <Search className="w-5 h-5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="subjects-search"
            name="q"
            type="search"
            inputMode="search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="field pl-11 pr-11 rounded-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="btn btn-ghost btn-icon rounded-full absolute right-0 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Subject switcher: four equal segments, fixed height */}
        <div role="group" aria-label="Subject" className="grid grid-cols-4 gap-1 p-1 rounded-card bg-paper border border-glass-edge">
          {subjectOptions.map((opt) => {
            const Icon = opt.icon
            const isActive = selectedSubjectSlug === opt.slug
            return (
              <button
                key={opt.slug}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSubjectChange(opt.slug)}
                className={cn(
                  'h-[68px] rounded-[16px] flex flex-col items-center justify-center gap-1 min-w-0 cursor-pointer',
                  'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                  isActive ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                )}
              >
                <Icon className={cn('w-5 h-5', isActive && 'text-accent')} aria-hidden="true" />
                <span className="text-sm leading-none">{opt.label}</span>
                <span className="text-2xs tabular leading-none opacity-80">{opt.count}</span>
              </button>
            )
          })}
        </div>

        {/* Reference books for the current view */}
        <section className="glass p-4 flex items-start justify-between gap-3">
          <div className="min-w-0 flex flex-col gap-1">
            <h2 className="text-base">{selectedSubjectSlug === 'ALL' ? 'All 3 live subjects' : currentMeta.name}</h2>
            <p className="text-sm text-ink-2 flex items-start gap-1.5">
              <BookOpen className="w-4 h-4 text-muted mt-0.5" aria-hidden="true" />
              <span>
                {selectedSubjectSlug === 'ALL'
                  ? 'KD Tripathi 9e, Robbins 11e, Park 27e'
                  : `Grounded in ${currentMeta.standardBook}`}
              </span>
            </p>
          </div>
          <span className="text-xs text-ink-2 px-2.5 py-1 rounded-full bg-paper-3 shrink-0 tabular">
            {selectedSubjectSlug === 'ALL' ? 'NEET PG 2025' : `${currentMeta.topicsCount} topics`}
          </span>
        </section>

        {/* Units */}
        {subtopics.length > 2 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-ink-2">Filter by system or unit</p>
            <div className="-mx-[var(--gutter)] overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-2 px-[var(--gutter)] w-max">
                {subtopics.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    aria-pressed={selectedSubtopic === sub}
                    onClick={() => setSelectedSubtopic(sub)}
                    className="chip"
                  >
                    {sub === 'ALL' ? 'All units' : sub}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Topics */}
        <section className="flex flex-col gap-3" aria-labelledby="subjects-topics-title">
          <div className="flex items-center justify-between gap-3 min-h-[44px]">
            <h2 id="subjects-topics-title" className="text-sm font-body font-normal tracking-normal text-ink-2">
              <span className="text-ink tabular">{filteredTopics.length}</span> of{' '}
              <span className="tabular">{currentTopicsPool.length}</span> topics
            </h2>
            {(selectedSubtopic !== 'ALL' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSubtopic('ALL')
                  setSearchQuery('')
                }}
                className="btn btn-ghost -mr-3 text-accent"
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredTopics.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {filteredTopics.map((topic) => (
                <li key={topic.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTopic(topic.slug)}
                    className="glass press w-full min-h-[92px] p-4 text-left flex items-center gap-3 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      <p className="flex items-center gap-2 text-xs min-w-0 overflow-hidden">
                        <span className="text-muted shrink-0">{topic.subjectCode || 'PHARM'}</span>
                        <span className="text-accent truncate min-w-0">{topic.subtopic || 'General'}</span>
                        {topic.highYieldTag && (
                          <span className="text-warn inline-flex items-center gap-1 min-w-0 overflow-hidden">
                            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{topic.highYieldTag}</span>
                          </span>
                        )}
                      </p>
                      <h3 className="text-base">{topic.title}</h3>
                      <p className="flex items-center gap-2 text-xs text-muted min-w-0 overflow-hidden">
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />3 min
                        </span>
                        {topic.pyqTag && <span className="shrink-0">{topic.pyqTag}</span>}
                        {topic.acronyms && topic.acronyms.length > 0 && (
                          <span className="truncate min-w-0">{topic.acronyms.join(', ')}</span>
                        )}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="glass p-5 flex flex-col items-start gap-3">
              <p className="font-display text-base text-ink">No topics match</p>
              <p className="text-sm text-ink-2">Nothing in this subject matches “{searchQuery || selectedSubtopic}”. Clear the filters to see every topic.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSubtopic('ALL')
                  setSearchQuery('')
                }}
                className="btn btn-quiet"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
