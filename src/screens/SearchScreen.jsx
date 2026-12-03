import React, { useState, useEffect, useRef } from 'react'
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Clock,
} from 'lucide-react'
import { apiService } from '../api/client'
import { cn } from '../utils/cn'

const DEFAULT_TRENDING_TOPICS = [
  {
    id: 'topic_pk_1',
    title: 'Pharmacokinetics: Absorption, Distribution (Vd, Protein Binding)',
    slug: 'pharmacokinetics-absorption-distribution',
    subtopic: 'General Pharma',
    subject: { code: 'PHARM' },
    acronyms: ['Vd', 'pKa', 't1/2', 'AUC'],
  },
  {
    id: 'topic_pk_2',
    title: 'Biotransformation: CYP450 Inducers/Inhibitors, Phase I/II',
    slug: 'biotransformation-cyp450-inducers-inhibitors',
    subtopic: 'Metabolism',
    subject: { code: 'PHARM' },
    acronyms: ['CYP3A4', 'CYP2D6', 'UGT'],
  },
  {
    id: 'topic_pk_3',
    title: 'Elimination kinetics: Zero vs First order, Clearance & t1/2',
    slug: 'elimination-kinetics-zero-vs-first-order',
    subtopic: 'Kinetics',
    subject: { code: 'PHARM' },
    acronyms: ['CL', 'Ke', 'Css'],
  },
  {
    id: 'topic_pk_4',
    title: 'Loading/Maintenance dose, Bioavailability & Therapeutic Index',
    slug: 'loading-maintenance-dose-bioavailability',
    subtopic: 'Dosage',
    subject: { code: 'PHARM' },
    acronyms: ['LD', 'MD', 'TI', 'AUC'],
  },
  {
    id: 'topic_pk_5',
    title: 'Pharmacodynamics: Receptors, Dose-response & Agonists',
    slug: 'pharmacodynamics-receptors-dose-response',
    subtopic: 'Receptors',
    subject: { code: 'PHARM' },
    acronyms: ['EC50', 'Kd', 'ED50'],
  },
  {
    id: 'topic_pk_6',
    title: 'Drug Interactions & Pharmacogenomics (TPMT, VKORC1)',
    slug: 'drug-interactions-pharmacogenomics',
    subtopic: 'Genomics',
    subject: { code: 'PHARM' },
    acronyms: ['TPMT', 'VKORC1', 'CYP2C9'],
  },
  {
    id: 'topic_pk_7',
    title: 'ADRs, Pharmacovigilance & Drug Toxicity Types (Type A-F)',
    slug: 'adrs-pharmacovigilance-toxicity',
    subtopic: 'Toxicology',
    subject: { code: 'PHARM' },
    acronyms: ['ADR', 'PvPI', 'Naranjo'],
  },
]

