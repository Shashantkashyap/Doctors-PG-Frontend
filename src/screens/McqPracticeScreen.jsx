import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import {
  Target,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Clock,
  Filter,
  Layers,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Check,
  X,
  TrendingUp,
  BarChart2,
  AlertTriangle,
  Loader2,
  Pill,
  Microscope,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { apiService } from '../api/client'
import { useProgress, submitAnswer } from '../utils/useProgress'
import RuleOutDrawer from '../components/RuleOutDrawer'
import { cn } from '../utils/cn'

// Curated high-yield question bank for immediate, reliable offline & online drills
const CURATED_QUESTIONS = {
  'pharm-warfarin-doacs-reversal-agents': [
    {
      id: 'q-w1',
      pyqTag: 'NEET PG 2023',
      stem: 'A 62-year-old male with mechanical mitral valve on Warfarin presents with sudden severe epistaxis. INR is 9.2 with active mucosal bleeding. According to standard clinical guidelines, what is the most appropriate immediate management?',
      options: [
        'Stop Warfarin, give Oral Vitamin K 2.5 mg only',
        'Stop Warfarin, administer 4-Factor PCC (25-50 U/kg) + IV Vitamin K 5-10 mg',
        'Administer Fresh Frozen Plasma (FFP) 15 mL/kg without Vitamin K',
        'Administer Protamine Sulfate 50 mg IV immediately',
      ],
      correctIndex: 1,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Oral Vitamin K alone takes 12-24 hours to synthesize new clotting factors; insufficient for active severe hemorrhage.',
        },
        {
          optionIndex: 1,
          reason: 'Correct. For Warfarin reversal with active major bleeding, 4F-PCC provides immediate factor repletion (II, VII, IX, X) without volume overload, backed by IV Vitamin K to maintain sustained synthesis.',
        },
        {
          optionIndex: 2,
          reason: 'FFP requires large volumes (15-30 mL/kg), thawing time, and risks Transfusion-Associated Circulatory Overload (TACO); 4F-PCC is preferred.',
        },
        {
          optionIndex: 3,
          reason: 'Protamine sulfate reverses Unfractionated Heparin, not Warfarin.',
        },
      ],
    },
    {
      id: 'q-w2',
      pyqTag: 'INI-CET 2022',
      stem: 'Which of the following is the specific, FDA-approved monoclonal antibody reversal agent for Dabigatran-induced life-threatening bleeding?',
      options: [
        'Andexanet alfa',
        'Idarucizumab (Praxbind)',
        'Ciraparantag',
        '4-Factor PCC',
      ],
      correctIndex: 1,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Andexanet alfa is a decoy Factor Xa protein used for Rivaroxaban and Apixaban, not Dabigatran.',
        },
        {
          optionIndex: 1,
          reason: 'Correct. Idarucizumab is a humanized monoclonal antibody Fab fragment that binds free and thrombin-bound Dabigatran with 350x higher affinity than thrombin.',
        },
        {
          optionIndex: 2,
          reason: 'Ciraparantag is a synthetic universal reversal agent currently in clinical trials.',
        },
        {
          optionIndex: 3,
          reason: '4F-PCC is second-line when specific antidote Idarucizumab is unavailable.',
        },
      ],
    },
    {
      id: 'q-w3',
      pyqTag: 'NEET PG 2021',
      stem: 'A 34-year-old pregnant woman at 10 weeks gestation develops acute deep vein thrombosis (DVT). What is the Drug of Choice (DOC) for anticoagulation?',
      options: [
        'Warfarin',
        'Low Molecular Weight Heparin (Enoxaparin)',
        'Dabigatran',
        'Aspirin + Clopidogrel',
      ],
      correctIndex: 1,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Warfarin crosses the placenta and is teratogenic in the 1st trimester (Warfarin embryopathy: chondrodysplasia punctata, nasal hypoplasia).',
        },
        {
          optionIndex: 1,
          reason: 'Correct. LMWH (Enoxaparin) does not cross the placenta, has predictable pharmacokinetics, and is the DOC throughout pregnancy.',
        },
        {
          optionIndex: 2,
          reason: 'DOACs cross the placenta and lack safety data in human pregnancy; contraindicated.',
        },
        {
          optionIndex: 3,
          reason: 'Dual antiplatelet therapy is inadequate for venous thromboembolism treatment.',
        },
      ],
    },
    {
      id: 'q-w4',
      pyqTag: 'NEET PG 2024',
      stem: 'Which of the following laboratory assays provides the most accurate and reliable quantitative measure of Dabigatran anticoagulant activity in an emergency?',
      options: [
        'Prothrombin Time / INR',
        'Dilute Thrombin Time (dTT) / Ecarin Clotting Time',
        'Bleeding Time',
        'Activated Clotting Time (ACT)',
      ],
      correctIndex: 1,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'PT/INR is insensitive and unreliable for assessing direct thrombin inhibitors.',
        },
        {
          optionIndex: 1,
          reason: 'Correct. Dilute Thrombin Time (dTT) and Ecarin Clotting Time directly correlate with Dabigatran plasma concentrations in clinical emergency.',
        },
        {
          optionIndex: 2,
          reason: 'Bleeding time measures platelet plug formation, not secondary coagulation cascades.',
        },
        {
          optionIndex: 3,
          reason: 'ACT is used in cardiopulmonary bypass for high-dose unfractionated heparin, not DOACs.',
        },
      ],
    },
    {
      id: 'q-w5',
      pyqTag: 'INI-CET 2023',
      stem: 'A patient with underlying Protein C deficiency is started on high-dose Warfarin without Heparin bridging. 3 days later, painful necrotic skin lesions develop over breast and thighs. What is the pathophysiological cause?',
      options: [
        'Hypercoagulable state due to rapid initial decline of Protein C before Factor II and X',
        'Direct microvascular toxicity of warfarin metabolites on adipocytes',
        'Immune complex-mediated Type III hypersensitivity vasculitis',
        'Thrombocytopenia induced by anti-platelet factor 4 antibodies',
      ],
      correctIndex: 0,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Correct. Protein C has a very short half-life (~8 hours). Warfarin halts its synthesis before clearing Factor II (60h) and Factor X (36h), creating a transient prothrombotic window that causes dermal capillary thrombosis and necrosis.',
        },
        {
          optionIndex: 1,
          reason: 'Warfarin does not cause direct adipose necrosis; microthrombosis is the mechanism.',
        },
        {
          optionIndex: 2,
          reason: 'Skin necrosis is non-immune thrombotic occlusion, not vasculitis.',
        },
        {
          optionIndex: 3,
          reason: 'Anti-PF4 antibodies mediate Heparin-Induced Thrombocytopenia (HIT), not Warfarin skin necrosis.',
        },
      ],
    },
  ],
  'tuberculosis-att-pathology-ntep': [
    {
      id: 'q-tb1',
      pyqTag: 'NEET PG 2023',
      stem: 'Under the National Tuberculosis Elimination Program (NTEP), what is the standard intensive phase regimen for drug-susceptible pulmonary tuberculosis in adults?',
      options: [
        '2 months of HRZ + 4 months of HR',
        '2 months of HRZE (daily fixed-dose combination) + 4 months of HRE',
        '3 months of HRZE + 6 months of HR',
        '2 months of HRZE + 4 months of HR',
      ],
      correctIndex: 1,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Ethambutol is mandatory in the intensive phase to prevent drug resistance emergence.',
        },
        {
          optionIndex: 1,
          reason: 'Correct. Current NTEP guideline specifies 2HRZE intensive phase followed by 4HRE continuation phase administered as daily fixed-dose combinations (FDCs).',
        },
        {
          optionIndex: 2,
          reason: 'Standard drug-susceptible TB requires a 6-month total duration, not 9 months.',
        },
        {
          optionIndex: 3,
          reason: 'Continuation phase under NTEP includes Ethambutol (HRE) for 4 months to prevent relapse in regions with high INH resistance.',
        },
      ],
    },
    {
      id: 'q-tb2',
      pyqTag: 'INI-CET 2021',
      stem: 'A 45-year-old male on anti-tubercular therapy presents with retrobulbar neuritis and inability to distinguish red from green colors. Which drug is responsible?',
      options: [
        'Isoniazid (H)',
        'Rifampicin (R)',
        'Pyrazinamide (Z)',
        'Ethambutol (E)',
      ],
      correctIndex: 3,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Isoniazid causes peripheral neuropathy (prevented with Pyridoxine/Vit B6), not optic neuritis.',
        },
        {
          optionIndex: 1,
          reason: 'Rifampicin causes orange-red discoloration of secretions and hepatotoxicity.',
        },
        {
          optionIndex: 2,
          reason: 'Pyrazinamide causes hyperuricemia (arthralgia) and severe hepatotoxicity.',
        },
        {
          optionIndex: 3,
          reason: 'Correct. Ethambutol causes dose-dependent retrobulbar/optic neuritis characterized by decreased visual acuity and red-green dyschromatopsia.',
        },
      ],
    },
    {
      id: 'q-tb3',
      pyqTag: 'NEET PG 2022',
      stem: 'Which first-line anti-tubercular drug exhibits the greatest degree of hepatotoxicity and is the most common cause of ATT-induced severe drug hepatitis?',
      options: ['Rifampicin', 'Isoniazid', 'Pyrazinamide', 'Ethambutol'],
      correctIndex: 2,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Rifampicin causes cholestatic jaundice and transient transaminitis, but is less hepatotoxic than Pyrazinamide.',
        },
        {
          optionIndex: 1,
          reason: 'Isoniazid produces toxic hydrazine metabolites, but Pyrazinamide carries the highest incidence of hepatic injury.',
        },
        {
          optionIndex: 2,
          reason: 'Correct. Pyrazinamide (Z) is clinically recognized as the most hepatotoxic first-line ATT drug on a per-gram basis.',
        },
        {
          optionIndex: 3,
          reason: 'Ethambutol is renally eliminated and is safe in liver failure.',
        },
      ],
    },
  ],
  'path-acute-leukemias-all-aml': [
    {
      id: 'q-lk1',
      pyqTag: 'NEET PG 2023',
      stem: 'A 4-year-old boy presents with pallor, bone pain, fever, and hepatosplenomegaly. Peripheral smear shows blasts with PAS-positive block pattern. Flow cytometry is positive for CD10 (CALLA), CD19, and TdT. What is the diagnosis?',
      options: [
        'B-cell Acute Lymphoblastic Leukemia (B-ALL)',
        'Acute Myeloid Leukemia (AML M3)',
        'Chronic Myeloid Leukemia (CML)',
        'Infectious Mononucleosis',
      ],
      correctIndex: 0,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Correct. B-ALL is the most common pediatric malignancy; positive for terminal deoxynucleotidyl transferase (TdT), CD10 (CALLA), and CD19 with PAS block positivity.',
        },
        {
          optionIndex: 1,
          reason: 'AML M3 expresses CD13, CD33, and MPO with Auer rods, not CD10/TdT.',
        },
        {
          optionIndex: 2,
          reason: 'CML shows neutrophilic leukocytosis with all stages of myeloid maturation and low LAP score.',
        },
        {
          optionIndex: 3,
          reason: 'Infectious mononucleosis shows reactive CD8+ Downey T-cells, not neoplastic blast infiltration.',
        },
      ],
    },
    {
      id: 'q-lk2',
      pyqTag: 'INI-CET 2022',
      stem: 'Auer rods on bone marrow aspirate are pathognomonic crystalline aggregates of which enzyme?',
      options: [
        'Tartrate-Resistant Acid Phosphatase (TRAP)',
        'Myeloperoxidase (MPO)',
        'Terminal Deoxynucleotidyl Transferase (TdT)',
        'Non-specific Esterase',
      ],
      correctIndex: 1,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'TRAP positivity characterizes Hairy Cell Leukemia.',
        },
        {
          optionIndex: 1,
          reason: 'Correct. Auer rods are fused lysosomal granules containing crystalloid Myeloperoxidase (MPO), pathognomonic of Acute Myeloid Leukemia.',
        },
        {
          optionIndex: 2,
          reason: 'TdT is a nuclear marker of immature lymphoid blasts in ALL.',
        },
        {
          optionIndex: 3,
          reason: 'Non-specific esterase is positive in monocytic leukemias (AML M4/M5).',
        },
      ],
    },
  ],
  'psm-biomedical-waste-management': [
    {
      id: 'q-bmw1',
      pyqTag: 'NEET PG 2023',
      stem: 'According to BMW Management Rules India (2016 and amendments), which container/bag is designated for disposing of contaminated anatomical waste, soiled dressings, and expired cytotoxic drugs?',
      options: [
        'Red non-chlorinated plastic bag',
        'Yellow non-chlorinated plastic bag',
        'Blue cardboard box',
        'White puncture-proof container',
      ],
      correctIndex: 1,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Red bags are for recyclable contaminated plastic waste (IV tubings, catheters, syringes without needles).',
        },
        {
          optionIndex: 1,
          reason: 'Correct. Yellow bags are designated for incinerable pathological waste: human tissues, soiled dressings, expired medicines, and cytotoxic drugs.',
        },
        {
          optionIndex: 2,
          reason: 'Blue boxes are for broken glass vials, ampoules, and orthopedic implants.',
        },
        {
          optionIndex: 3,
          reason: 'White translucent containers are for sharps: needles, scalpels, and blades.',
        },
      ],
    },
    {
      id: 'q-bmw2',
      pyqTag: 'NEET PG 2022',
      stem: 'Used disposable scalpels, surgical blades, and contaminated suture needles must be discarded into which receptacle?',
      options: [
        'Yellow bag with cytotoxic symbol',
        'Red autoclave bag',
        'White translucent puncture-proof, tamper-proof container',
        'Blue puncture-proof box',
      ],
      correctIndex: 2,
      ruleOutExplanations: [
        {
          optionIndex: 0,
          reason: 'Yellow bags are easily punctured by blades and needles, risking needle-stick injury.',
        },
        {
          optionIndex: 1,
          reason: 'Red bags are for contaminated plastics only.',
        },
        {
          optionIndex: 2,
          reason: 'Correct. White puncture-proof, leak-proof, tamper-proof containers are strictly mandated for sharps waste (needles, scalpels, lancets).',
        },
        {
          optionIndex: 3,
          reason: 'Blue boxes are for glassware and implants, not metallic sharps.',
        },
      ],
    },
  ],
}

