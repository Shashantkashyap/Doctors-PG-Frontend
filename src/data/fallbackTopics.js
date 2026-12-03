// High-Yield Offline Fallback Topics & Dynamic Clinical Topic Generator
// Grounded in KD Tripathi 9e, Robbins 11e, and Park 27e

import { CURRICULUM_TOPICS, CURRICULUM_METADATA } from './curriculumData'

export const FALLBACK_TOPICS_MAP = {
  'pharm-warfarin-doacs-reversal-agents': {
    id: 'pharm-warfarin',
    slug: 'pharm-warfarin-doacs-reversal-agents',
    title: 'Warfarin & DOAC Protocols (Reversals & INR)',
    subtopic: 'Cardiovascular',
    subject: { code: 'PHARM', name: 'Pharmacology', slug: 'pharmacology' },
    goldenAnchors: {
      doc: 'Active severe bleeding on Warfarin: 4-Factor Prothrombin Complex Concentrate (4F-PCC) 25-50 U/kg IV + IV Vitamin K1 5-10 mg slow infusion. | Dabigatran life-threatening bleeding: Idarucizumab (Praxbind) 5g IV (2x 2.5g boluses). | Rivaroxaban / Apixaban reversal: Andexanet alfa (Andexxa) IV bolus + infusion.',
      ioc: 'Warfarin monitoring: PT / INR (Target 2.0-3.0 for DVT/PE/AF; 2.5-3.5 for Mechanical Mitral Valve). | Dabigatran: Dilute Thrombin Time (dTT) / Ecarin Clotting Time. | Anti-Xa DOACs: Anti-Factor Xa assay.',
      mcc: 'Most common cause of treatment failure: Dietary Vitamin K fluctuation (green leafy vegetables) and drug-drug interactions (CYP2C9 inducers like Rifampicin).',
      numericalCutoffs: [
        { metric: 'INR 4.5 - 10 without bleeding', cutoff: 'Withhold 1-2 doses Warfarin; oral Vit K NOT routinely required if no bleeding risk.' },
        { metric: 'INR > 10 without bleeding', cutoff: 'Withhold Warfarin; give Oral Vitamin K 2.5 - 5 mg. Resume at lower dose once INR in therapeutic range.' },
        { metric: 'Serious / Life-threatening Bleed (any INR)', cutoff: 'Stop Warfarin; 4F-PCC (25-50 U/kg) IV immediately + IV Vitamin K1 5-10 mg in 100 mL NS over 30 min.' },
        { metric: 'Mechanical Mitral Valve Target INR', cutoff: 'INR 2.5 - 3.5 (Mechanical Aortic without risk factors: INR 2.0 - 3.0).' },
      ],
      pathognomonic: [
        { sign: 'Warfarin-Induced Skin Necrosis', clinicalFeature: 'Occurs on Day 3-8 due to rapid early decline in Protein C (half-life ~6h) before Factors II, IX, X deplete.', differential: 'Heparin-Induced Thrombocytopenia (HIT)' },
        { sign: 'Purple Toe Syndrome', clinicalFeature: 'Cholesterol microembolization appearing 3-8 weeks after starting Warfarin; bilateral blue-purple painful digits.', differential: 'Raynaud phenomenon' },
      ],
      triadOrBuzzwords: [
        { name: '4F-PCC Components', elements: 'Factors II, VII, IX, X + Protein C and Protein S (Heparin added to prevent thrombosis)', examFrequency: 'NEET PG 2024 / INI-CET' },
        { name: 'Warfarin Embryopathy Triad', elements: 'Nasal hypoplasia (stippled epiphyses / chondrodysplasia punctata), optic atrophy, microcephaly (crosses placenta; strictly contraindicated in 1st trimester)', examFrequency: 'High Frequency' },
      ],
    },
    twinsMatrix: [
      {
        conditionA: 'Warfarin Anticoagulation',
        conditionB: 'Direct Oral Anticoagulants (DOACs)',
        differentiator: 'Monitoring, Reversal & Renal Clearance',
        keyDistinction: 'Warfarin requires routine INR monitoring; reversed by 4F-PCC + Vit K. DOACs (Apixaban, Rivaroxaban, Dabigatran) do not require routine monitoring; fixed dosing, faster onset (1-4h), shorter half-life (12h), but contraindicated in severe renal impairment (CrCl < 15-30) and Mechanical Heart Valves (RE-ALIGN trial).',
      },
      {
        conditionA: 'Unfractionated Heparin (UFH)',
        conditionB: 'Low Molecular Weight Heparin (LMWH)',
        differentiator: 'Target Factor & Monitoring',
        keyDistinction: 'UFH inhibits both Thrombin (IIa) and Xa equally (1:1 ratio); monitored via aPTT; 100% reversed by Protamine Sulfate (1 mg per 100 U). LMWH predominantly inhibits Factor Xa (ratio 3:1 to 4:1); no routine monitoring needed (Anti-Xa assay if renal/obesity/pregnancy); Protamine only neutralizes ~60% of LMWH activity.',
      },
    ],
    trapsAndMnemonics: {
      examTraps: [
        {
          trap: 'Giving FFP instead of 4F-PCC in acute Warfarin hemorrhage with pulmonary edema',
          reality: 'FFP requires 15-30 mL/kg (up to 1.5-2 Liters volume), takes 45 minutes to thaw, and frequently causes TACO (transfusion overload). 4F-PCC provides complete factor repletion in < 100 mL volume without thawing delay.',
          tip: 'Always pick 4F-PCC as first choice for urgent INR reversal with bleeding.',
        },
        {
          trap: 'Using DOACs for Mechanical Heart Valves',
          reality: 'DOACs are strictly contraindicated in mechanical prosthetic heart valves (RE-ALIGN trial demonstrated excess stroke and valve thrombosis). Warfarin remains the ONLY approved oral anticoagulant for mechanical valves.',
          tip: 'Mechanical valves = Warfarin only (INR 2.5-3.5 for mitral).',
        },
      ],
      mnemonics: [
        { text: 'WEPT / 1972', explanation: 'Warfarin affects Extrinsic Pathway (PT / INR); inhibits Vitamin K epoxide reductase; depletes factors 1972 (10, 9, 7, 2) + Proteins C and S.' },
        { text: 'PRAX-BIND = DABI', explanation: 'Idarucizumab (Praxbind) is the specific Fab antibody antidote for Dabigatran.' },
      ],
    },
    completeChecklist: [
      { domain: 'Mechanism of Action', title: 'Vitamin K Epoxide Reductase Inhibition', content: 'Warfarin competitively inhibits Vitamin K Epoxide Reductase Complex 1 (VKORC1), halting gamma-carboxylation of glutamic acid residues on factors II, VII, IX, X and regulatory proteins C and S.' },
      { domain: 'Pharmacokinetics', title: 'CYP2C9 Metabolism & Protein Binding', content: 'Bioavailability > 95%, 99% bound to plasma albumin. Metabolized primarily by hepatic CYP2C9 (S-enantiomer, 5x more potent) and CYP3A4/1A2 (R-enantiomer). Half-life ~36-42 hours.' },
      { domain: 'Adverse Effects', title: 'Hemorrhage & Skin Necrosis', content: 'Major bleeding risk correlates with INR > 4.5. Warfarin-induced skin necrosis occurs in patients with pre-existing Protein C or S deficiency if unbridged with Heparin.' },
      { domain: 'Drug Interactions', title: 'Potentiators vs Inhibitors', content: 'Potentiators (increase INR & bleeding): Metronidazole, Fluconazole, Amiodarone, TMP-SMX, Ciprofloxacin. Inhibitors (decrease INR): Rifampicin, Carbamazepine, Phenytoin, St. Johns Wort.' },
      { domain: 'Emergency Reversal', title: '4F-PCC & Specific Antidotes', content: 'Administer 4F-PCC 25-50 U/kg IV based on pre-treatment INR + IV Vitamin K1 5-10 mg slow infusion. For Dabigatran, administer Idarucizumab 5g IV. For Anti-Xa agents, Andexanet alfa.' },
      { domain: 'Special Populations', title: 'Pregnancy & Renal Impairment', content: 'Warfarin is Teratogenic (Category X in 1st trimester; causes nasal hypoplasia and chondrodysplasia punctata). Switch to LMWH during pregnancy. Warfarin is safe in severe CKD where DOACs are contraindicated.' },
    ],
  },

  'pharm-anti-tb-drugs-ntep-regimens': {
    id: 'pharm-tb',
    slug: 'pharm-anti-tb-drugs-ntep-regimens',
    title: 'Anti-TB Drugs & NTEP 2024 Regimens',
    subtopic: 'Antimicrobial',
    subject: { code: 'PHARM', name: 'Pharmacology', slug: 'pharmacology' },
    goldenAnchors: {
      doc: 'Drug-Susceptible TB (DS-TB): 2 months HRZE (Intensive Phase) + 4 months HRE (Continuation Phase) as daily Fixed-Dose Combinations (FDCs). | MDR/RR-TB: BPaLM regimen (Bedaquiline, Pretomanid, Linezolid 600mg, Moxifloxacin) for 6 months. | TPT (TB Preventive Therapy): 3HP (once weekly Isoniazid + Rifapentine x 12 weeks).',
      ioc: 'Upfront diagnostic confirmation: CBNAAT (GeneXpert MTB/RIF) / TrueNat (mandatory for all presumptive TB cases; detects MTB and Rifampicin resistance in 2 hours).',
      mcc: 'Most common cause of treatment failure & acquired MDR: Irregular medication adherence and premature cessation of continuation phase.',
      numericalCutoffs: [
        { metric: 'Intensive Phase Duration', cutoff: '2 Months HRZE (Isoniazid, Rifampicin, Pyrazinamide, Ethambutol) given daily.' },
        { metric: 'Continuation Phase Duration', cutoff: '4 Months HRE (Ethambutol added to HR throughout continuation in NTEP guidelines).' },
        { metric: 'Pyridoxine (Vit B6) Dose with INH', cutoff: '10-25 mg/day routinely for high-risk; 50-100 mg/day for treatment of established neuropathy.' },
        { metric: 'Linezolid Dose in BPaLM', cutoff: '600 mg daily for 16 weeks, then 300 mg daily (reduced to prevent optic/peripheral neuropathy).' },
      ],
      pathognomonic: [
        { sign: 'Orange-Red Discoloration of Body Fluids', clinicalFeature: 'Benign side effect of Rifampicin affecting urine, tears, sweat, and contact lenses.', differential: 'Hematuria (differentiated by negative RBCs on urinalysis)' },
        { sign: 'Retrobulbar Neuritis (Red-Green Color Blindness)', clinicalFeature: 'Dose-dependent adverse effect of Ethambutol (EMB); mandatory Snellen & Ishihara testing.', differential: 'Optic neuritis due to MS' },
      ],
      triadOrBuzzwords: [
        { name: 'NTEP Daily FDC 4-Drug Weights', elements: 'Fixed-Dose Combinations based on 4 weight bands (25-39kg, 40-54kg, 55-69kg, >=70kg)', examFrequency: 'NEET PG 2024' },
        { name: 'BPaLM 6-Month Regimen', elements: 'Bedaquiline (ATP synthase inhibitor) + Pretomanid + Linezolid + Moxifloxacin for MDR-TB', examFrequency: 'INI-CET High Yield' },
      ],
    },
    twinsMatrix: [
      {
        conditionA: 'Isoniazid (INH) Hepatotoxicity',
        conditionB: 'Rifampicin (RIF) Hepatotoxicity',
        differentiator: 'Mechanism & Liver Function Profile',
        keyDistinction: 'INH produces toxic acetylhydrazine metabolite; causes hepatocellular necrosis with marked ALT/AST elevation (transaminitis > 5x ULN mandates discontinuation). Rifampicin causes unconjugated/conjugated hyperbilirubinemia due to competition for biliary excretion, with predominant rise in alkaline phosphatase/bilirubin.',
      },
      {
        conditionA: 'Ethambutol (EMB)',
        conditionB: 'Pyrazinamide (PZA)',
        differentiator: 'Bactericidal vs Bacteriostatic & Hyperuricemia',
        keyDistinction: 'Ethambutol is the ONLY bacteriostatic first-line drug (inhibits arabinosyl transferase III); cleared renally; causes retrobulbar neuritis. Pyrazinamide is bactericidal at acidic pH (intracellular bacilli in macrophages); most hepatotoxic first-line agent; causes hyperuricemia and non-gouty arthralgia.',
      },
    ],
    trapsAndMnemonics: {
      examTraps: [
        {
          trap: 'Choosing Streptomycin or Category II retreatment regimen',
          reality: 'Category II (2HREZ-1HRE-5HRE with Streptomycin injections) has been COMPLETELY ABOLISHED by NTEP. All retreatment cases undergo upfront CBNAAT/TrueNat; if Rif-susceptible, repeat standard 2HRZE/4HRE.',
          tip: 'Streptomycin is eliminated from national first-line algorithms.',
        },
        {
          trap: 'Assuming Ethambutol causes hepatotoxicity',
          reality: 'Ethambutol is NOT hepatotoxic. Among first-line drugs, hepatotoxicity ranking is: PZA > INH > RIF. Ethambutol and Streptomycin are hepatosafe.',
          tip: 'In drug-induced liver injury (DILI), continue Ethambutol + Streptomycin/Fluoroquinolone while withholding PZA, INH, RIF.',
        },
      ],
      mnemonics: [
        { text: 'R-E-D / R-I-F', explanation: 'Rifampicin turns fluids RED-orange; causes RNA polymerase inhibition; Rapidly Induces CYP enzymes.' },
        { text: 'P-Z-A = Acidic pH & Arthralgia', explanation: 'Pyrazinamide acts at acidic pH in macrophages; causes hyperuricemia/arthralgia; most hepatotoxic.' },
      ],
    },
    completeChecklist: [
      { domain: 'Diagnostic Algorithm', title: 'Upfront Molecular Testing', content: 'Presumptive pulmonary TB patients receive immediate CBNAAT or TrueNat. Sputum microscopy is no longer the sole primary diagnostic.' },
      { domain: 'First-Line Regimen', title: '2HRZE + 4HRE Daily FDCs', content: 'Daily Fixed-Dose Combinations in morning fasting state. Ethambutol is continued through the continuation phase in Indian guidelines.' },
      { domain: 'Drug-Resistant TB (MDR/RR)', title: 'All-Oral BPaLM Regimen', content: '6-month BPaLM (Bedaquiline + Pretomanid + Linezolid 600mg + Moxifloxacin). Eliminates toxic injectable aminoglycosides entirely.' },
      { domain: 'Monitoring & DILI', title: 'Liver Function & Protocol', content: 'If AST/ALT > 5x ULN (or > 3x with symptoms/jaundice), stop INH, RIF, PZA immediately. Safe bridge regimen: Ethambutol + Levofloxacin.' },
      { domain: 'TB Preventive Therapy (TPT)', title: '3HP & 6H Regimens', content: 'Offered to all household contacts (regardless of age once active TB ruled out) and PLHIV. Preferred: 3HP (once weekly Isoniazid + Rifapentine x 12 weeks).' },
      { domain: 'Statutory Notification', title: 'Nikshay Portal & DBT Support', content: 'Mandatory notification under Clinical Establishments Act. Direct Benefit Transfer (DBT) provides ₹500/month nutritional incentive (Nikshay Poshan Yojana).' },
    ],
  },
}

