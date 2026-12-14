# Phase 1: readability of the topic page

Goal: the 3-min view reads like the samples Dr. Aman approved, without losing the 3-min / 10-min /
Practice structure or anything needed for revision. Target: about 5.5 phone screens, up to 6.5
when the content is needed for revision, and what is kept depends on the kind of topic.

## What we measured (390 x 844 phone, all 299 topics)

The typography already matched the approved sample exactly (body 16/26.4 px, headings 19 px,
tables 14 px). The difference was content per section: the database text is longer than the
hand-edited sample text, and the app showed every block in the 3-min view.

Median height of one section in the 3-min view, before:

| Section | Median px |
|---|---|
| One core block | 1048 |
| Why this, not that | 829 |
| Don't confuse | 667 |
| Facts | 608 |
| Remember it | 518 |

## What changed

There is no single 3-min shape. A drug topic is revised through its drug choices, a programme or
protocol through its current rule, an organism through its short traps. Two things decide what
the 3-min view shows:

1. **The topic's own facts** always show in full. They are already specific to the topic: DOC
   only in drug, disease and organism topics, IOC or gold standard where one exists, "governing
   rule" or "max storage time" in protocols. Nothing is forced on a topic that does not need it.
2. **A profile per archetype** (`RAPID_PROFILE` in `TopicCapsule.jsx`): what is always kept, then
   what is added next, one item per kind in turn, while the sheet stays within 520 words (about
   6.5 screens; measured, about 82 words fill one phone screen). A short topic therefore shows in
   full; a long one keeps its exam core.

| Archetype | Always in 3-min | Added next, in order, while it fits |
|---|---|---|
| Drug class | 2 core blocks, 2 drug choices (why this, not that), 1 trap, 1 mnemonic | traps, choices, blocks, mnemonics |
| Disease | 2 core blocks, 1 choice, 2 traps, 1 mnemonic | traps, blocks, choices, mnemonics |
| Organism | 2 core blocks, 1 choice, 1 trap, 1 mnemonic | traps, mnemonics, choices, blocks |
| Programme / guideline | current rule (3 points), 2 core blocks, 1 choice, 1 trap, 1 mnemonic | traps, choices, blocks, mnemonics |
| Classification / protocol | current rule (3 points), 2 core blocks, 1 choice, 1 trap, 1 mnemonic | traps, choices, blocks, mnemonics |
| Concept / mechanism | 2 core blocks, 1 choice, 1 trap, 1 mnemonic | blocks, traps, choices, mnemonics |

- A block holding a concept the reader got wrong in practice always shows in the 3-min view.
- The end of the 3-min view names what the 10-min view adds. The 10-min view shows everything.
- Block headings drop the filler prefixes "High-Yield" (86 headings) and "Head-to-Head:" (12).
  No other wording changed.

Two earlier versions were tried and replaced: one core block for every topic (moved revision
content such as leukemia cytogenetics out of the 3-min view), then a fixed "2 blocks, 1 why,
2 traps, 1 mnemonic" for every topic (the same shape for a drug and a programme).

## Result (measured, all 299 topics)

What the 3-min view shows, per archetype (averages; "of" = what the topic has):

| Archetype | Topics | Shown in full | Current rule | Choices | Traps | Median screens |
|---|---|---|---|---|---|---|
| Drug class | 69 | 12 | - | 2.0 of 2.1 | 1.4 of 2.7 | 6.67 |
| Disease | 76 | 20 | - | 1.0 of 1.3 | 2.3 of 2.7 | 6.33 |
| Organism | 45 | 45 | - | 1.1 of 1.1 | 1.4 of 1.4 | 4.85 |
| Programme / guideline | 15 | 0 | 15 | 1.0 of 2.0 | 1.0 of 2.9 | 6.53 |
| Classification / protocol | 13 | 2 | 12 | 1.0 of 1.6 | 1.2 of 2.6 | 6.22 |
| Concept / mechanism | 81 | 28 | - | 1.1 of 1.5 | 1.7 of 2.5 | 6.09 |

