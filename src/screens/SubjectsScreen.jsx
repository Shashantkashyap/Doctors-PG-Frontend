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
} from 'lucide-react'
import { apiService } from '../api/client'
import { cn } from '../utils/cn'
import Medical3DIcon from '../components/Medical3DIcon'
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

  return (
    <div className="space-y-4 pb-28 font-sans w-full min-w-0">
      {/* 1. Sticky Frosted Glass Top Bar */}
      <div className="sticky top-0 z-30 -mx-4 px-4 py-3 bg-white/75 backdrop-blur-xl border-b border-white/60 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              onClick={onBack}
              className="w-9 h-9 rounded-full bg-white/80 hover:bg-white backdrop-blur-md border border-white/90 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-slate-600 hover:text-slate-950 transition-all active:scale-95 shrink-0 cursor-pointer"
              title="Back to Dashboard"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
            </button>
          )}
          <div>
            <h1 className="text-[17px] font-extrabold text-slate-900 tracking-tight leading-none">
              Curriculum Subjects
            </h1>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">
              3 Live Subjects · 234 Verified Topics
            </p>
          </div>
        </div>

        <span className="text-[10.5px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-xs flex items-center gap-1 shrink-0">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>234 Audited</span>
        </span>
      </div>

      {/* 2. Universal Search Bar (Smart High-Yield Autocomplete) */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-10 pr-9 py-2.5 bg-white/80 hover:bg-white/95 focus:bg-white text-slate-900 placeholder-slate-400 text-xs sm:text-[13px] font-medium rounded-full border border-white/90 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)]"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="w-6 h-6 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 text-xs transition-colors cursor-pointer"
            title="Clear search"
          >
            <X className="w-3 h-3 stroke-[2.5]" />
          </button>
        )}
      </div>

      {/* 3. Compact 4-Pill Subject Switcher (All 3 Subjects Visible in One Tap) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11.5px] font-bold text-slate-700 tracking-tight">
            Curriculum Filters
          </span>
          <span className="text-[10.5px] font-semibold text-slate-400">
            {selectedSubjectSlug === 'ALL'
              ? 'All 3 Subjects Active'
              : `${CURRICULUM_METADATA[selectedSubjectSlug]?.name} Active`}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-[20px] bg-slate-200/40 backdrop-blur-md border border-white/60 shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)]">
          {/* Option: ALL 3 Subjects */}
          <button
            type="button"
            onClick={() => handleSubjectChange('ALL')}
            className={cn(
              'py-2 px-1.5 rounded-[16px] text-center transition-all duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95',
              selectedSubjectSlug === 'ALL'
                ? 'bg-white shadow-[0_4px_12px_-2px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] border border-white text-slate-900 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-medium'
            )}
          >
            <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100/60 shadow-2xs">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="leading-none">
              <span className="text-[11px] block font-bold leading-tight">All</span>
              <span className="text-[9.5px] text-slate-400 font-medium">234</span>
            </div>
          </button>

          {/* Option: Pharmacology */}
          <button
            type="button"
            onClick={() => handleSubjectChange('pharmacology')}
            className={cn(
              'py-2 px-1.5 rounded-[16px] text-center transition-all duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95',
              selectedSubjectSlug === 'pharmacology'
                ? 'bg-white shadow-[0_4px_12px_-2px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] border border-sky-400/40 ring-1 ring-sky-400/20 text-slate-900 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-medium'
            )}
          >
            <div className="w-7 h-7 drop-shadow-xs">
              <Medical3DIcon type="pharmacology" className="w-7 h-7" />
            </div>
            <div className="leading-none">
              <span className="text-[11px] block font-bold leading-tight">Pharma</span>
              <span className="text-[9.5px] text-sky-600 font-bold">78</span>
            </div>
          </button>

          {/* Option: Pathology */}
          <button
            type="button"
            onClick={() => handleSubjectChange('pathology')}
            className={cn(
              'py-2 px-1.5 rounded-[16px] text-center transition-all duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95',
              selectedSubjectSlug === 'pathology'
                ? 'bg-white shadow-[0_4px_12px_-2px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] border border-purple-400/40 ring-1 ring-purple-400/20 text-slate-900 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-medium'
            )}
          >
            <div className="w-7 h-7 drop-shadow-xs">
              <Medical3DIcon type="pathology" className="w-7 h-7" />
            </div>
            <div className="leading-none">
              <span className="text-[11px] block font-bold leading-tight">Path</span>
              <span className="text-[9.5px] text-purple-600 font-bold">86</span>
            </div>
          </button>

          {/* Option: Community Medicine / PSM */}
          <button
            type="button"
            onClick={() => handleSubjectChange('psm')}
            className={cn(
              'py-2 px-1.5 rounded-[16px] text-center transition-all duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95',
              selectedSubjectSlug === 'psm'
                ? 'bg-white shadow-[0_4px_12px_-2px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] border border-emerald-400/40 ring-1 ring-emerald-400/20 text-slate-900 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-medium'
            )}
          >
            <div className="w-7 h-7 drop-shadow-xs">
              <Medical3DIcon type="psm" className="w-7 h-7" />
            </div>
            <div className="leading-none">
              <span className="text-[11px] block font-bold leading-tight">PSM</span>
              <span className="text-[9.5px] text-emerald-600 font-bold">70</span>
            </div>
          </button>
        </div>
      </div>

      {/* 4. Active Subject Standard Textbook & Curriculum Details */}
      {selectedSubjectSlug === 'ALL' ? (
        <div className="p-3.5 rounded-[22px] backdrop-blur-xl bg-white/80 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-extrabold text-slate-900">
                All 3 Live Subjects
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                234 Verified Topics
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 truncate">
              <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>KD Tripathi 9e · Robbins 11e · Park 27e</span>
            </p>
          </div>

          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-950 text-white shadow-xs shrink-0">
            NEET PG 2025
          </span>
        </div>
      ) : (
        <div className="p-3.5 rounded-[22px] backdrop-blur-xl bg-white/80 border border-white/90 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)]">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={cn(
                  'text-[9.5px] font-bold px-2 py-0.5 rounded-full border tracking-wide uppercase',
                  currentMeta.tagClass
                )}
              >
                {currentMeta.code}
              </span>
              <h2 className="text-[14px] font-extrabold text-slate-900 leading-tight">
                {currentMeta.name}
              </h2>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-950 text-white ml-auto shadow-xs">
                {currentMeta.topicsCount} Topics
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 truncate pt-0.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Grounded in: {currentMeta.standardBook}</span>
            </p>
          </div>
        </div>
      )}

      {/* 5. Subtopic / Unit Filter Pills (when a specific subject is selected) */}
      {subtopics.length > 2 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 px-0.5">
            <Filter className="w-3 h-3 text-slate-400" />
            <span>Filter by System / Unit:</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {subtopics.map((sub) => {
              const isActive = selectedSubtopic === sub
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubtopic(sub)}
                  className={cn(
                    'px-3.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-95 cursor-pointer shrink-0',
                    isActive
                      ? 'bg-slate-950 text-white shadow-xs border border-slate-800'
                      : 'backdrop-blur-md bg-white/75 hover:bg-white text-slate-600 border border-white/80 shadow-xs'
                  )}
                >
                  {sub === 'ALL' ? 'All Units' : sub}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 6. Filtered Topics List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-0.5 text-[11px] font-medium text-slate-500">
          <span>
            Showing {filteredTopics.length} of {currentTopicsPool.length} topics
            {selectedSubjectSlug === 'ALL' ? ' (Pharma, Path & PSM)' : ''}
          </span>
          {(selectedSubtopic !== 'ALL' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedSubtopic('ALL')
                setSearchQuery('')
              }}
              className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer text-[11px]"
            >
              Reset filters
            </button>
          )}
        </div>

        {filteredTopics.length > 0 ? (
          <div className="space-y-2.5">
            {filteredTopics.map((topic) => {
              // Subject tag styling
              const isPharma = topic.subjectCode === 'PHARM'
              const isPath = topic.subjectCode === 'PATH'
              const isPsm = topic.subjectCode === 'PSM'

              const subjectBadgeClass = isPharma
                ? 'bg-sky-50 text-sky-700 border-sky-200/80'
                : isPath
                ? 'bg-purple-50 text-purple-700 border-purple-200/80'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200/80'

              return (
                <button
                  key={topic.id}
                  onClick={() => onSelectTopic(topic.slug)}
                  className="w-full p-4 rounded-[22px] backdrop-blur-xl bg-white/75 hover:bg-white/95 border border-white/85 hover:border-white shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.95)] text-left flex items-center justify-between gap-3 group transition-all duration-150 active:scale-[0.99] cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    {/* Meta row: Subject Pill + Subtopic Tag + PYQ Tag + 3-Min Capsule */}
                    <div className="flex items-center gap-1.5 mb-1.5 text-[10.5px] flex-wrap">
                      {/* Subject Identifier Pill */}
                      <span
                        className={cn(
                          'font-bold px-2 py-0.5 rounded-md border tracking-wide uppercase text-[9.5px]',
                          subjectBadgeClass
                        )}
                      >
                        {topic.subjectCode || 'PHARM'}
                      </span>

                      {/* Subtopic */}
                      <span className="font-semibold text-slate-700 bg-slate-100/90 px-2 py-0.5 rounded-md border border-slate-200/60 truncate">
                        {topic.subtopic || 'General'}
                      </span>

                      {/* High Yield Tag */}
                      {topic.highYieldTag && (
                        <span className="font-bold text-amber-700 bg-amber-50/90 px-2 py-0.5 rounded-md border border-amber-200/60 flex items-center gap-1 truncate">
                          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                          {topic.highYieldTag}
                        </span>
                      )}

                      {/* PYQ Tag */}
                      {topic.pyqTag && (
                        <span className="font-medium text-slate-500 bg-slate-100/80 px-1.5 py-0.5 rounded text-[9.5px]">
                          {topic.pyqTag}
                        </span>
                      )}

                      {/* Duration */}
                      <span className="text-slate-400 flex items-center gap-0.5 font-normal ml-auto shrink-0">
                        <Clock className="w-2.5 h-2.5 text-slate-400" />
                        3-Min
                      </span>
                    </div>

                    {/* Topic Title */}
                    <h4 className="text-[14px] sm:text-[14.5px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {topic.title}
                    </h4>

                    {/* Acronyms / High-Yield Anchors */}
                    {topic.acronyms && topic.acronyms.length > 0 && (
                      <p className="text-[11px] font-mono text-slate-500 truncate mt-1">
                        {topic.acronyms.join('  ·  ')}
                      </p>
                    )}
                  </div>

                  <div className="w-8 h-8 rounded-full bg-white/90 group-hover:bg-blue-600 text-slate-500 group-hover:text-white border border-white/90 shadow-xs flex items-center justify-center transition-colors shrink-0">
                    <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="py-12 text-center p-6 backdrop-blur-xl bg-white/70 rounded-[24px] border border-white/80 space-y-1.5">
            <p className="text-xs font-bold text-slate-900">No matching topics found</p>
            <p className="text-[11px] text-slate-400">
              Try adjusting your search query or subject filter.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