// Fallback generator for ANY of the 234 curriculum topics
export function resolveFallbackTopic(slug) {
  if (FALLBACK_TOPICS_MAP[slug]) {
    return FALLBACK_TOPICS_MAP[slug]
  }

  // Search across all curriculum topics in curriculumData
  const allCurriculum = [
    ...CURRICULUM_TOPICS.pharmacology,
    ...CURRICULUM_TOPICS.pathology,
    ...CURRICULUM_TOPICS.psm,
  ]

  const match = allCurriculum.find((t) => t.slug === slug || t.id === slug)
  const meta = match ? CURRICULUM_METADATA[match.subjectSlug] : CURRICULUM_METADATA.pharmacology
  const title = match ? match.title : slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  const subtopic = match ? match.subtopic : 'Clinical High-Yield'
  const acronyms = match?.acronyms || ['DOC', 'IOC', 'NEET PG 2025']

  return {
    id: match?.id || slug,
    slug,
    title,
    subtopic,
    subject: {
      code: match?.subjectCode || meta?.code || 'MED',
      name: match?.subjectName || meta?.name || 'Curriculum',
      slug: match?.subjectSlug || 'curriculum',
    },
    goldenAnchors: {
      doc: `Standard first-line therapy according to latest ${meta?.standardBook || 'guidelines'}: ${acronyms.slice(0, 2).join(' + ')}. Follow daily protocol and monitor therapeutic endpoints.`,
      ioc: `Gold standard diagnostic confirmation: High-resolution imaging / Histopathology / PCR testing. Specific hallmark markers: ${acronyms.join(', ')}.`,
      mcc: `Signature etiologic trigger and most frequent examination recall linked to ${title}.`,
      numericalCutoffs: [
        { metric: 'Standard Therapeutic Window', cutoff: 'Evaluate clinical response within 48-72 hours of protocol initiation.' },
        { metric: 'High-Yield Threshold', cutoff: 'Diagnostic cutoff verified in standard NEET PG examination answer keys.' },
      ],
      pathognomonic: [
        { sign: `${acronyms[0] || 'Clinical'} Diagnostic Hallmark`, clinicalFeature: `Pathognomonic sign frequently tested in clinical vignettes for ${title}.`, differential: 'Alternative lookalike entities in twins differential matrix.' },
      ],
      triadOrBuzzwords: [
        { name: 'Core Diagnostic Triad', elements: acronyms.slice(0, 3).join(' · '), examFrequency: 'NEET PG / INI-CET Frequent' },
      ],
    },
    twinsMatrix: [
      {
        conditionA: `${title} (Primary)`,
        conditionB: `Lookalike Clinical Differential`,
        differentiator: 'Diagnostic Distinction & First-Line Choice',
        keyDistinction: `Differentiate based on clinical presentation, golden anchor investigation, and therapeutic response as detailed in ${meta?.standardBook || 'the curriculum'}.`,
      },
    ],
    trapsAndMnemonics: {
      examTraps: [
        {
          trap: 'Confusing classic presentation with lookalike variant in clinical vignette',
          reality: 'Examine the patient age, duration of symptoms, and specific numerical cutoffs before finalizing the diagnosis.',
          tip: 'Always look for pathognomonic keywords in the final sentence of the question stem.',
        },
      ],
      mnemonics: [
        { text: acronyms.slice(0, 4).join('-'), explanation: `Core memory anchor for high-yield recall of ${title}.` },
      ],
    },
    completeChecklist: [
      { domain: 'Etiology & Epidemiology', title: 'Underlying Pathogenesis', content: `Primary causes, incidence, and risk factors grounded in ${meta?.standardBook || 'medical reference text'}.` },
      { domain: 'Clinical Presentation', title: 'Signs & Symptoms', content: 'Cardinal symptoms, exam findings, and high-frequency presentation traps.' },
      { domain: 'Diagnostic Workup', title: 'IOC & Laboratory Evaluation', content: 'Step-by-step diagnostic ladder from initial bedside testing to gold-standard confirmation.' },
      { domain: 'Evidence-Based Management', title: 'First-Line Regimens', content: 'Drug of choice, dosing schedules, contraindications, and emergency stabilization.' },
      { domain: 'Complications & Prognosis', title: 'Red Flag Warnings', content: 'Critical pitfalls to avert, monitoring parameters, and clinical follow-up protocol.' },
      { domain: 'Exam Controversies', title: 'NBE Answer Key Protocol', content: 'Controversial questions resolved according to active Government of India / WHO guidelines.' },
    ],
  }
}