| 3-min view | Before | After |
|---|---|---|
| Median screens | 6.68 | 6.21 |
| 90th percentile | 8.11 | 7.06 |
| Longest | 10.51 | 8.10 |
| At or under 6.5 screens | 128 / 299 | 204 / 299 |
| Sideways scroll, "…" truncation | 0 | 0 |

The approved samples measure 3.9 to 4.5 screens on the same phone, because their wording was
edited by hand. Topics over 6.5 screens are long because their core blocks are long (mostly 4 to
5 column tables that become one card per row on a phone); they keep their exam core and are the
first input for Phase 5 (shorter 3-min wording, MD reviewed).

### Topics over 6.5 screens

| Topic | Screens |
|---|---|
| path-ischemic-heart-disease-mi-timeline | 8.1 |
| pharm-teratogenic-drugs-antidotes-master-list | 7.98 |
| pharm-antihelminthics | 7.7 |
| path-testicular-tumors | 7.56 |
| path-nephrotic-syndrome | 7.55 |
| pharm-anticancer-antibiotics-plant-alkaloids-targeted-therapy | 7.48 |
| path-cns-tumors-glioma-meningioma-medulloblastoma | 7.48 |
| pharm-contraceptives-ocp-emergency-injectable | 7.45 |
| path-special-stains-ihc | 7.45 |
| path-autoimmune-diseases-sle-ra-scleroderma-sj-gren | 7.42 |
| path-mpn-pv-et-myelofibrosis-mds | 7.37 |
| pharm-insulin-types | 7.36 |
| path-intracellular-accumulations-pigments | 7.34 |
| pharm-serotonin-5-ht-agonists-antagonists-ergot-alkaloids-triptans | 7.33 |
| pharm-uterotonics-tocolytics-infertility-drugs | 7.33 |
| path-oncogenes-tumor-suppressor-genes | 7.32 |
| psm-national-health-programmes-ncd-nvbdcp-ayushman-bharat | 7.32 |
| pharm-aminoglycosides-macrolides-tetracyclines | 7.31 |
| psm-vitamins-minerals-deficiency | 7.3 |
| pharm-general-anesthetics | 7.27 |
| path-renal-tumors | 7.27 |
| pharm-sex-hormones-estrogen-progestins-serms-antiandrogens | 7.21 |
| psm-adolescent-school-health-geriatric-health | 7.18 |
| psm-entomology-mosquitoes-flies-ticks-rodents | 7.17 |
| path-immunodeficiency-disorders | 7.12 |
| path-carcinogenesis-chemical-radiation-viral | 7.11 |
| pharm-antiemetics-prokinetics-laxatives-antidiarrheals | 7.1 |
| path-hcc-biliary-pancreatic-tumors | 7.1 |
| path-endometrium-myometrium-gestational-trophoblastic-disease | 7.08 |
| pharm-drugs-in-pregnancy-pediatrics-geriatrics-lactation | 7.06 |
| pharm-gout-drugs | 7.06 |
| pharm-ophthalmic-drugs-glaucoma-mydriatics-dermatological-drugs | 7.06 |
| psm-intestinal-infections-cholera-typhoid-hepatitis-a-e-food-poisoning | 7.04 |
| path-lysosomal-glycogen-storage-diseases | 7.03 |
| pharm-drug-interactions-pharmacogenomics | 7.02 |
| pharm-immunosuppressants-biologics | 6.97 |
| path-platelet-disorders-itp-ttp-hus | 6.97 |
| path-skin-pathology-melanoma-bcc-scc-bullous-diseases | 6.96 |
| psm-polio-chickenpox-mumps-rubella-covid-influenza | 6.93 |
| pharm-prostaglandins-leukotriene-modifiers | 6.92 |
| path-shock | 6.92 |
| psm-health-planning-committees | 6.91 |
| pharm-cephalosporins-carbapenems-monobactams | 6.9 |
| pharm-antianginals-nitrates | 6.89 |
| pharm-heart-failure-drugs-digoxin-toxicity-ivabradine | 6.87 |
| pharm-penicillins-beta-lactamase-inhibitors | 6.86 |
| pharm-antihyperlipidemic-drugs-statins-ezetimibe-pcsk9-fibrates | 6.83 |
| pharm-corticosteroids | 6.83 |
| pharm-antiparkinsonian-alzheimer-s-drugs | 6.83 |
| psm-rural-urban-health-panchayati-raj-village-health | 6.82 |
| psm-contraception-spacing-terminal-emergency | 6.81 |
| psm-medical-ethics-medical-records-public-health-legislation-pcpndt-disability-act | 6.81 |
| pharm-acetazolamide-mannitol-vasopressin-adh-drugs | 6.8 |
| path-pneumonia-tb-lung-pleural-disease-mesothelioma | 6.8 |
| pharm-biotransformation-cyp450-inducers-inhibitors-phase-i-ii | 6.79 |
| pharm-pharmacodynamics-receptors-dose-response-agonist-antagonist-types | 6.79 |
| path-nutritional-pathology-vitamins-pem-obesity | 6.78 |
| path-ovarian-tumors | 6.78 |
| pharm-fluoroquinolones-sulfonamides-linezolid-chloramphenicol | 6.77 |
| psm-occupational-health-pneumoconioses | 6.77 |
| psm-emerging-re-emerging-infections-nipah-mpox-zika | 6.76 |
| pharm-ibd-hepatobiliary-drugs-mesalamine-ursodeoxycholic-acid | 6.75 |
| pharm-anticancer-alkylating-antimetabolites | 6.75 |
| pharm-diuretics-loop-thiazide-k-sparing | 6.74 |
| psm-disinfection-sterilization | 6.74 |
| pharm-bronchial-asthma-drugs-ics-laba-saba-montelukast-theophylline | 6.73 |
| pharm-antiprotozoals-amoebiasis-leishmaniasis-giardia | 6.73 |
| pharm-vitamins-anti-obesity-drugs | 6.73 |
| pharm-antiarrhythmics-vaughan-williams | 6.72 |
| path-necrosis-types-apoptosis-caspases | 6.71 |
| path-adrenal-tumors-men-syndromes | 6.71 |
| pharm-antivirals-herpes-influenza-hepatitis-b-c | 6.7 |
| pharm-histamine-antihistamines | 6.68 |
| pharm-cough-copd-respiratory-stimulants | 6.67 |
| path-transplant-rejection | 6.66 |
| path-edema-hyperemia | 6.64 |
| path-soft-tissue-tumors-joint-diseases-oa-gout | 6.64 |
| pharm-oral-antidiabetics-metformin-su-sglt2i-glp-1-dpp-4 | 6.63 |
| psm-nutrition-macronutrients-protein-quality | 6.62 |
| pharm-alcohol-methanol-drug-dependence | 6.61 |
| pharm-antifungals | 6.61 |
| pharm-mood-stabilizers-lithium-toxicity | 6.6 |
| path-microcytic-anemias-ida-acd-thalassemia-sideroblastic | 6.6 |
| pharm-ccbs-vasodilators-antihypertensive-therapy | 6.57 |
| psm-maternal-health-antenatal-natal-postnatal-care | 6.57 |
| path-genetics-mendelian-disorders-trinucleotide-repeats | 6.56 |
| path-congenital-heart-disease-cardiac-tumors | 6.56 |
| pharm-cholinergics-direct-indirect-op-vs-carbamate-poisoning | 6.55 |
| path-wound-healing-repair-fibrosis | 6.54 |
| path-thyroid-thyroiditis-tumors | 6.54 |
| psm-international-health-agencies-sdgs | 6.54 |
| psm-rmnch-a-health-indicators-mmr-imr | 6.53 |
| pharm-anticholinergics-atropine-myasthenia-gravis-drugs | 6.52 |
| path-aplastic-anemia-bone-marrow-failure | 6.51 |
| path-bone-tumors-osteosarcoma-ewing-giant-cell | 6.51 |

## Re-measuring

`npm run measure:topics -- --app http://localhost:5173 --slugs slugs.txt --out lengths.json`
(see the header of `scripts/measure-topic-length.mjs`).
