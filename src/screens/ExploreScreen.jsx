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
import Medical3DIcon from '../components/Medical3DIcon'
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

  return (
    <div className="space-y-5 pb-32 font-sans w-full min-w-0">
      {/* 1. Header with Doctor Avatar & Clinical Greeting */}
      <TopNavbar onOpenSearch={onOpenSearch} />

      {/* 2. Signature Headline with Editorial Flourish */}
      <div className="pt-2">
        <h1 className="text-[27px] sm:text-[30px] text-slate-900 tracking-tight leading-[1.2]">
          <span className="font-serif italic font-normal text-[36px] text-slate-800 mr-2.5 inline-block select-none">
            Let's
          </span>
          <span className="font-extrabold text-slate-900">continue your</span>
          <br />
          <span className="font-extrabold text-slate-950">medical journey</span>
        </h1>
      </div>

      {/* 3. Category Filter Chips (Pills with Frosted Glass) */}
      <div className="w-full min-w-0 overflow-hidden">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'trending', label: 'Trending' },
            { id: 'cardiology', label: 'Cardiology' },
            { id: 'anatomy', label: 'Anatomy' },
            { id: 'pharmacology', label: 'Pharmacology' },
            { id: 'pathology', label: 'Pathology' },
          ].map((chip) => {
            const isActive = activeFilter === chip.id
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleFilterSelect(chip.id)}
                className={cn(
                  'px-4 py-2 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-95 cursor-pointer shrink-0',
                  isActive
                    ? 'bg-slate-950 text-white shadow-md border border-slate-800'
                    : 'backdrop-blur-md bg-white/70 hover:bg-white/95 text-slate-600 hover:text-slate-950 border border-white/80 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.04),inset_0_1px_1px_rgba(255,255,255,0.85)]'
                )}
              >
                {chip.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. "Recommended" Section & Liquid Glass Hero Card */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-slate-900 tracking-tight">
            Recommended
          </h2>
          <button
            type="button"
            onClick={() => handleFilterSelect('trending')}
            className="text-[12px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            View All
          </button>
        </div>

        {/* Hero Visual Card: Liquid Glassmorphism Frame + 3D Luminous Pulmonary Render */}
        <div
          onClick={() => onSelectTopic(featuredTopic.slug, 'mcqDrill')}
          className="relative h-[225px] w-full rounded-[28px] overflow-hidden p-[1px] bg-gradient-to-b from-white/45 via-white/15 to-transparent shadow-[0_20px_50px_-10px_rgba(2,132,199,0.28),0_8px_20px_-4px_rgba(15,23,42,0.12)] cursor-pointer group active:scale-[0.99] transition-all"
        >
          {/* Inner Glass Card Body */}
          <div className="relative w-full h-full rounded-[27px] overflow-hidden bg-gradient-to-br from-[#06152B]/95 via-[#0A2244]/95 to-[#040C18]/95 backdrop-blur-2xl shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.35)]">
            {/* Top Curved Specular Glass Reflection */}
            <div className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-white/15 to-transparent pointer-events-none rounded-t-[27px]" />

            {/* Glowing Ambient Radial Lights on Right Side */}
            <div className="absolute -top-10 -right-10 w-60 h-60 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 right-10 w-52 h-52 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />

            {/* Left Contrast Scrim: Ensures text has 100% pristine legibility */}
            <div className="absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-[#06152B] via-[#06152B]/95 to-transparent z-[2] pointer-events-none" />

            {/* 3D Bio-Luminescent Pulmonary / Bronchial Tree Render */}
            <svg
              className="absolute -right-6 top-0 bottom-0 w-[235px] h-full pointer-events-none opacity-90 transition-transform duration-500 group-hover:scale-105 z-[1]"
              viewBox="0 0 220 220"
              fill="none"
            >
              <defs>
                <radialGradient id="lungAura" cx="120" cy="115" r="95" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0284C7" stopOpacity="0.45" />
                  <stop offset="0.5" stopColor="#10B981" stopOpacity="0.2" />
                  <stop offset="1" stopColor="#082F49" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="lobeRight" x1="40" y1="60" x2="100" y2="180" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0EA5E9" stopOpacity="0.28" />
                  <stop offset="0.6" stopColor="#06B6D4" stopOpacity="0.18" />
                  <stop offset="1" stopColor="#10B981" stopOpacity="0.08" />
                </linearGradient>
                <linearGradient id="lobeLeft" x1="130" y1="60" x2="190" y2="180" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0EA5E9" stopOpacity="0.28" />
                  <stop offset="0.6" stopColor="#06B6D4" stopOpacity="0.18" />
                  <stop offset="1" stopColor="#10B981" stopOpacity="0.08" />
                </linearGradient>
                <linearGradient id="bronchiGlow" x1="120" y1="20" x2="120" y2="180" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7DD3FC" />
                  <stop offset="0.4" stopColor="#38BDF8" />
                  <stop offset="1" stopColor="#34D399" />
                </linearGradient>
              </defs>

              {/* Ambient Volumetric Pulmonary Glow */}
              <circle cx="120" cy="115" r="90" fill="url(#lungAura)" />

              {/* Anatomical Lung Lobe Silhouettes (Translucent Organ Depth) */}
              <path
                d="M105 70 C95 45 65 50 50 75 C35 100 32 140 45 170 C55 190 85 195 100 175 C108 160 108 110 105 70 Z"
                fill="url(#lobeRight)"
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeOpacity="0.35"
              />
              <path
                d="M135 70 C145 45 175 50 190 75 C205 100 208 140 195 170 C185 190 155 192 142 172 C134 158 130 135 138 120 C142 110 140 90 135 70 Z"
                fill="url(#lobeLeft)"
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeOpacity="0.35"
              />

              {/* Trachea Tube with Cartilage Rings */}
              <path d="M120 18 V65" stroke="url(#bronchiGlow)" strokeWidth="5" strokeLinecap="round" />
              <line x1="115" y1="28" x2="125" y2="28" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
              <line x1="115" y1="38" x2="125" y2="38" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
              <line x1="115" y1="48" x2="125" y2="48" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
              <line x1="115" y1="58" x2="125" y2="58" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />

              {/* Main Stem Bronchi Bifurcation */}
              <path d="M120 65 C112 78 88 88 72 96" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M120 65 C128 78 152 88 168 96" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />

              {/* Right Bronchial Arborization */}
              <path d="M72 96 C56 100 42 92 36 82" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
              <path d="M72 96 C62 112 52 130 50 152" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
              <path d="M72 96 C74 116 76 140 78 162" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
              <path d="M36 82 C28 75 20 78 14 74" stroke="#7DD3FC" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              <path d="M50 152 C42 165 34 172 26 170" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

              {/* Left Bronchial Arborization */}
              <path d="M168 96 C184 100 198 92 204 82" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
              <path d="M168 96 C178 112 188 130 190 152" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
              <path d="M168 96 C166 116 164 140 162 162" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
              <path d="M204 82 C212 75 220 78 226 74" stroke="#7DD3FC" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              <path d="M190 152 C198 165 206 172 214 170" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

              {/* Bio-Luminescent Alveoli Nodes */}
              <circle cx="14" cy="74" r="3" fill="#38BDF8" />
              <circle cx="36" cy="82" r="2.5" fill="#67E8F9" />
              <circle cx="50" cy="152" r="3" fill="#34D399" />
              <circle cx="26" cy="170" r="2.5" fill="#6EE7B7" />
              <circle cx="78" cy="162" r="2.5" fill="#38BDF8" />

              <circle cx="226" cy="74" r="3" fill="#38BDF8" />
              <circle cx="204" cy="82" r="2.5" fill="#67E8F9" />
              <circle cx="190" cy="152" r="3" fill="#34D399" />
              <circle cx="214" cy="170" r="2.5" fill="#6EE7B7" />
              <circle cx="162" cy="162" r="2.5" fill="#38BDF8" />
            </svg>

            {/* Card Content Overlay: Top-Left Title and Bottom-Left Pill Action */}
            <div className="relative z-10 h-full p-5 sm:p-5.5 flex flex-col justify-between">
              {/* Top Row: Clean Topic Title at Top-Left & Subtle Shuffle in Top-Right */}
              <div className="flex items-start justify-between">
                <div className="space-y-1.5 max-w-[65%]">
                  <h3 className="text-[19px] sm:text-[20px] font-extrabold text-white tracking-tight leading-[1.25] drop-shadow-sm">
                    {featuredTopic.title.includes('Key Differences') ? (
                      <>
                        {featuredTopic.title.replace('Key Differences', '').trim()}
                        <span className="block text-[17px] font-bold text-cyan-200">Key Differences</span>
                      </>
                    ) : (
                      featuredTopic.title
                    )}
                  </h3>
                  <p className="text-[12px] text-slate-300 font-medium leading-relaxed line-clamp-2 drop-shadow-xs">
                    {featuredTopic.subtitle}
                  </p>
                </div>

                {/* Subtle Frosted Shuffle Button */}
                <button
                  type="button"
                  onClick={handleShuffleFeatured}
                  title="Shuffle topic"
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white/80 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Bottom Action: Dribbble-style Sleek Pill Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectTopic(featuredTopic.slug, 'mcqDrill')
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-950/90 hover:bg-black text-white font-semibold text-[12.5px] border border-white/20 shadow-lg backdrop-blur-md active:scale-95 transition-all cursor-pointer group/btn"
                >
                  <Play className="w-3.5 h-3.5 fill-cyan-400 text-cyan-400 group-hover/btn:scale-110 transition-transform" />
                  <span>Start Recall</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. "19 Medical Subjects Curriculum" Hub (Scalable, Precise & Modern) */}
      <div className="space-y-3">
        {/* Header & Stats */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-[16px] font-extrabold text-slate-900 tracking-tight">
              Medical Specialties
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-blue-50/90 text-blue-700 border border-blue-100/80 text-[10.5px] font-bold">
              19 Subjects
            </span>
          </div>

          <button
            type="button"
            onClick={onViewAllSubjects || (() => {
              setProfFilter('all')
              setIsExpandedSubjects(true)
            })}
            className="text-[12px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 cursor-pointer"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Prof / Phase Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: 'all', label: 'All Subjects', count: 19 },
            { id: 'clinical', label: 'Clinical', count: 12 },
            { id: 'para', label: 'Para-Clinical', count: 4 },
            { id: 'pre', label: 'Pre-Clinical', count: 3 },
          ].map((tab) => {
            const isTabActive = profFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setProfFilter(tab.id)
                  setIsExpandedSubjects(false)
                }}
                className={cn(
                  'px-3 py-1.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-95 cursor-pointer shrink-0 flex items-center gap-1.5',
                  isTabActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'backdrop-blur-md bg-white/70 hover:bg-white text-slate-600 border border-white/80'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'text-[10px] px-1.5 py-0.2 rounded-full font-bold',
                    isTabActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* 2-Column Responsive Bento Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {displayedSubjects.map((sub) => {
            const isSelected = selectedSubjectSlug === sub.id && activeFilter === sub.id
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => handleSelectSubject(sub)}
                className={cn(
                  'relative p-3.5 rounded-[22px] border text-left group transition-all duration-150 active:scale-[0.98] cursor-pointer flex flex-col justify-between min-h-[96px]',
                  isSelected
                    ? 'bg-white/95 border-blue-500/40 shadow-[0_8px_24px_-4px_rgba(29,84,183,0.15),inset_0_1px_1px_0_rgba(255,255,255,0.95)] ring-1 ring-blue-500/20'
                    : 'backdrop-blur-xl bg-white/70 hover:bg-white/95 border-white/80 hover:border-white shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.9)]'
                )}
              >
                {/* Top Row: 3D Volumetric Realistic Medical Orb + Count/Prof Badge */}
                <div className="flex items-center justify-between w-full mb-2">
                  <div className="w-10 h-10 shrink-0 drop-shadow-[0_4px_8px_rgba(15,23,42,0.12)] group-hover:scale-105 transition-transform">
                    <Medical3DIcon type={sub.id} className="w-10 h-10" />
                  </div>
                  {sub.isLive ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50/90 text-blue-700 border border-blue-200/50 shadow-xs">
                      {sub.count} Ready
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100/80 text-slate-500">
                      {sub.code}
                    </span>
                  )}
                </div>

                {/* Bottom: Subject Name & High-Yield Pearl */}
                <div className="min-w-0 w-full">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="text-[13px] sm:text-[13.5px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate leading-snug">
                      {sub.name}
                    </h4>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </div>
                  <p className="text-[10.5px] text-slate-400 truncate mt-0.5 font-medium leading-tight">
                    {sub.pearl}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Expand / Collapse Button in 'All' View */}
        {profFilter === 'all' && (
          <button
            type="button"
            onClick={() => setIsExpandedSubjects(!isExpandedSubjects)}
            className="w-full py-2.5 rounded-2xl backdrop-blur-md bg-white/70 hover:bg-white/95 border border-white/80 text-[12px] font-bold text-slate-700 hover:text-blue-600 shadow-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.99] cursor-pointer"
          >
            <span>
              {isExpandedSubjects
                ? 'Show Less'
                : `Show All 19 Subjects (${ALL_19_SUBJECTS.length - 6} more)`}
            </span>
            {isExpandedSubjects ? (
              <ChevronUp className="w-3.5 h-3.5 stroke-[2.2]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 stroke-[2.2]" />
            )}
          </button>
        )}
      </div>

      {/* 6. "Questions" Assessment Card (Faithful to Dribbble Shot 3 + Liquid Glassmorphism) */}
      <div className="relative w-full pt-1">
        {/* Subtle Stacked Card Deck Sheet Peeking Underneath */}
        <div className="absolute -bottom-1.5 inset-x-4 h-5 bg-white/60 backdrop-blur-md rounded-[28px] border border-white/80 shadow-xs pointer-events-none" />

        {/* Main Frosted Card */}
        <div
          onClick={() => onSelectTopic(featuredTopic.slug, 'mcqDrill')}
          className="relative z-10 w-full backdrop-blur-2xl bg-white/85 hover:bg-white/95 rounded-[30px] p-6 border border-white/90 shadow-[0_16px_40px_-8px_rgba(15,23,42,0.07),inset_0_1px_1px_0_rgba(255,255,255,0.95)] space-y-4 cursor-pointer group active:scale-[0.99] transition-all"
        >
          {/* Header Row: Dual Question Bubble Icon + Questions Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-100/90 border border-slate-200/60 flex items-center justify-center shrink-0 shadow-xs">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                {/* Yellow/Amber Chat Bubble */}
                <rect x="2.5" y="3.5" width="10.5" height="9" rx="3" fill="#F59E0B" />
                <path d="M4.5 12.5L3.5 15L6.5 12.5H4.5Z" fill="#F59E0B" />
                <text x="7.7" y="10" fontSize="7" fontWeight="bold" fill="white" textAnchor="middle" dominantBaseline="middle">?</text>

                {/* Orange/Coral Chat Bubble */}
                <rect x="10.5" y="7.5" width="10.5" height="9" rx="3" fill="#F97316" />
                <path d="M18.5 16.5L19.5 19L16.5 16.5H18.5Z" fill="#F97316" />
                <text x="15.7" y="14" fontSize="7" fontWeight="bold" fill="white" textAnchor="middle" dominantBaseline="middle">?</text>
              </svg>
            </div>
            <h3 className="text-[17px] font-semibold text-slate-700 tracking-tight">
              Questions
            </h3>
          </div>

          {/* Large Headline Body Text */}
          <p className="text-[18px] sm:text-[20px] font-semibold text-slate-800 leading-[1.35] tracking-tight">
            View your question queues, track progress or build a custom quiz to focus on your key topics.
          </p>

          {/* Bottom Action Row: Saved Pill + Luminous Gradient Rim Arrow Button */}
          <div className="flex items-center justify-between pt-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100/90 hover:bg-slate-200/80 text-slate-600 text-[13px] font-semibold border border-slate-200/50 shadow-xs transition-colors">
              <Bookmark className="w-4 h-4 text-slate-500" />
              <span>{savedCount} saved</span>
            </div>

            <div className="relative p-[2px] rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-fuchsia-500 shadow-sm group-hover:scale-105 transition-transform">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-900 shadow-xs">
                <ArrowUpRight className="w-5 h-5 stroke-[2.2]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Clinical Topics List (Filtered & Paginated) */}
      <div id="clinical-topics-section" className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-extrabold text-slate-900 tracking-tight">
            {activeFilter === 'trending'
              ? 'Trending Clinical Topics'
              : `${selectedSubjectSlug.charAt(0).toUpperCase() + selectedSubjectSlug.slice(1)} Topics`}
          </h2>
          <span className="text-xs font-semibold text-slate-400">
            {totalTopics} topics
          </span>
        </div>

        {isLoadingTopics ? (
          <div className="py-14 text-center space-y-2">
            <div className="w-5 h-5 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-medium">Loading clinical topics...</p>
          </div>
        ) : (
          <div key={`${activeFilter}-${selectedSubjectSlug}-${currentPage}`} className="space-y-2">
            {/* Paginated Topics */}
            <div className="space-y-2">
              {paginatedTopics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => onSelectTopic(topic.slug)}
                  className="w-full p-4 rounded-[22px] backdrop-blur-xl bg-white/70 hover:bg-white/90 border border-white/80 hover:border-white shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04),inset_0_1px_1px_0_rgba(255,255,255,0.9)] text-left flex items-center justify-between gap-3 group transition-all duration-150 active:scale-[0.99] cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    {/* Meta row: Subtopic Tag + 3-Min Rapid Capsule */}
                    <div className="flex items-center gap-2 mb-1.5 text-[11px]">
                      <span className="font-semibold text-blue-700 bg-blue-50/90 px-2.5 py-0.5 rounded-md border border-blue-100/60 truncate max-w-[200px]">
                        {topic.subtopic || 'High Yield'}
                      </span>
                      <span className="text-slate-400 flex items-center gap-1 font-normal">
                        <Clock className="w-3 h-3 text-slate-400" />
                        3-Min Capsule
                      </span>
                    </div>

                    {/* Topic Title */}
                    <h4 className="text-[14.5px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {topic.title}
                    </h4>

                    {/* Acronyms */}
                    {topic.acronyms && topic.acronyms.length > 0 && (
                      <p className="text-[11px] font-mono text-slate-400 truncate mt-1">
                        {topic.acronyms.slice(0, 4).join('  ·  ')}
                      </p>
                    )}
                  </div>

                  <div className="w-7 h-7 rounded-full bg-white/85 group-hover:bg-blue-600 text-slate-500 group-hover:text-white border border-white/90 shadow-xs flex items-center justify-center transition-colors shrink-0">
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
                  </div>
                </button>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-3 pb-1 px-1">
                <span className="text-xs text-slate-400 font-medium">
                  Showing <span className="font-semibold text-slate-900">{startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, totalTopics)}</span> of <span className="font-semibold text-slate-900">{totalTopics}</span>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (currentPage > 1) {
                        setCurrentPage((p) => p - 1)
                        const element = document.getElementById('clinical-topics-section')
                        if (element) element.scrollIntoView({ behavior: 'smooth' })
                      }
                    }}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg backdrop-blur-md bg-white/80 border border-white/90 text-slate-600 disabled:opacity-30 disabled:pointer-events-none hover:bg-white transition-all active:scale-95 shadow-xs cursor-pointer"
                    aria-label="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="px-2.5 py-1 rounded-lg backdrop-blur-md bg-white/80 border border-white/90 text-[11px] font-semibold text-slate-900 shadow-xs">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      if (currentPage < totalPages) {
                        setCurrentPage((p) => p + 1)
                        const element = document.getElementById('clinical-topics-section')
                        if (element) element.scrollIntoView({ behavior: 'smooth' })
                      }
                    }}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg backdrop-blur-md bg-white/80 border border-white/90 text-slate-600 disabled:opacity-30 disabled:pointer-events-none hover:bg-white transition-all active:scale-95 shadow-xs cursor-pointer"
                    aria-label="Next Page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