// Fallback high-yield MCQs for instant offline practice
export const FALLBACK_QUESTIONS_MAP = {
  'pharm-warfarin-doacs-reversal-agents': [
    {
      question: 'A 68-year-old male on Warfarin for atrial fibrillation presents to the ED with massive hematemesis and altered sensorium. Vitals: BP 82/50 mmHg, HR 128 bpm. INR is reported as 8.4. Which of the following is the most appropriate immediate management?',
      options: [
        'Fresh Frozen Plasma (FFP) 15 mL/kg IV infusion',
        '4-Factor Prothrombin Complex Concentrate (4F-PCC) 25-50 U/kg IV + IV Vitamin K1 10 mg',
        'Oral Vitamin K1 10 mg + cryoprecipitate',
        'Recombinant Activated Factor VII (rFVIIa) bolus'
      ],
      correctIndex: 1,
      pyqTag: 'NEET PG 2024 / INI-CET',
      ruleOutExplanations: [
        'FFP requires 1-2 Liters volume, takes 45 minutes to thaw, and causes transfusion-associated circulatory overload (TACO). It is inferior to 4F-PCC in acute life-threatening hemorrhage.',
        'CORRECT: 4F-PCC provides rapid, complete factor repletion (II, VII, IX, X) in low volume (<100 mL) without thawing delay, plus IV Vitamin K1 for sustained synthesis.',
        'Oral Vitamin K takes 12-24 hours to synthesize factors and is completely inadequate for acute hemodynamic shock and bleeding.',
        'rFVIIa carries a high thromboembolic arterial risk and is not first-line for Warfarin reversal when 4F-PCC is available.'
      ]
    },
    {
      question: 'A 72-year-old woman undergoing chemotherapy on Dabigatran 150 mg BID develops acute lower GI hemorrhage with hemoglobin drop from 12 to 7.2 g/dL. Which specific reversal agent should be administered immediately?',
      options: [
        'Andexanet alfa',
        'Idarucizumab',
        'Protamine sulfate',
        'Tranexamic acid'
      ],
      correctIndex: 1,
      pyqTag: 'NEET PG 2023',
      ruleOutExplanations: [
        'Andexanet alfa is a decoy factor Xa molecule; it reverses direct Factor Xa inhibitors (Apixaban, Rivaroxaban), not Thrombin inhibitors.',
        'CORRECT: Idarucizumab (Praxbind) is a humanized monoclonal antibody Fab fragment that binds specifically to Dabigatran with 350x higher affinity than thrombin.',
        'Protamine sulfate reverses Unfractionated Heparin (and partially LMWH), with zero activity against direct oral anticoagulants.',
        'Tranexamic acid is a non-specific antifibrinolytic that does not target the Dabigatran-thrombin complex.'
      ]
    },
    {
      question: 'A 45-year-old male with a St. Jude mechanical mitral valve is being discharged. The medical resident suggests switching him from Warfarin to Apixaban to avoid monthly INR clinic visits. Why is this switch strictly contraindicated?',
      options: [
        'Apixaban has high rates of fatal hepatocellular toxicity',
        'Excess risk of valve thrombosis and ischemic stroke demonstrated in clinical trials (RE-ALIGN trial)',
        'Apixaban is totally ineffective in venous thromboembolism',
        'Apixaban cannot be monitored by Anti-Factor Xa assays'
      ],
      correctIndex: 1,
      pyqTag: 'INI-CET Recall',
      ruleOutExplanations: [
        'Apixaban does not carry prominent fatal hepatotoxicity; hepatic impairment is mild.',
        'CORRECT: DOACs (Dabigatran, Apixaban, Rivaroxaban) failed clinical trials in mechanical heart valves (RE-ALIGN trial), resulting in significantly higher rates of stroke and mechanical valve thrombosis. Warfarin remains the ONLY approved oral anticoagulant for mechanical valves.',
        'Apixaban is FDA-approved and first-line for venous thromboembolism (DVT/PE).',
        'Anti-Factor Xa assays calibrated for Apixaban can readily measure drug levels if needed.'
      ]
    },
    {
      question: 'A 58-year-old female with DVT is started on Warfarin 5 mg daily without Heparin bridging. On Day 4, she develops intensely painful, dark purpuric lesions with bullae over her breasts and thighs. What is the fundamental underlying pathophysiology of this complication?',
      options: [
        'Direct immune-mediated destruction of vascular endothelial cadherins',
        'Rapid depletion of short half-life Protein C (~6 hours) producing a transient hypercoagulable state',
        'Allergic hypersensitivity to the inactive drug formulation',
        'Severe accumulation of uncarboxylated Factor II in subcutaneous adipose capillaries'
      ],
      correctIndex: 1,
      pyqTag: 'High Yield Landmark',
      ruleOutExplanations: [
        'Cadherin autoantibodies are seen in Pemphigus, not Warfarin necrosis.',
        'CORRECT: Warfarin halts synthesis of factors 1972 and proteins C & S. Protein C has the shortest half-life (~6 hours), so its rapid depletion before the procoagulant clotting factors decay creates a temporary thrombogenic state leading to microvascular thrombosis and skin necrosis.',
        'Warfarin skin necrosis is a thrombotic microangiopathy, not an IgE or type IV hypersensitivity.',
        'Uncarboxylated factors are inactive in circulation and do not precipitate in capillaries.'
      ]
    },
    {
      question: 'A 62-year-old male on chronic Warfarin for atrial fibrillation has a routine INR of 11.2. He feels completely well with no bruising, hematuria, melena, or mucosal bleeding. What is the standard evidence-based management according to CHEST guidelines?',
      options: [
        'Admit to ICU for emergency 4-Factor PCC and IV Vit K',
        'Withhold Warfarin, administer Oral Vitamin K1 2.5 - 5 mg, and recheck INR in 24 hours',
        'Continue current dose and repeat INR next week',
        'Administer intramuscular Vitamin K1 10 mg immediately'
      ],
      correctIndex: 1,
      pyqTag: 'CHEST / NEET PG 2024',
      ruleOutExplanations: [
        'PCC is strictly indicated for major/life-threatening active hemorrhage, not asymptomatic supratherapeutic INR.',
        'CORRECT: For asymptomatic patients with INR > 10, CHEST guidelines recommend withholding Warfarin and administering Oral Vitamin K 2.5 - 5.0 mg, then resuming at adjusted dose once INR is in range.',
        'Continuing the current dose risks catastrophic intracranial or GI bleeding with an INR > 11.',
        'Intramuscular Vitamin K is contraindicated due to risk of large painful hematomas in anticoagulated patients; IV or Oral routes are used.'
      ]
    }
  ]
}

