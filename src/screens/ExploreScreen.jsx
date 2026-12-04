import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Play,
  RotateCcw,
  Bookmark,
  Target,
  Sparkles,
  Clock,
  Dna,
  Brain,
  Activity,
  Heart,
  Pill,
  ShieldCheck,
  Stethoscope,
  Syringe,
  Baby,
  Atom,
  Microscope,
  Scale,
  Eye,
  Ear,
  Bone,
  Sun,
  Radio,
  Gauge,
  Lock,
} from 'lucide-react'
import TopNavbar from '../components/TopNavbar'
import { apiService } from '../api/client'
import { cn } from '../utils/cn'
import { analyticsStore } from '../utils/analyticsStore'
import Segmented from '../components/Segmented'

// All 19 authoritative NEET PG / NMC Medical Curriculum Subjects
const ALL_19_SUBJECTS = [
  // 1. Live in DB - Para-Clinical
  {
    id: 'pharmacology',
    name: 'Pharmacology',
    shortName: 'Pharma',
    code: 'PHARM',
    prof: 'para',
    profLabel: 'Para-Clinical',
    count: 78,
    isLive: true,
    icon: Pill,
    gradient: 'from-sky-500 via-cyan-500 to-teal-400',
    pearl: 'DOCs, Antidotes & KDT 9e',
  },
  {
    id: 'pathology',
    name: 'Pathology',
    shortName: 'Pathology',
    code: 'PATH',
    prof: 'para',
    profLabel: 'Para-Clinical',
    count: 86,
    isLive: true,
    icon: Brain,
    gradient: 'from-violet-600 via-purple-500 to-fuchsia-400',
    pearl: 'Stains, Staging & Robbins 11e',
  },
  {
    id: 'psm',
    name: 'Community Medicine',
    shortName: 'PSM',
    code: 'PSM',
    prof: 'clinical',
    profLabel: 'Clinical Part 1',
    count: 70,
    isLive: true,
    icon: ShieldCheck,
    gradient: 'from-emerald-600 via-teal-500 to-lime-400',
    pearl: 'UIP, Biostats & Park 27e',
  },
  // 2. Clinical Core
  {
    id: 'medicine',
    name: 'General Medicine',
    shortName: 'Medicine',
    code: 'MED',
    prof: 'clinical',
    profLabel: 'Clinical Core',
    count: 140,
    isLive: false,
    icon: Stethoscope,
    gradient: 'from-blue-600 via-indigo-600 to-sky-400',
    pearl: 'Harrison Protocols & Triads',
  },
  {
    id: 'surgery',
    name: 'General Surgery',
    shortName: 'Surgery',
    code: 'SURG',
    prof: 'clinical',
    profLabel: 'Clinical Core',
    count: 110,
    isLive: false,
    icon: Syringe,
    gradient: 'from-rose-600 via-pink-600 to-amber-400',
    pearl: 'Trauma, Scopes & Bailey 28e',
  },
  {
    id: 'obg',
    name: 'Obstetrics & Gynae',
    shortName: 'OBGYN',
    code: 'OBG',
    prof: 'clinical',
    profLabel: 'Clinical Core',
    count: 95,
    isLive: false,
    icon: Heart,
    gradient: 'from-pink-600 via-rose-500 to-purple-400',
    pearl: 'CTG, Labor & Dutta 10e',
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    shortName: 'Paeds',
    code: 'PAED',
    prof: 'clinical',
    profLabel: 'Clinical Core',
    count: 65,
    isLive: false,
    icon: Baby,
    gradient: 'from-amber-500 via-orange-500 to-yellow-400',
    pearl: 'Milestones, IMNCI & OP Ghai',
  },
  // 3. Pre-Clinical (1st Prof)
  {
    id: 'anatomy',
    name: 'Anatomy',
    shortName: 'Anat',
    code: 'ANAT',
    prof: 'pre',
    profLabel: 'Pre-Clinical',
    count: 120,
    isLive: false,
    icon: Dna,
    gradient: 'from-cyan-600 via-blue-500 to-indigo-400',
    pearl: 'Embryo, Neuro & Vishram Singh',
  },
  {
    id: 'physiology',
    name: 'Physiology',
    shortName: 'Physio',
    code: 'PHYS',
    prof: 'pre',
    profLabel: 'Pre-Clinical',
    count: 90,
    isLive: false,
    icon: Activity,
    gradient: 'from-teal-600 via-emerald-500 to-cyan-400',
    pearl: 'Action Potentials & Guyton 14e',
  },
  {
    id: 'biochemistry',
    name: 'Biochemistry',
    shortName: 'Biochem',
    code: 'BIO',
    prof: 'pre',
    profLabel: 'Pre-Clinical',
    count: 75,
    isLive: false,
    icon: Atom,
    gradient: 'from-indigo-600 via-violet-500 to-purple-400',
    pearl: 'Inborn Errors & Harper 32e',
  },
  // 4. Para-Clinical Remaining
  {
    id: 'microbiology',
    name: 'Microbiology',
    shortName: 'Micro',
    code: 'MICRO',
    prof: 'para',
    profLabel: 'Para-Clinical',
    count: 80,
    isLive: false,
    icon: Microscope,
    gradient: 'from-emerald-600 via-teal-600 to-cyan-500',
    pearl: 'Cultures, Parasites & Apurba',
  },
  {
    id: 'fmt',
    name: 'Forensic Medicine',
    shortName: 'FMT',
    code: 'FMT',
    prof: 'para',
    profLabel: 'Para-Clinical',
    count: 55,
    isLive: false,
    icon: Scale,
    gradient: 'from-slate-700 via-zinc-600 to-neutral-400',
    pearl: 'Thanatology, Poisons & Reddy 36e',
  },
  // 5. Clinical Part 1 & Allied Short Specialties
  {
    id: 'ophthalmology',
    name: 'Ophthalmology',
    shortName: 'Eye',
    code: 'OPHTH',
    prof: 'clinical',
    profLabel: 'Clinical Short',
    count: 60,
    isLive: false,
    icon: Eye,
    gradient: 'from-sky-600 via-cyan-500 to-blue-400',
    pearl: 'Fundus, Glaucoma & Khurana 8e',
  },
  {
    id: 'ent',
    name: 'ENT',
    shortName: 'ENT',
    code: 'ENT',
    prof: 'clinical',
    profLabel: 'Clinical Short',
    count: 50,
    isLive: false,
    icon: Ear,
    gradient: 'from-blue-600 via-indigo-500 to-violet-400',
    pearl: 'Audiograms, Stridor & Dhingra 8e',
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    shortName: 'Ortho',
    code: 'ORTHO',
    prof: 'clinical',
    profLabel: 'Clinical Short',
    count: 50,
    isLive: false,
    icon: Bone,
    gradient: 'from-amber-600 via-orange-500 to-rose-400',
    pearl: 'Splints, Fractures & Maheshwari',
  },
  {
    id: 'dermatology',
    name: 'Dermatology',
    shortName: 'Derma',
    code: 'DERMA',
    prof: 'clinical',
    profLabel: 'Clinical Short',
    count: 45,
    isLive: false,
    icon: Sun,
    gradient: 'from-rose-500 via-pink-500 to-amber-400',
    pearl: 'Lesions, STIs & Neena Khanna',
  },
  {
    id: 'psychiatry',
    name: 'Psychiatry',
    shortName: 'Psych',
    code: 'PSYCH',
    prof: 'clinical',
    profLabel: 'Clinical Short',
    count: 40,
    isLive: false,
    icon: Sparkles,
    gradient: 'from-purple-600 via-indigo-600 to-pink-500',
    pearl: 'DSM-5, Psychopharm & Ahuja',
  },
  {
    id: 'radiology',
    name: 'Radiology',
    shortName: 'Radio',
    code: 'RADIO',
    prof: 'clinical',
    profLabel: 'Clinical Short',
    count: 45,
    isLive: false,
    icon: Radio,
    gradient: 'from-cyan-700 via-blue-600 to-slate-500',
    pearl: 'CT/MRI signs, X-rays & Barium',
  },
  {
    id: 'anesthesia',
    name: 'Anesthesiology',
    shortName: 'Anesth',
    code: 'ANESTH',
    prof: 'clinical',
    profLabel: 'Clinical Short',
    count: 35,
    isLive: false,
    icon: Gauge,
    gradient: 'from-teal-600 via-cyan-600 to-blue-500',
    pearl: 'Airway, Spinal blocks & Ajay Yadav',
  },
]

