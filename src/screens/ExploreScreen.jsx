import React, { useState, useEffect } from 'react'
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Play,
  RotateCcw,
  Bookmark,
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
} from 'lucide-react'
import TopNavbar from '../components/TopNavbar'
import { apiService } from '../api/client'
import { cn } from '../utils/cn'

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

export default function ExploreScreen({ onSelectTopic, onOpenSearch, onViewAllSubjects, savedCount = 0 }) {
  const [activeFilter, setActiveFilter] = useState('trending')
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState('pharmacology')
  const [subjectTopics, setSubjectTopics] = useState([])
  const [trending, setTrending] = useState([])
  const [isLoadingTopics, setIsLoadingTopics] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [profFilter, setProfFilter] = useState('all') // 'all' | 'clinical' | 'para' | 'pre'
  const [isExpandedSubjects, setIsExpandedSubjects] = useState(false)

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
    setActiveFilter(filterId)
    setCurrentPage(1)
    if (filterId === 'pharmacology' || filterId === 'pathology' || filterId === 'psm') {
      setSelectedSubjectSlug(filterId)
    }
  }

  const filteredSubjects = profFilter === 'all'
    ? ALL_19_SUBJECTS
    : ALL_19_SUBJECTS.filter((s) => s.prof === profFilter)

  const displayedSubjects = profFilter === 'all' && !isExpandedSubjects
    ? filteredSubjects.slice(0, 6)
    : filteredSubjects

  const handleSelectSubject = (sub) => {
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

      <div className="flex flex-col gap-8 pt-6">
        {/* Greeting headline: one style, one weight */}
        <section className="flex flex-col gap-4" aria-labelledby="explore-title">
          <h1 id="explore-title" className="text-2xl">Continue your medical journey</h1>

          {/* Filter chips: a row that scrolls sideways, never wraps */}
          <div className="-mx-[var(--gutter)] overflow-x-auto no-scrollbar" role="toolbar" aria-label="Filter topics">
            <div className="flex items-center gap-2 px-[var(--gutter)] w-max">
              {[
                { id: 'trending', label: 'Trending' },
                { id: 'cardiology', label: 'Cardiology' },
                { id: 'anatomy', label: 'Anatomy' },
                { id: 'pharmacology', label: 'Pharmacology' },
                { id: 'pathology', label: 'Pathology' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleFilterSelect(chip.id)}
                  aria-pressed={activeFilter === chip.id}
                  className="chip"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Signature: today's topic, set as a ward chart on smoked glass */}
        <section className="flex flex-col gap-3" aria-labelledby="recommended-title">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="recommended-title">Recommended</h2>
            <button type="button" onClick={() => handleFilterSelect('trending')} className="btn btn-ghost -mr-3 text-accent">
              View all
            </button>
          </div>

          <article
            onClick={() => onSelectTopic(featuredTopic.slug, 'mcqDrill')}
            className="glass relative overflow-hidden cursor-pointer press"
          >
            {/* One accent rule down the chart's left edge */}
            <span aria-hidden="true" className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r-full bg-accent" />

            <div className="p-5 pl-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <p className="label text-ink-2">
                  {featuredTopic.subjectName}, today’s topic
                </p>
                <button
                  type="button"
                  onClick={handleShuffleFeatured}
                  aria-label="Show another topic"
                  className="btn btn-ghost btn-icon -mt-2.5 -mr-2.5 rounded-full"
                >
                  <RotateCcw className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-2 -mt-2">
                <h3 className="text-xl">{featuredTopic.title}</h3>
                <p className="text-sm text-ink-2 measure">{featuredTopic.subtitle}</p>
              </div>

              {/* The three ways into every topic */}
              <dl className="grid grid-cols-3 border-t border-rule pt-3">
                {[
                  { value: '3 min', label: 'Rapid recall' },
                  { value: '10 min', label: 'Deep read' },
                  { value: '10', label: 'MCQs' },
                ].map((fact, i) => (
                  <div key={fact.label} className={cn('flex flex-col gap-0.5 min-w-0', i > 0 && 'border-l border-rule pl-3')}>
                    <dt className="text-xs text-muted order-2">{fact.label}</dt>
                    <dd className="font-display text-base text-ink tabular order-1">{fact.value}</dd>
                  </div>
                ))}
              </dl>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectTopic(featuredTopic.slug, 'mcqDrill')
                }}
                className="btn btn-primary w-full"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                Start recall
              </button>
            </div>
          </article>
        </section>

        {/* Subjects */}
        <section className="flex flex-col gap-3" aria-labelledby="subjects-title">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="subjects-title">
              Subjects <span className="text-muted font-body font-normal text-sm tabular">19</span>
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

          <div className="-mx-[var(--gutter)] overflow-x-auto no-scrollbar" role="toolbar" aria-label="Filter subjects by phase">
            <div className="flex items-center gap-2 px-[var(--gutter)] w-max">
              {[
                { id: 'all', label: 'All', count: 19 },
                { id: 'clinical', label: 'Clinical', count: 12 },
                { id: 'para', label: 'Para-clinical', count: 4 },
                { id: 'pre', label: 'Pre-clinical', count: 3 },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setProfFilter(tab.id)
                    setIsExpandedSubjects(false)
                  }}
                  aria-pressed={profFilter === tab.id}
                  className="chip"
                >
                  {tab.label}
                  <span className="tabular opacity-70">{tab.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-[var(--gap-columns)]">
            {displayedSubjects.map((sub) => {
              const isSelected = selectedSubjectSlug === sub.id && activeFilter === sub.id
              const Icon = sub.icon
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSubject(sub)}
                  aria-pressed={isSelected}
                  className={cn(
                    'glass press text-left p-4 min-h-[124px] flex flex-col justify-between gap-3 min-w-0 cursor-pointer',
                    isSelected && 'border-accent'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'w-9 h-9 rounded-input flex items-center justify-center',
                        sub.isLive ? 'bg-accent-soft text-accent' : 'bg-paper-3 text-muted'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-xs text-muted tabular">
                      {sub.isLive ? `${sub.count} ready` : sub.code}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm truncate">{sub.name}</h3>
                    <p className="text-xs text-muted truncate mt-0.5">{sub.pearl}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {profFilter === 'all' && (
            <button
              type="button"
              onClick={() => setIsExpandedSubjects(!isExpandedSubjects)}
              aria-expanded={isExpandedSubjects}
              className="btn btn-quiet w-full"
            >
              {isExpandedSubjects ? 'Show fewer subjects' : `Show all 19 subjects`}
              {isExpandedSubjects ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </section>

        {/* Questions */}
        <section
          onClick={() => onSelectTopic(featuredTopic.slug, 'mcqDrill')}
          className="glass press p-5 flex flex-col gap-4 cursor-pointer"
          aria-labelledby="questions-title"
        >
          <div className="flex flex-col gap-2">
            <h2 id="questions-title">Questions</h2>
            <p className="text-sm text-ink-2 measure">
              View your question queues, track progress or build a custom quiz to focus on your key topics.
            </p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-2">
              <Bookmark className="w-4 h-4 text-muted" aria-hidden="true" />
              <span className="tabular">{savedCount}</span> saved
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelectTopic(featuredTopic.slug, 'mcqDrill')
              }}
              className="btn btn-quiet"
            >
              Open questions
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Topic list */}
        <section id="clinical-topics-section" className="flex flex-col gap-3 scroll-mt-20" aria-labelledby="topics-title">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="topics-title">{topicListTitle}</h2>
            <span className="text-sm text-muted tabular">{totalTopics} topics</span>
          </div>

          {isLoadingTopics ? (
            <ul className="flex flex-col gap-2" aria-busy="true" aria-label="Loading topics">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="glass p-4 min-h-[92px] flex flex-col justify-center gap-2.5">
                  <div className="skeleton h-3 w-24" />
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                </li>
              ))}
            </ul>
          ) : paginatedTopics.length === 0 ? (
            <div className="glass p-5 flex flex-col items-start gap-3">
              <p className="font-display text-base">No topics here yet</p>
              <p className="text-sm text-ink-2">This subject has no published capsules. Trending topics are ready to revise now.</p>
              <button type="button" onClick={() => handleFilterSelect('trending')} className="btn btn-quiet">
                Show trending topics
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <ul className="flex flex-col gap-2">
                {paginatedTopics.map((topic) => (
                  <li key={topic.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTopic(topic.slug)}
                      className="glass press w-full min-h-[92px] p-4 text-left flex items-center gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <p className="flex items-center gap-2 text-xs min-w-0">
                          <span className="text-accent truncate">{topic.subtopic || 'High yield'}</span>
                          <span className="inline-flex items-center gap-1 text-muted shrink-0">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />3-min capsule
                          </span>
                        </p>
                        <h3 className="text-base">{topic.title}</h3>
                        {topic.acronyms && topic.acronyms.length > 0 && (
                          <p className="text-xs text-muted truncate">{topic.acronyms.slice(0, 4).join(', ')}</p>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              {totalPages > 1 && (
                <nav className="flex items-center justify-between gap-3 pt-2" aria-label="Topic pages">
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
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