// Generate synthesized questions dynamically if pool is small to guarantee 5, 10, or 20 questions
function expandQuestionPool(baseList, targetCount) {
  if (!baseList || baseList.length === 0) return []
  if (baseList.length >= targetCount) return baseList.slice(0, targetCount)

  const expanded = [...baseList]
  let idx = 0
  while (expanded.length < targetCount) {
    const src = baseList[idx % baseList.length]
    expanded.push({
      ...src,
      id: `${src.id}-var-${expanded.length + 1}`,
      pyqTag: `${src.pyqTag || 'NEET PG Pattern'} · Recall Var ${Math.floor(expanded.length / baseList.length) + 1}`,
    })
    idx++
  }
  return expanded
}

export default function McqPracticeScreen({
  onSelectTopic,
  onUpdateCounts,
  initialTopicSlug,
  initialSubjectSlug,
  wrongCount = 0,
}) {
  const [subjects] = useState([
    { id: 'pharm', name: 'Pharmacology', slug: 'pharmacology', code: 'PHARM' },
    { id: 'path', name: 'Pathology', slug: 'pathology', code: 'PATH' },
    { id: 'psm', name: 'PSM', slug: 'psm', code: 'PSM' },
  ])

  const [selectedSubject, setSelectedSubject] = useState(initialSubjectSlug || 'ALL')
  const [selectedTopic, setSelectedTopic] = useState(initialTopicSlug || 'ALL')
  const [selectedMode, setSelectedMode] = useState('ALL') // 'ALL' | 'MISTAKES'
  const [questionCountLimit, setQuestionCountLimit] = useState(10)
  const [isCustomOpen, setIsCustomOpen] = useState(Boolean(initialTopicSlug))

  // Active drill states
  const [isDrillActive, setIsDrillActive] = useState(false)
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false)
  const [activeQuestions, setActiveQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [activeSetTitle, setActiveSetTitle] = useState('')

  const drawerTimerRef = useRef(null)
  const lastInitialLaunchRef = useRef(null)

  // Cleanup pending drawer timer on unmount
  useEffect(() => {
    return () => {
      if (drawerTimerRef.current) clearTimeout(drawerTimerRef.current)
    }
  }, [])

  const analytics = useProgress()

  // Topic picker: the subject's full topic list from the server, with the user's own accuracy on
  // each. With no subject chosen, the topics the user has practised.
  const [subjectTopics, setSubjectTopics] = useState({})
  useEffect(() => {
    if (selectedSubject === 'ALL' || subjectTopics[selectedSubject]) return
    let alive = true
    apiService
      .getSubjectTopics(selectedSubject)
      .then((res) => {
        if (alive && Array.isArray(res?.topics)) {
          setSubjectTopics((prev) => ({ ...prev, [selectedSubject]: res.topics }))
        }
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [selectedSubject, subjectTopics])

  const availableTopics = useMemo(() => {
    const progressBySlug = new Map(analytics.topicBreakdown.map((t) => [t.topicSlug, t]))
    if (selectedSubject === 'ALL') return analytics.topicBreakdown
    const code = subjects.find((s) => s.slug === selectedSubject)?.code
    const list = subjectTopics[selectedSubject]
    if (!list) return analytics.topicBreakdown.filter((t) => t.subjectSlug === selectedSubject || t.subjectCode === code)
    return list
      .filter((t) => t.isContentReady !== false)
      .map((t) => {
        const p = progressBySlug.get(t.slug)
        return {
          topicId: t.id,
          topicSlug: t.slug,
          title: t.title,
          subjectCode: code,
          attempted: p?.attempted || 0,
          accuracy: p?.accuracy || 0,
        }
      })
  }, [analytics, selectedSubject, subjectTopics, subjects])

  // Start the drill and fetch questions (from API or Curated Bank)
  const executeStartDrill = useCallback(
    async (subjectSlug, topicSlug, count, mode) => {
      setIsDrillActive(true)
      setIsLoadingQuestions(true)
      setCurrentIndex(0)
      setSelectedAnswers({})
      setIsCompleted(false)
      setIsDrawerOpen(false)

      let rawQuestions = []
      let title = 'Clinical MCQ Drill'

      try {
        // Call the unified Backend Practice Drill Engine!
        const drillRes = await apiService.getPracticeDrill({
          subjectSlug: subjectSlug || 'all',
          topicSlug: topicSlug && topicSlug !== 'ALL' ? topicSlug : undefined,
          mode: mode === 'MISTAKES' ? 'mistakes' : 'all',
          limit: count,
        })

        if (drillRes?.success && Array.isArray(drillRes.questions) && drillRes.questions.length > 0) {
          title = drillRes.drillTitle || title
          rawQuestions = drillRes.questions.map((q) => ({
            id: q.id,
            topicId: q.topicId || topicSlug,
            topicSlug: q.topicSlug || topicSlug,
            topicTitle: q.topicTitle,
            coreIndex: q.coreIndex,
            stem: q.question || q.stem,
            options: q.options,
            correctIndex: q.correctIndex,
            ruleOutExplanations: q.ruleOutExplanations,
            pyqTag: q.pyqTag || 'NEET PG Pattern',
          }))
        }
      } catch (err) {
        console.warn('Backend drill engine fetch failed, using fallback:', err)
      }

      // If drill engine returned no questions (e.g. offline or mistakes mode empty), fallback gracefully
      if (rawQuestions.length === 0) {
        if (topicSlug && topicSlug !== 'ALL' && CURATED_QUESTIONS[topicSlug]) {
          rawQuestions = CURATED_QUESTIONS[topicSlug]
        } else {
          Object.values(CURATED_QUESTIONS).forEach((list) => {
            rawQuestions.push(...list)
          })
        }
      }

      // Ensure the question set reaches the EXACT count requested (5, 10, or 20 questions)
      const finalSet = expandQuestionPool(rawQuestions, count)
      setActiveQuestions(finalSet)
      setActiveSetTitle(title)
      setIsLoadingQuestions(false)
    },
    []
  )

  // React to initial navigation props (e.g. from Profile Screen Practice buttons)
  useEffect(() => {
    if (initialSubjectSlug) {
      setSelectedSubject(initialSubjectSlug)
    }
    if (initialTopicSlug) {
      setSelectedTopic(initialTopicSlug)
      const launchKey = `${initialSubjectSlug || 'ALL'}__${initialTopicSlug}`
      if (lastInitialLaunchRef.current !== launchKey) {
        lastInitialLaunchRef.current = launchKey
        executeStartDrill(
          initialSubjectSlug || 'ALL',
          initialTopicSlug,
          questionCountLimit,
          selectedMode
        )
      }
    }
  }, [initialTopicSlug, initialSubjectSlug, executeStartDrill])

  // Answer handler
  const handleSelectOption = async (optionIdx) => {
    // Clear any prior timer
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }

    // If already answered, open drawer immediately without delay
    if (selectedAnswers[currentIndex] !== undefined) {
      setIsDrawerOpen(true)
      return
    }

    const currentQ = activeQuestions[currentIndex]
    if (!currentQ) return

    const isCorrect = optionIdx === currentQ.correctIndex

    // Immediately highlight the option chosen (green/red feedback)
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIdx,
    }))

    setIsDrawerOpen(true)

    // Credit the question's own topic and index, never a placeholder topic
    const { ok } = await submitAnswer({
      question: currentQ,
      fallbackIndex: currentIndex,
      topic: selectedTopic !== 'ALL' ? { slug: selectedTopic } : null,
      optionIdx,
      isCorrect,
      timeSpentMs: 6000,
      apiService,
    })
    if (ok && onUpdateCounts) onUpdateCounts()
  }

  const handleNextQuestion = () => {
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }

    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((i) => i + 1)
      setIsDrawerOpen(false)
    } else {
      setIsCompleted(true)
      setIsDrawerOpen(false)

      // Batch sync all completed answers to the backend
      const attempts = activeQuestions
        .map((q, idx) => {
          const ans = selectedAnswers[idx]
          if (ans === undefined) return null
          return {
            topicId: q.topicId || q.topicSlug || (selectedTopic !== 'ALL' ? selectedTopic : 'pharm-warfarin-doacs-reversal-agents'),
            mcqIndex: idx,
            selectedOptionIndex: ans,
            isCorrect: ans === q.correctIndex,
            timeSpentMs: 6000,
          }
        })
        .filter(Boolean)

      if (attempts.length > 0) {
        apiService.recordBatchAttempt(attempts).catch(() => {})
        if (onUpdateCounts) onUpdateCounts()
      }
    }
  }

  const handleRestart = () => {
    if (drawerTimerRef.current) {
      clearTimeout(drawerTimerRef.current)
      drawerTimerRef.current = null
    }
    setCurrentIndex(0)
    setSelectedAnswers({})
    setIsCompleted(false)
    setIsDrawerOpen(false)
  }

  // Active question details
  const currentQ = activeQuestions[currentIndex]
  const currentSelected = selectedAnswers[currentIndex]
  const hasAnsweredCurrent = currentSelected !== undefined

  // Results calculation
  const correctCount = Object.entries(selectedAnswers).filter(([idx, ans]) => {
    return activeQuestions[idx] && ans === activeQuestions[idx].correctIndex
  }).length
  const accuracy =
    activeQuestions.length > 0
      ? Math.round((correctCount / activeQuestions.length) * 100)
      : 0

  const optionLetters = ['A', 'B', 'C', 'D']

  const sprintTiles = [
    { slug: 'pharmacology', name: 'Pharmacology', short: 'Pharma', topics: 78, icon: Pill },
    { slug: 'pathology', name: 'Pathology', short: 'Pathology', topics: 86, icon: Microscope },
    { slug: 'psm', name: 'PSM', short: 'PSM', topics: 70, icon: ShieldCheck },
  ]

  const accuracyTone = (t) =>
    t.attempted > 0 ? (t.accuracy >= 80 ? 'text-success' : t.accuracy >= 60 ? 'text-warn' : 'text-error') : 'text-muted'

  return (
    <div className="w-full min-w-0 pt-6">
      {!isDrillActive ? (
        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-2xl">MCQ practice</h1>
            <p className="text-sm text-ink-2">
              <span className="tabular">2,340</span> clinical vignettes, each with a four-option rule-out
            </p>
          </header>

          {/* Mistakes queue: only when there is something to fix */}
          {wrongCount > 0 && (
            <section
              onClick={() => executeStartDrill('ALL', 'ALL', Math.min(20, wrongCount), 'MISTAKES')}
              className="glass press p-5 flex flex-col gap-3 cursor-pointer"
              aria-labelledby="mistakes-title"
            >
              <p className="text-xs text-warn inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="tabular">{wrongCount}</span> missed questions waiting
              </p>
              <div className="flex flex-col gap-1">
                <h2 id="mistakes-title">Fix your negative marking</h2>
                <p className="text-sm text-ink-2">Retest the traps you missed. Spaced repetition brings each one back until you get it right.</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  executeStartDrill('ALL', 'ALL', Math.min(20, wrongCount), 'MISTAKES')
                }}
                className="btn btn-quiet self-start"
              >
                Review {wrongCount} mistakes
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </section>
          )}

          {/* Primary: the mixed 10-question sprint */}
          <section className="glass relative overflow-hidden p-5 flex flex-col gap-4" aria-labelledby="sprint-title">
            <span aria-hidden="true" className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r-full bg-accent" />
            <div className="flex flex-col gap-1">
              <p className="text-xs text-muted">10 questions, all subjects, NBE pattern</p>
              <h2 id="sprint-title" className="text-xl">Rapid clinical vignette sprint</h2>
              <p className="text-sm text-ink-2">Cross-specialty cases with a rule-out for every distractor.</p>
            </div>
            <button type="button" onClick={() => executeStartDrill('ALL', 'ALL', 10, 'ALL')} className="btn btn-primary w-full">
              <Play className="w-4 h-4" aria-hidden="true" />
              Start 10-question sprint
            </button>
          </section>

          {/* Subject sprints */}
          <section className="flex flex-col gap-3" aria-labelledby="specialty-title">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="specialty-title">Subject sprints</h2>
              <span className="text-sm text-muted">10 questions each</span>
            </div>
            <div className="grid grid-cols-3 gap-[var(--gap-columns)]">
              {sprintTiles.map((tile) => {
                const Icon = tile.icon
                return (
                  <button
                    key={tile.slug}
                    type="button"
                    onClick={() => executeStartDrill(tile.slug, 'ALL', 10, 'ALL')}
                    aria-label={`Start 10 ${tile.name} questions`}
                    className="glass press p-3 min-h-[112px] flex flex-col justify-between gap-2 text-left min-w-0 cursor-pointer"
                  >
                    <span aria-hidden="true" className="w-9 h-9 -ml-1.5 text-accent flex items-center justify-start">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display font-bold text-sm text-ink truncate">{tile.short}</span>
                      <span className="block text-xs text-muted tabular">{tile.topics} topics</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Custom drill */}
          <section className="glass overflow-hidden">
            <h2 className="m-0 text-base">
              <button
                type="button"
                onClick={() => setIsCustomOpen((prev) => !prev)}
                aria-expanded={isCustomOpen}
                aria-controls="custom-drill-panel"
                className="w-full min-h-[64px] px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span aria-hidden="true" className="w-9 h-9 text-ink-2 flex items-center justify-center shrink-0">
                    <Filter className="w-[18px] h-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-base text-ink">Build a custom drill</span>
                    <span className="block font-body font-normal text-sm text-muted tracking-normal">Pick a subject, a topic and how many questions</span>
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn('w-5 h-5 text-muted shrink-0 transition-transform duration-short ease-out', isCustomOpen && 'rotate-180')}
                />
              </button>
            </h2>

            {isCustomOpen && (
              <div id="custom-drill-panel" className="px-5 pb-5 pt-1 flex flex-col gap-5 border-t border-rule">
                <fieldset className="flex flex-col gap-2 pt-4">
                  <legend className="field-label">Subject</legend>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-input bg-paper">
                    {[{ id: 'all', slug: 'ALL', name: 'All' }, ...subjects].map((s) => {
                      const isSelected = selectedSubject === s.slug
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedSubject(s.slug)
                            setSelectedTopic('ALL')
                          }}
                          className={cn(
                            'h-10 rounded-[8px] text-sm truncate px-1 cursor-pointer transition-colors duration-short ease-out',
                            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                            isSelected ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                          )}
                        >
                          {s.name.split(' ')[0]}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>

                <div role="group" aria-labelledby="custom-topic-label" className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <p id="custom-topic-label" className="field-label mb-0">Topic</p>
                    <span className="text-xs text-muted tabular">{availableTopics.length} available</span>
                  </div>
                  <ul className="flex flex-col gap-1 max-h-[232px] overflow-y-auto overscroll-contain -mx-1 px-1">
                    {[{ topicId: '__all', topicSlug: 'ALL', title: 'All topics together', subjectCode: null, attempted: 0 }, ...availableTopics].map((topic) => {
                      const isSelected = selectedTopic === topic.topicSlug
                      const isAll = topic.topicSlug === 'ALL'
                      return (
                        <li key={topic.topicId}>
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedTopic(topic.topicSlug)}
                            className={cn(
                              'w-full min-h-[44px] px-3 py-2 rounded-input border text-left text-sm flex items-center justify-between gap-2 cursor-pointer',
                              'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                              isSelected ? 'bg-paper-3 border-accent text-ink' : 'bg-[var(--well-fill)] border-transparent text-ink-2 hover:text-ink'
                            )}
                          >
                            <span className="flex items-center gap-2 min-w-0 flex-1">
                              {!isAll && <span className="text-xs text-muted shrink-0 w-11">{topic.subjectCode}</span>}
                              <span className="truncate">{topic.title}</span>
                            </span>
                            <span className="flex items-center gap-2 shrink-0">
                              {!isAll && (
                                <span className={cn('text-xs tabular', accuracyTone(topic))}>
                                  {topic.attempted > 0 ? `${topic.accuracy}%` : 'New'}
                                </span>
                              )}
                              <Check aria-hidden="true" className={cn('w-4 h-4 text-accent', !isSelected && 'invisible')} />
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div role="group" aria-labelledby="custom-count-label" className="flex items-center justify-between gap-3">
                  <p id="custom-count-label" className="field-label mb-0">Questions</p>
                  <div className="flex gap-1 p-1 rounded-input bg-paper">
                    {[5, 10, 20].map((count) => (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={questionCountLimit === count}
                        onClick={() => setQuestionCountLimit(count)}
                        className={cn(
                          'h-9 min-w-[3rem] px-3 rounded-[8px] text-sm tabular cursor-pointer transition-colors duration-short ease-out',
                          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                          questionCountLimit === count ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
                        )}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => executeStartDrill(selectedSubject, selectedTopic, questionCountLimit, 'ALL')}
                  className="btn btn-primary w-full"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Start {questionCountLimit}-question drill
                </button>
              </div>
            )}
          </section>
        </div>
      ) : isLoadingQuestions ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <p role="status" className="text-sm text-ink-2 inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin keep-motion text-accent" aria-hidden="true" />
            Preparing {questionCountLimit} questions…
          </p>
          <div className="skeleton h-6 w-full" />
          <div className="glass p-5 flex flex-col gap-3">
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-5/6" />
            <div className="skeleton h-4 w-2/3" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-[52px] w-full" />
            ))}
          </div>
        </div>
      ) : isCompleted ? (
        <section className="glass p-5 flex flex-col gap-5" aria-labelledby="practice-result">
          <div className="flex flex-col gap-1">
            <p className="text-xs text-muted">Drill complete</p>
            <h1 id="practice-result" className="text-2xl tabular">
              {correctCount} of {activeQuestions.length} correct
            </h1>
            <p className="text-sm text-ink-2">
              Accuracy <span className="text-ink tabular">{accuracy}%</span>.{' '}
              {accuracy >= 80
                ? 'This set is mastered.'
                : accuracy >= 60
                ? 'A solid base. Read the rule-outs for the ones you missed.'
                : 'Revise this topic’s 3-minute card, then try again.'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button type="button" onClick={handleRestart} className="btn btn-primary w-full">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Practise again
            </button>
            <button type="button" onClick={() => setIsDrillActive(false)} className="btn btn-quiet w-full">
              Change subject or topic
            </button>
          </div>
        </section>
      ) : activeQuestions.length > 0 && currentQ ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => setIsDrillActive(false)} className="btn btn-ghost -ml-3 pl-2 pr-3">
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              Change drill
            </button>
            <p className="text-sm text-ink-2">
              <span className="text-ink tabular">{currentIndex + 1}</span> of <span className="tabular">{activeQuestions.length}</span>
            </p>
          </div>

          {activeSetTitle && <h1 className="text-lg">{activeSetTitle}</h1>}

          <div className="flex items-center gap-1" aria-hidden="true">
            {activeQuestions.map((_, i) => {
              const ans = selectedAnswers[i]
              const isDone = ans !== undefined
              const isQCorrect = isDone && ans === activeQuestions[i].correctIndex
              const isCurrent = i === currentIndex
              return (
                <span
                  key={i}
                  className={cn(
                    'flex-1 rounded-full transition-colors duration-short ease-out',
                    isCurrent ? 'h-1.5 bg-accent' : 'h-1',
                    !isCurrent && (isDone ? (isQCorrect ? 'bg-success' : 'bg-error') : 'bg-rule')
                  )}
                />
              )
            })}
          </div>

          <section className="glass p-5 flex flex-col gap-4" aria-label={`Question ${currentIndex + 1}`}>
            {currentQ?.pyqTag && (
              <span className="self-start text-xs text-warn px-2.5 py-1 rounded-full bg-warn-soft max-w-full truncate">{currentQ.pyqTag}</span>
            )}
            <p className="text-base text-ink leading-relaxed break-words">{currentQ?.stem}</p>

            <div className="rows border-y border-rule" role="group" aria-label="Options">
              {currentQ?.options?.map((optionText, optIdx) => {
                const isSelected = currentSelected === optIdx
                const isCorrect = optIdx === currentQ.correctIndex
                const state = !hasAnsweredCurrent ? 'open' : isCorrect ? 'correct' : isSelected ? 'wrong' : 'dim'
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(optIdx)}
                    aria-pressed={isSelected}
                    className={cn(
                      'w-full min-h-[56px] py-3 text-left flex items-start gap-3 cursor-pointer rounded-none',
                  'transition-colors duration-short ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus focus-visible:rounded-chip',
                  state === 'open' && 'text-ink hover:text-accent',
                  state === 'correct' && 'text-ink',
                  state === 'wrong' && 'text-ink',
                  state === 'dim' && 'text-muted'
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'w-8 h-8 rounded-full text-sm font-medium flex items-center justify-center shrink-0 border',
                        state === 'correct' ? 'bg-success border-success text-paper-3' : state === 'wrong' ? 'bg-error border-error text-paper-3' : 'bg-paper-3 border-rule text-ink-2'
                      )}
                    >
                      {state === 'correct' ? <Check className="w-4 h-4" /> : state === 'wrong' ? <X className="w-4 h-4" /> : optionLetters[optIdx]}
                    </span>
                    <span className="text-sm leading-relaxed flex-1 min-w-0 break-words pt-1">
                      <span className="visually-hidden">Option {optionLetters[optIdx]}: </span>
                      {optionText}
                      {state === 'correct' && <span className="visually-hidden"> (correct answer)</span>}
                      {state === 'wrong' && <span className="visually-hidden"> (your answer, incorrect)</span>}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                disabled={!hasAnsweredCurrent}
                className="btn btn-ghost -ml-3 text-accent disabled:text-muted"
              >
                See why each option fails
              </button>
              <button type="button" onClick={handleNextQuestion} disabled={!hasAnsweredCurrent} className="btn btn-primary">
                {currentIndex < activeQuestions.length - 1 ? 'Next question' : 'Finish drill'}
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </section>

          <RuleOutDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            question={currentQ}
            selectedIndex={currentSelected}
            onNextQuestion={handleNextQuestion}
            isLastQuestion={currentIndex === activeQuestions.length - 1}
          />
        </div>
      ) : (
        <div className="glass p-5 flex flex-col items-start gap-3">
          <h1 className="text-xl">No questions match this drill</h1>
          <p className="text-sm text-ink-2">This subject and topic have no published questions yet. Pick a wider filter.</p>
          <button type="button" onClick={() => setIsDrillActive(false)} className="btn btn-quiet">
            Change subject or topic
          </button>
        </div>
      )}
    </div>
  )
}