const ITEMS_PER_PAGE = 8

// Curated high-yield topics with clinical depth
const FEATURED_CAPSULES_POOL = [
  {
    slug: 'pharm-anti-tb-drugs-ntep-regimens',
    title: 'COPD vs Asthma Key Differences',
    subtitle: 'Reversibility criteria, DLCO, eosinophils & ICS guidelines',
    subject: 'MED',
    subjectName: 'Pulmonology',
    category: 'Respiratory · High Yield',
  },
  {
    slug: 'pharm-warfarin-doacs-reversal-agents',
    title: 'Warfarin & DOAC Protocols',
    subtitle: 'Reversal agents, INR targets & high-yield differentiators',
    subject: 'PHARM',
    subjectName: 'Pharmacology',
    category: 'Cardiology · High Yield',
  },
  {
    slug: 'path-hodgkin-lymphoma',
    title: 'Hodgkin Lymphoma & RS Variants',
    subtitle: 'Reed-Sternberg variants, Ann Arbor staging & CD15/CD30 markers',
    subject: 'PATH',
    subjectName: 'Pathology',
    category: 'Hematology · High Yield',
  },
  {
    slug: 'psm-vaccines-uip-cold-chain',
    title: 'UIP Vaccines & Cold Chain Protocols',
    subtitle: 'Zero-dose schedule, open vial policy & ILR temperature cutoffs',
    subject: 'PSM',
    subjectName: 'Community Medicine',
    category: 'Immunization · High Yield',
  },
]

