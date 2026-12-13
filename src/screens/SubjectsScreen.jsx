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
  Bug,
} from 'lucide-react'
import { apiService } from '../api/client'
import { cn } from '../utils/cn'
import Segmented from '../components/Segmented'

const SUBJECTS = [
  { slug: 'pharmacology', code: 'PHARM', name: 'Pharmacology', short: 'Pharma', icon: Pill },
  { slug: 'pathology', code: 'PATH', name: 'Pathology', short: 'Path', icon: Microscope },
  { slug: 'psm', code: 'PSM', name: 'PSM', short: 'PSM', icon: ShieldCheck },
  { slug: 'microbiology', code: 'MICRO', name: 'Microbiology', short: 'Micro', icon: Bug },
]

const CACHE_KEY = 'cliniq_topic_lists_v1'
function readCachedTopics() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}
  } catch {
    return {}
  }
}
function writeCachedTopics(v) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(v))
  } catch {
    // storage full: the list still shows this session
  }
}

export default function SubjectsScreen({ onSelectTopic, onBack }) {
  // 'ALL' | 'pharmacology' | 'pathology' | 'psm'
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search)
    return searchParams.get('subject') || 'ALL'
  })
  const [selectedSubtopic, setSelectedSubtopic] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [topicsBySubject, setTopicsBySubject] = useState(() => readCachedTopics())
  const [loadError, setLoadError] = useState(false)

  // Every subject's real topic list, from the server. Cached on the phone so the list shows at
  // first paint and offline; refreshed on each visit.
  useEffect(() => {
    let alive = true
    setIsLoading(!Object.keys(topicsBySubject).length)
    Promise.allSettled(SUBJECTS.map((s) => apiService.getSubjectTopics(s.slug)))
      .then((results) => {
        if (!alive) return
        const next = {}
        let failed = false
        results.forEach((r, i) => {
          const subj = SUBJECTS[i]
          if (r.status === 'fulfilled' && Array.isArray(r.value?.topics)) {
            next[subj.slug] = r.value.topics
              .filter((t) => t.isContentReady !== false)
              .map((t) => ({ ...t, subjectSlug: subj.slug, subjectCode: subj.code, subjectName: subj.name }))
          } else {
            failed = true
          }
        })
        setTopicsBySubject((prev) => {
          const merged = { ...prev, ...next }
          writeCachedTopics(merged)
          return merged
        })
        setLoadError(failed)
      })
      .finally(() => alive && setIsLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const allTopics = useMemo(() => SUBJECTS.flatMap((s) => topicsBySubject[s.slug] || []), [topicsBySubject])
  const totalTopics = allTopics.length

  // Current active subject pool
  const currentTopicsPool = useMemo(
    () => (selectedSubjectSlug === 'ALL' ? allTopics : topicsBySubject[selectedSubjectSlug] || []),
    [selectedSubjectSlug, allTopics, topicsBySubject]
  )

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
      const matchesSubtopic = selectedSubtopic === 'ALL' || t.subtopic === selectedSubtopic
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.subtopic && t.subtopic.toLowerCase().includes(q)) ||
        (t.acronyms && t.acronyms.some((a) => String(a).toLowerCase().includes(q))) ||
        (t.subjectName && t.subjectName.toLowerCase().includes(q)) ||
        (t.subjectCode && t.subjectCode.toLowerCase().includes(q))
      return matchesSubtopic && matchesQuery
    })
  }, [currentTopicsPool, selectedSubtopic, searchQuery])

  const currentSubject = SUBJECTS.find((s) => s.slug === selectedSubjectSlug)
  const searchPlaceholder =
    selectedSubjectSlug === 'ALL' ? `Search ${totalTopics || ''} topics`.replace('  ', ' ') : `Search ${currentSubject?.short} topics`

  const subjectOptions = [
    { slug: 'ALL', label: 'All', count: totalTopics, icon: Layers },
    ...SUBJECTS.map((s) => ({ slug: s.slug, label: s.short, count: (topicsBySubject[s.slug] || []).length, icon: s.icon })),
  ]
  const liveSubjects = SUBJECTS.filter((s) => (topicsBySubject[s.slug] || []).length > 0).length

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
          <p className="text-xs text-muted truncate">{liveSubjects} subjects, <span className="tabular">{totalTopics}</span> topics</p>
        </div>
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

        {/* Subject switcher: four equal segments with a sliding thumb */}
        <Segmented
          label="Subject"
          value={selectedSubjectSlug}
          onChange={handleSubjectChange}
          itemClassName="h-[64px]"
          options={subjectOptions.map((opt) => ({ value: opt.slug, label: opt.label, icon: opt.icon, sub: opt.count }))}
        />

        {loadError && (
          <p className="text-sm text-ink-2 glass px-4 py-3" role="status">
            Some subjects could not be refreshed. Showing the list saved on this phone; pull to retry later.
          </p>
        )}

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

          {isLoading && !currentTopicsPool.length ? (
            <div className="flex flex-col gap-2" aria-busy="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-[72px] w-full" />
              ))}
            </div>
          ) : filteredTopics.length > 0 ? (
            <ul className="rows border-t border-rule">
              {filteredTopics.map((topic) => (
                <li key={topic.id}>
                  <button type="button" onClick={() => onSelectTopic(topic.slug)} className="row">
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      <p className="flex items-center gap-2 text-xs min-w-0 overflow-hidden">
                        <span className="text-muted shrink-0">{topic.subjectCode}</span>
                        <span className="text-accent truncate min-w-0">{topic.subtopic || 'General'}</span>
                      </p>
                      <h3 className="row-title text-base">{topic.title}</h3>
                      <p className="flex items-center gap-2 text-xs text-muted min-w-0 overflow-hidden">
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />3 min
                        </span>
                        {topic.acronyms && topic.acronyms.length > 0 && (
                          <span className="truncate min-w-0">{topic.acronyms.join(', ')}</span>
                        )}
                      </p>
                    </div>
                    <ChevronRight className="row-go w-5 h-5 text-muted shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-6 border-t border-rule flex flex-col items-start gap-3">
              <p className="font-display font-bold text-base text-ink">No topics match</p>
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
