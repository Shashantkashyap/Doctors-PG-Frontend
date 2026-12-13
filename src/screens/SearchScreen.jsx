import React, { useState, useEffect, useRef } from 'react'
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Clock,
  Zap,
} from 'lucide-react'
import { apiService } from '../api/client'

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
  const searchLogIdRef = useRef(null)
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
      searchLogIdRef.current = data.searchLogId || null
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
      apiService.recordSearchClick(searchLogIdRef.current, topic.id).catch(() => {})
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

  return (
    <div className="w-full min-w-0">
      <header
        className="sticky top-0 z-sticky -mx-[var(--gutter)] px-[var(--gutter)] flex items-center gap-2 glass-chrome border-x-0 border-t-0 rounded-none"
        style={{ marginTop: 'calc(-1 * var(--sat))', paddingTop: 'var(--sat)', height: 'calc(var(--topbar-h) + var(--sat) + 8px)' }}
      >
        <button type="button" onClick={onClose} aria-label="Close search" className="btn btn-ghost btn-icon rounded-full -ml-3 shrink-0">
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <div className="relative flex-1 min-w-0" role="search">
          <label htmlFor="global-search" className="visually-hidden">
            Search topics, drugs and conditions
          </label>
          <Search className="w-5 h-5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="global-search"
            name="q"
            ref={inputRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={handleInputChange}
            placeholder="Topics, drugs, conditions"
            className="field pl-11 pr-11 rounded-full"
            autoFocus
          />
          {/* Spinner and clear share one fixed 44px slot, so the field never changes width */}
          <span className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center">
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-rule border-t-accent rounded-full animate-spin keep-motion" aria-hidden="true" />
            ) : query ? (
              <button type="button" onClick={handleClear} aria-label="Clear search" className="btn btn-ghost btn-icon rounded-full">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : null}
          </span>
        </div>
      </header>

      <div className="pt-5 flex flex-col gap-5">
        {!query ? (
          <>
            {trending.length > 0 && (
              <section className="flex flex-col gap-3" aria-labelledby="search-trending-title">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 id="search-trending-title" className="inline-flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-accent" aria-hidden="true" />
                    Trending topics
                  </h2>
                  <span className="text-sm text-muted tabular">{trending.length} topics</span>
                </div>
                <ul className="rows border-t border-rule">
                  {trending.map((topic) => (
                    <li key={topic.id}>
                      <TopicRow topic={topic} onClick={() => onSelectTopic(topic.slug)} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="well flex flex-col gap-1.5">
              <h2 className="text-sm inline-flex items-center gap-2">
                <Zap className="w-4 h-4 text-accent" aria-hidden="true" />
                Search everything at once
              </h2>
              <p className="text-sm text-ink-2">
                Try a drug alias (Rifampicin, Dabigatran), an investigation (CBNAAT, dTT) or a condition (Tuberculosis, Glaucoma).
              </p>
            </section>
          </>
        ) : (
          <section className="flex flex-col gap-3" aria-labelledby="search-results-title" aria-busy={isLoading}>
            <div className="flex items-baseline justify-between gap-3 min-h-[24px]">
              <h2 id="search-results-title" className="text-sm font-body font-normal tracking-normal text-ink-2" aria-live="polite">
                {isLoading && results.length === 0 ? (
                  'Searching…'
                ) : (
                  <>
                    <span className="text-ink tabular">{results.length}</span> result{results.length !== 1 ? 's' : ''} for “{query}”
                  </>
                )}
              </h2>
              {latencyMs !== null && <span className="text-xs text-muted tabular">{latencyMs} ms</span>}
            </div>

            {results.length > 0 ? (
              <ul className="rows border-t border-rule">
                {results.map((topic) => (
                  <li key={topic.id}>
                    <TopicRow topic={topic} showAcronyms onClick={() => handleSelectTopic(topic)} />
                  </li>
                ))}
              </ul>
            ) : isLoading ? (
              <ul className="rows border-t border-rule" aria-hidden="true">
                {Array.from({ length: 3 }).map((_, i) => (
                  <li key={i} className="py-4 min-h-[72px] flex flex-col justify-center gap-2.5">
                    <div className="skeleton h-3 w-28" />
                    <div className="skeleton h-4 w-3/4" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-6 border-t border-rule flex flex-col gap-2">
                <p className="font-display font-bold text-base text-ink">Nothing matches “{query}”</p>
                <p className="text-sm text-ink-2">Search by drug name, condition or acronym, for example ATT or DOAC.</p>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

function TopicRow({ topic, onClick, showAcronyms = false }) {
  return (
    <button type="button" onClick={onClick} className="row">
      <div className="min-w-0 flex-1 flex flex-col gap-1">
        <p className="flex items-center gap-2 text-xs min-w-0">
          <span className="text-muted shrink-0">{topic.subject?.code || 'Topic'}</span>
          {topic.subtopic && <span className="text-accent truncate">{topic.subtopic}</span>}
          <span className="inline-flex items-center gap-1 text-muted shrink-0">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />3-min capsule
          </span>
        </p>
        <h3 className="row-title text-base line-clamp-2">{topic.title}</h3>
        {showAcronyms && topic.acronyms && topic.acronyms.length > 0 && (
          <p className="text-xs text-muted truncate">{topic.acronyms.slice(0, 4).join(', ')}</p>
        )}
      </div>
      <ChevronRight className="row-go w-5 h-5 text-muted shrink-0" aria-hidden="true" />
    </button>
  )
}