const RING_C = 2 * Math.PI * 50

export default function ExploreScreen({ onSelectTopic, onOpenSearch, onViewAllSubjects, onOpenTab, savedCount = 0 }) {
  const [activeFilter, setActiveFilter] = useState('trending')
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState('pharmacology')
  const [subjectTopics, setSubjectTopics] = useState([])
  const [trending, setTrending] = useState([])
  const [isLoadingTopics, setIsLoadingTopics] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [profFilter, setProfFilter] = useState('all') // 'all' | 'clinical' | 'para' | 'pre'
  const [isExpandedSubjects, setIsExpandedSubjects] = useState(false)
  const [lockNotice, setLockNotice] = useState('')
  const lockTimer = useRef(null)

  useEffect(() => () => clearTimeout(lockTimer.current), [])

  const showLockNotice = (name) => {
    clearTimeout(lockTimer.current)
    setLockNotice(`${name} opens soon`)
    lockTimer.current = setTimeout(() => setLockNotice(''), 2600)
  }

  // Rotating logic for featured topic: changes daily + user can shuffle
  const [featuredOffset, setFeaturedOffset] = useState(() => {
    try {
      const saved = localStorage.getItem('cliniq_featured_offset')
      return saved ? parseInt(saved, 10) : 0
    } catch {
      return 0
    }
  })

  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24))
  const featuredIndex = (dayOfYear + featuredOffset) % FEATURED_CAPSULES_POOL.length
  const featuredTopic = FEATURED_CAPSULES_POOL[featuredIndex]

  const handleShuffleFeatured = (e) => {
    e.stopPropagation()
    const nextOffset = (featuredOffset + 1) % FEATURED_CAPSULES_POOL.length
    setFeaturedOffset(nextOffset)
    try {
      localStorage.setItem('cliniq_featured_offset', nextOffset.toString())
    } catch {}
  }

  useEffect(() => {
    let mounted = true
    apiService
      .getTrending()
      .then((data) => {
        if (mounted && data?.topics) {
          setTrending(data.topics)
        }
      })
      .catch(() => {})

    return () => {
      mounted = false
    }
  }, [])

  // Fetch subject topics when selected subject changes
  useEffect(() => {
    if (!selectedSubjectSlug) return

    let mounted = true
    setIsLoadingTopics(true)
    apiService
      .getSubjectTopics(selectedSubjectSlug)
      .then((data) => {
        if (mounted && data?.topics) {
          setSubjectTopics(data.topics)
        }
      })
      .catch((err) => console.error('Topics fetch error:', err))
      .finally(() => {
        if (mounted) setIsLoadingTopics(false)
      })

    return () => {
      mounted = false
    }
  }, [selectedSubjectSlug])

  // Determine list to display based on active filter
  const displayedTopics = activeFilter === 'trending' ? (trending.length > 0 ? trending : subjectTopics) : subjectTopics
  const totalTopics = displayedTopics.length
  const totalPages = Math.ceil(totalTopics / ITEMS_PER_PAGE) || 1
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedTopics = displayedTopics.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handleFilterSelect = (filterId) => {
    const locked = ALL_19_SUBJECTS.find((s) => s.id === filterId && !s.isLive)
    if (locked) {
      showLockNotice(locked.name)
      return
    }
    setActiveFilter(filterId)
    setCurrentPage(1)
    if (filterId === 'pharmacology' || filterId === 'pathology' || filterId === 'psm') {
      setSelectedSubjectSlug(filterId)
    }
  }

  // Open subjects first, locked ones after, original order kept inside each group
  const filteredSubjects = (profFilter === 'all'
    ? ALL_19_SUBJECTS
    : ALL_19_SUBJECTS.filter((s) => s.prof === profFilter)
  ).slice().sort((a, b) => Number(b.isLive) - Number(a.isLive))
  const liveCount = ALL_19_SUBJECTS.filter((s) => s.isLive).length

  const displayedSubjects = profFilter === 'all' && !isExpandedSubjects
    ? filteredSubjects.slice(0, 6)
    : filteredSubjects

  const handleSelectSubject = (sub) => {
    if (!sub.isLive) {
      showLockNotice(sub.name)
      return
    }
    setActiveFilter(sub.id)
    setSelectedSubjectSlug(sub.id)
    setCurrentPage(1)
    const element = document.getElementById('clinical-topics-section')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSelectHighYieldConcept = (subjectSlug) => {
    setActiveFilter(subjectSlug)
    setSelectedSubjectSlug(subjectSlug)
    setCurrentPage(1)
    const element = document.getElementById('clinical-topics-section')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }


  const progress = useMemo(() => {
    const o = analyticsStore.getAnalyticsSummary()?.overall || {}
    return { accuracy: o.overallAccuracy || 0, attempted: o.totalAttempted || 0, correct: o.totalCorrect || 0 }
  }, [])

  const topicListTitle =
    activeFilter === 'trending'
      ? 'Trending topics'
      : `${selectedSubjectSlug.charAt(0).toUpperCase() + selectedSubjectSlug.slice(1)} topics`

  const scrollToTopics = () => {
    const element = document.getElementById('clinical-topics-section')
    if (element) element.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="w-full min-w-0">
      <TopNavbar onOpenSearch={onOpenSearch} />

      {/* Lock notice: fixed toast, always mounted as a live region, takes no layout space */}
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-x-0 z-toast flex justify-center px-[var(--gutter)] pointer-events-none"
        style={{ top: 'calc(var(--sat) + 12px)' }}
      >
        {lockNotice && (
          <p className="glass-chrome rounded-card max-w-[var(--container)] px-4 py-2.5 text-sm text-ink flex items-center gap-2 animate-scale-up">
            <Lock className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
            <span className="min-w-0">{lockNotice}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-9 pt-5">
        <h1 className="text-3xl">Continue your medical journey</h1>

        {/* Bento: one large tile for today's topic, two small tiles for the other ways in */}
        <section aria-label="Start studying" className="grid grid-cols-2 gap-[var(--gap-columns)]">
          <article className="glass col-span-2 p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-accent">{featuredTopic.subjectName}, today’s topic</p>
              <button
                type="button"
                onClick={handleShuffleFeatured}
                aria-label="Show another topic"
                className="btn btn-ghost btn-icon -mt-3 -mr-3 rounded-full"
              >
                <RotateCcw className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-2 -mt-3">
              <h2 className="text-2xl">{featuredTopic.title}</h2>
              <p className="text-sm text-ink-2 measure">{featuredTopic.subtitle}</p>
            </div>
            <dl className="flex items-baseline gap-5 text-sm">
              {[
                { value: '3 min', label: 'recall' },
                { value: '10 min', label: 'deep read' },
                { value: '10', label: 'MCQs' },
              ].map((fact) => (
                <div key={fact.label} className="flex items-baseline gap-1.5">
                  <dd className="font-display text-ink tabular">{fact.value}</dd>
                  <dt className="text-muted">{fact.label}</dt>
                </div>
              ))}
            </dl>
            <button type="button" onClick={() => onSelectTopic(featuredTopic.slug, 'mcqDrill')} className="btn btn-primary w-full">
              <Play className="w-4 h-4" aria-hidden="true" />
              Start recall
            </button>
          </article>

          {/* Your accuracy, from your own answers on this device. Empty ring until the first answer. */}
          <button
            type="button"
            onClick={() => onOpenTab && onOpenTab('profile')}
            aria-label={`Your accuracy ${progress.accuracy} percent, ${progress.attempted} questions answered. Open your progress`}
            className="glass press row-span-2 p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <span className="text-sm text-ink-2">Your accuracy</span>
            <span className="relative self-center w-[120px] h-[120px]" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" className="ring-track" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  strokeWidth="10"
                  className="ring-value"
                  strokeDasharray={RING_C}
                  strokeDashoffset={RING_C * (1 - progress.accuracy / 100)}
                  style={{ '--ring-c': RING_C }}
                />
              </svg>
              <span className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display font-bold text-3xl text-ink tabular leading-none tracking-tight">
                  {progress.accuracy}
                  <span className="text-base text-muted">%</span>
                </span>
              </span>
            </span>
            <span className="text-xs text-muted tabular">
              {progress.attempted > 0 ? `${progress.correct} of ${progress.attempted} correct` : 'Answer a question to start'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => (onOpenTab ? onOpenTab('mcqs') : onSelectTopic(featuredTopic.slug, 'mcqDrill'))}
            className="glass press min-h-[120px] p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-start justify-between">
              <span aria-hidden="true" className="w-10 h-10 rounded-full bg-accent text-accent-ink flex items-center justify-center shadow-[var(--accent-glow)]">
                <Target className="w-5 h-5" />
              </span>
              <ChevronRight className="w-5 h-5 text-muted" aria-hidden="true" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="font-display font-bold text-base text-ink">Questions</span>
              <span className="text-xs text-muted">Sprints and drills</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTab && onOpenTab('notebook')}
            className="glass press min-h-[120px] p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-start justify-between">
              <Bookmark className="w-6 h-6 text-ink" aria-hidden="true" />
              <span className="font-display font-bold text-2xl text-ink tabular leading-none">{savedCount}</span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="font-display font-bold text-base text-ink">Saved</span>
              <span className="text-xs text-muted">Your notebook</span>
            </span>
          </button>
        </section>

        {/* Subjects: tiles straight on the ground, one level of glass */}
        <section className="flex flex-col gap-3" aria-labelledby="subjects-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="subjects-title">
              Subjects{' '}
              <span className="text-muted font-body font-normal text-sm tabular">
                {liveCount} of {ALL_19_SUBJECTS.length} open
              </span>
            </h2>
            <button
              type="button"
              onClick={
                onViewAllSubjects ||
                (() => {
                  setProfFilter('all')
                  setIsExpandedSubjects(true)
                })
              }
              className="btn btn-ghost -mr-3 text-accent"
            >
              View all
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <Segmented
            label="Filter subjects by phase"
            value={profFilter}
            onChange={(id) => {
              setProfFilter(id)
              setIsExpandedSubjects(false)
            }}
            options={[
              { value: 'all', label: 'All' },
              { value: 'clinical', label: 'Clinical' },
              { value: 'para', label: 'Para' },
              { value: 'pre', label: 'Pre' },
            ]}
          />

          <div className="grid grid-cols-2 gap-[var(--gap-columns)]">
            {displayedSubjects.map((sub) => {
              const isSelected = sub.isLive && selectedSubjectSlug === sub.id && activeFilter === sub.id
              const Icon = sub.icon
              const locked = !sub.isLive
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSubject(sub)}
                  aria-pressed={locked ? undefined : isSelected}
                  aria-disabled={locked || undefined}
                  aria-label={locked ? `${sub.name}, locked, coming soon` : undefined}
                  className={cn(
                    'glass press text-left p-4 min-h-[120px] flex flex-col justify-between gap-3 min-w-0 cursor-pointer',
                    isSelected && 'border-accent',
                    locked && 'subject-locked'
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <Icon className={cn('w-6 h-6', locked ? 'text-muted' : 'text-accent')} aria-hidden="true" />
                    {locked ? (
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        Locked
                      </span>
                    ) : (
                      <span className="text-xs tabular text-success">{sub.count} ready</span>
                    )}
                  </span>
                  <span className="min-w-0 flex flex-col gap-0.5">
                    <span className={cn('font-display font-bold text-sm truncate', locked ? 'text-ink-2' : 'text-ink')}>
                      {sub.name}
                    </span>
                    <span className="text-xs text-muted truncate">{locked ? 'Coming soon' : sub.pearl}</span>
                  </span>
                </button>
              )
            })}
          </div>

          {profFilter === 'all' && (
            <button
              type="button"
              onClick={() => setIsExpandedSubjects(!isExpandedSubjects)}
              aria-expanded={isExpandedSubjects}
              className="btn btn-ghost w-full text-accent"
            >
              {isExpandedSubjects ? 'Show fewer subjects' : 'Show all 19 subjects'}
              {isExpandedSubjects ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
            </button>
          )}
        </section>

        {/* Topics: an open list on the ground, hairlines between rows */}
        <section id="clinical-topics-section" className="flex flex-col gap-3 scroll-mt-20" aria-labelledby="topics-title">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="topics-title">{topicListTitle}</h2>
            <span className="text-sm text-muted tabular">{totalTopics} topics</span>
          </div>

          <div className="-mx-[var(--gutter)] overflow-x-auto no-scrollbar" role="toolbar" aria-label="Filter topics">
            <div className="flex items-center gap-2 px-[var(--gutter)] w-max">
              {[
                { id: 'trending', label: 'Trending' },
                { id: 'cardiology', label: 'Cardiology' },
                { id: 'anatomy', label: 'Anatomy', locked: true },
                { id: 'pharmacology', label: 'Pharmacology' },
                { id: 'pathology', label: 'Pathology' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleFilterSelect(chip.id)}
                  aria-pressed={chip.locked ? undefined : activeFilter === chip.id}
                  aria-disabled={chip.locked || undefined}
                  aria-label={chip.locked ? `${chip.label}, locked` : undefined}
                  className={cn('chip', chip.locked && 'text-muted')}
                >
                  {chip.locked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {isLoadingTopics ? (
            <ul className="rows" aria-busy="true" aria-label="Loading topics">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="py-4 flex flex-col gap-2.5">
                  <div className="skeleton h-3 w-24" />
                  <div className="skeleton h-4 w-3/4" />
                </li>
              ))}
            </ul>
          ) : paginatedTopics.length === 0 ? (
            <div className="py-6 flex flex-col items-start gap-3 border-t border-rule">
              <p className="font-display font-bold text-base text-ink">No topics here yet</p>
              <p className="text-sm text-ink-2">This subject has no published capsules. Trending topics are ready to revise now.</p>
              <button type="button" onClick={() => handleFilterSelect('trending')} className="btn btn-quiet">
                Show trending topics
              </button>
            </div>
          ) : (
            <>
              <ul className="rows border-t border-rule">
                {paginatedTopics.map((topic, i) => (
                  <li key={topic.id}>
                    <button type="button" onClick={() => onSelectTopic(topic.slug)} className="row">
                      <span aria-hidden="true" className="w-7 text-sm text-muted tabular shrink-0 self-start pt-0.5">
                        {String(startIndex + i + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1 flex flex-col gap-1">
                        <span className="row-title font-display text-base text-ink">{topic.title}</span>
                        <span className="flex items-center gap-2 text-xs min-w-0 overflow-hidden">
                          <span className="text-accent truncate min-w-0">{topic.subtopic || 'High yield'}</span>
                          <span className="inline-flex items-center gap-1 text-muted shrink-0">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />3 min
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="row-go w-5 h-5 text-muted shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              {totalPages > 1 && (
                <nav className="flex items-center justify-between gap-3" aria-label="Topic pages">
                  <p className="text-sm text-muted tabular">
                    {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, totalTopics)} of {totalTopics}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (currentPage > 1) {
                          setCurrentPage((p) => p - 1)
                          scrollToTopics()
                        }
                      }}
                      disabled={currentPage === 1}
                      className="btn btn-quiet btn-icon"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[56px] text-center text-sm tabular text-ink-2">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (currentPage < totalPages) {
                          setCurrentPage((p) => p + 1)
                          scrollToTopics()
                        }
                      }}
                      disabled={currentPage === totalPages}
                      className="btn btn-quiet btn-icon"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