export default function SearchScreen({ onClose, onSelectTopic }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [trending, setTrending] = useState(DEFAULT_TRENDING_TOPICS)
  const [latencyMs, setLatencyMs] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const inputRef = useRef(null)
  const debounceTimerRef = useRef(null)

  useEffect(() => {
    let mounted = true
    apiService
      .getTrending()
      .then((data) => {
        if (mounted && data?.topics && data.topics.length > 0) {
          setTrending(data.topics)
        }
      })
      .catch(() => {})

    // Auto focus the search input
    if (inputRef.current) {
      inputRef.current.focus()
    }

    return () => {
      mounted = false
    }
  }, [])

  const performSearch = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setResults([])
      setLatencyMs(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    const startTime = Date.now()
    try {
      const data = await apiService.search(searchTerm.trim())
      setResults(data.results || [])
      setLatencyMs(data.latencyMs || Date.now() - startTime)
    } catch (err) {
      console.error('Search error:', err)
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const val = e.target.value
    setQuery(val)

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    if (!val.trim()) {
      setResults([])
      setLatencyMs(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    debounceTimerRef.current = setTimeout(() => {
      performSearch(val)
    }, 120)
  }

  const handleSelectTopic = (topic) => {
    if (topic?.id) {
      apiService.recordSearchClick(topic.id, query).catch(() => {})
    }
    if (onSelectTopic) {
      onSelectTopic(topic.slug)
    }
  }

  const handleClear = () => {
    setQuery('')
    setResults([])
    setLatencyMs(null)
    if (inputRef.current) inputRef.current.focus()
  }

  const getSubjectBadgeStyle = (code) => {
    switch (code) {
      case 'PHARM':
        return 'text-blue-700 bg-blue-50/90 border-blue-200/60'
      case 'PATH':
        return 'text-purple-700 bg-purple-50/90 border-purple-200/60'
      case 'PSM':
        return 'text-emerald-700 bg-emerald-50/90 border-emerald-200/60'
      case 'ANAT':
        return 'text-cyan-700 bg-cyan-50/90 border-cyan-200/60'
      default:
        return 'text-slate-700 bg-slate-100/90 border-slate-200/60'
    }
  }

  return (
    <div className="space-y-4 pb-28 pt-1 font-sans w-full min-w-0">
      {/* Top Search Bar Row */}
      <div className="sticky top-0 z-30 -mx-4 px-4 py-3 bg-white/65 backdrop-blur-xl border-b border-white/60 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.04)] flex items-center gap-2.5">
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white/75 hover:bg-white backdrop-blur-md border border-white/90 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-slate-600 hover:text-slate-950 transition-all active:scale-95 shrink-0 cursor-pointer"
          title="Back"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Input Field */}
        <div className="relative flex-1 flex items-center">
          <div className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center">
            <Search className="w-4 h-4 stroke-[2.2]" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="Search topics, drugs, conditions..."
            className="w-full pl-9 pr-9 py-2.5 bg-white/80 hover:bg-white/95 focus:bg-white text-slate-900 placeholder-slate-400 text-[12.5px] sm:text-[13px] font-medium rounded-full border border-white/90 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)]"
            autoFocus
          />

          <div className="absolute right-3 flex items-center gap-1.5">
            {isLoading && (
              <div className="w-3.5 h-3.5 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
            )}

            {query && !isLoading && (
              <button
                onClick={handleClear}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {!query ? (
        /* Empty Query State: High-Yield Trending */
        <div className="space-y-4 pt-1">
          {trending.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 tracking-tight">
                  <div className="w-5 h-5 rounded-md bg-blue-500/10 text-blue-600 flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5 stroke-[2.2]" />
                  </div>
                  <span className="text-[13px] font-extrabold text-slate-900 tracking-tight">
                    High-Yield Trending Topics
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">
                  {trending.length} topics
                </span>
              </div>

              <div className="space-y-2">
                {trending.map((topic) => (
                  <button
                    key={topic.id}
                    onClick={() => onSelectTopic(topic.slug)}
                    className="w-full p-4 rounded-[22px] backdrop-blur-xl bg-white/70 hover:bg-white/90 border border-white/80 hover:border-white shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.9)] text-left flex items-center justify-between gap-3 group transition-all duration-150 active:scale-[0.99] cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1.5 text-[11px]">
                        <span
                          className={cn(
                            'font-bold px-2 py-0.5 rounded-md border text-[10px] tracking-wide',
                            getSubjectBadgeStyle(topic.subject?.code)
                          )}
                        >
                          {topic.subject?.code || 'TOPIC'}
                        </span>
                        {topic.subtopic && (
                          <span className="text-slate-500 font-medium truncate max-w-[150px]">
                            {topic.subtopic}
                          </span>
                        )}
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-400 flex items-center gap-1 font-normal text-[11px]">
                          <Clock className="w-3 h-3 text-slate-400" />
                          3-Min Capsule
                        </span>
                      </div>

                      <h4 className="text-[14px] sm:text-[14.5px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-1">
                        {topic.title}
                      </h4>
                    </div>

                    <div className="w-7 h-7 rounded-full bg-white/85 group-hover:bg-blue-600 text-slate-400 group-hover:text-white border border-white/90 shadow-xs flex items-center justify-center transition-colors shrink-0">
                      <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Search Tip */}
          <div className="p-4 rounded-[22px] backdrop-blur-xl bg-white/70 border border-white/80 shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.9)] space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center text-xs">
                ⚡
              </div>
              <h4 className="font-bold text-slate-900 text-xs">
                Instant Global Search
              </h4>
            </div>
            <p className="text-slate-500 leading-relaxed text-[11.5px] pl-8">
              Query across drug aliases (e.g. <span className="font-medium text-slate-700">Rifampicin</span>, <span className="font-medium text-slate-700">Dabigatran</span>), investigations (<span className="font-medium text-slate-700">CBNAAT</span>, <span className="font-medium text-slate-700">dTT</span>), or conditions (<span className="font-medium text-slate-700">Tuberculosis</span>, <span className="font-medium text-slate-700">Glaucoma</span>).
            </p>
          </div>
        </div>
      ) : (
        /* Query Results State */
        <div className="space-y-3 pt-1">
          {/* Status line */}
          <div className="flex items-center justify-between px-1 text-xs text-slate-500 font-medium">
            <span>
              Found <span className="font-bold text-slate-900">{results.length}</span> result{results.length !== 1 ? 's' : ''} for "{query}"
            </span>
            {latencyMs !== null && (
              <span className="font-mono text-[11px] text-slate-400 bg-white/60 px-2 py-0.5 rounded-full border border-white/80 shadow-xs">
                {latencyMs}ms
              </span>
            )}
          </div>

          {/* Results List */}
          {results.length > 0 ? (
            <div className="space-y-2">
              {results.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => handleSelectTopic(topic)}
                  className="w-full p-4 rounded-[22px] backdrop-blur-xl bg-white/70 hover:bg-white/90 border border-white/80 hover:border-white shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.9)] text-left flex items-center justify-between gap-3 group transition-all duration-150 active:scale-[0.99] cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1.5 text-[11px]">
                      <span
                        className={cn(
                          'font-bold px-2 py-0.5 rounded-md border text-[10px] tracking-wide',
                          getSubjectBadgeStyle(topic.subject?.code)
                        )}
                      >
                        {topic.subject?.code || 'TOPIC'}
                      </span>
                      {topic.subtopic && (
                        <span className="text-slate-500 font-medium truncate max-w-[150px]">
                          {topic.subtopic}
                        </span>
                      )}
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-400 flex items-center gap-1 font-normal text-[11px]">
                        <Clock className="w-3 h-3 text-slate-400" />
                        3-Min Capsule
                      </span>
                    </div>

                    <h4 className="text-[14px] sm:text-[14.5px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-1">
                      {topic.title}
                    </h4>

                    {topic.acronyms && topic.acronyms.length > 0 && (
                      <p className="text-[11px] font-mono text-slate-400 truncate mt-1">
                        {topic.acronyms.slice(0, 4).join('  ·  ')}
                      </p>
                    )}
                  </div>

                  <div className="w-7 h-7 rounded-full bg-white/85 group-hover:bg-blue-600 text-slate-400 group-hover:text-white border border-white/90 shadow-xs flex items-center justify-center transition-colors shrink-0">
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
                  </div>
                </button>
              ))}
            </div>
          ) : !isLoading ? (
            <div className="py-14 text-center p-6 backdrop-blur-xl bg-white/70 rounded-[24px] border border-white/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05),inset_0_1px_1px_0_rgba(255,255,255,0.95)] space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5 stroke-[2]" />
              </div>
              <p className="text-[13.5px] font-bold text-slate-900">No results found for "{query}"</p>
              <p className="text-[12px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                Try searching by drug name, clinical condition, or acronym (e.g. ATT, DOAC).
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