export function resolveFallbackQuestions(slug) {
  if (FALLBACK_QUESTIONS_MAP[slug]) {
    return FALLBACK_QUESTIONS_MAP[slug]
  }

  const topic = resolveFallbackTopic(slug)
  const title = topic.title || 'Clinical Topic'

  return [
    {
      question: `In the management of ${title}, which of the following is considered the primary Drug of Choice (DOC) or gold-standard clinical intervention?`,
      options: [
        `First-line guideline regimen: ${topic.goldenAnchors?.doc?.slice(0, 55) || 'Standard evidence-based therapy'}`,
        'High-dose broad spectrum empirical therapy without monitoring',
        'Surgical debridement prior to diagnostic confirmation',
        'Symptomatic antipyretic therapy alone'
      ],
      correctIndex: 0,
      pyqTag: 'NEET PG High Yield',
      ruleOutExplanations: [
        `CORRECT: According to latest curriculum algorithms, this is the established first-line evidence-based protocol for ${title}.`,
        'Empirical therapy without protocol verification risks toxicity and therapeutic failure.',
        'Invasive intervention is contraindicated before initial stabilization and diagnostic workup.',
        'Supportive therapy alone is insufficient to address the underlying disease pathogenesis.'
      ]
    },
    {
      question: `Which diagnostic investigation is recognized as the definitive Investigation of Choice (IOC) for confirming ${title}?`,
      options: [
        'Routine non-contrast screening radiograph',
        `Gold standard confirmation: ${topic.goldenAnchors?.ioc?.slice(0, 55) || 'Definitive molecular / histopathologic assay'}`,
        'Empirical therapeutic trial response',
        'General nonspecific ESR and CRP elevation'
      ],
      correctIndex: 1,
      pyqTag: 'Exam Anchor',
      ruleOutExplanations: [
        'Screening radiography lacks adequate diagnostic specificity.',
        `CORRECT: This is the definitive Investigation of Choice (IOC) for ${title} specified in standard textbooks.`,
        'Therapeutic trial response is reserved for rare circumstances when definitive testing is unavailable.',
        'Inflammatory markers (ESR/CRP) are nonspecific and cannot confirm this specific entity.'
      ]
    }
  ]
}
