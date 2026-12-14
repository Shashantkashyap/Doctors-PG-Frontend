# Phase 1: readability of the topic page

Goal: the 3-min view reads like the samples Dr. Aman approved, without losing the 3-min / 10-min /
Practice structure or anything needed for revision. Target: about 5.5 phone screens, up to 6.5
when the content is needed for revision.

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

Rule: the 3-min view keeps what is revised for the exam, within about 5.5 to 6.5 screens (up to
one screen over the original 5.5 target is accepted when the content is needed for revision).
The 10-min view still shows everything.

| | 3-min view | 10-min view |
|---|---|---|
| Core blocks | first two (the main table, then the high-yield pearls, table or flowchart), plus any block with a concept the reader missed in practice | all (a third block exists in 41 topics) |
| Why this, not that | 1 | all |
| Don't confuse | 2 | all |
| Remember it | 1 | all |

- The end of the 3-min view names what the 10-min view adds (for example "1 more choice,
  1 more trap and examiner questions"), so nothing is hidden silently.
- Block headings drop the filler prefixes "High-Yield" (86 headings) and "Head-to-Head:" (12).
  No other wording changed.

Options compared (simulated from the measured section heights, 279 topics):

| 3-min keeps | Median | p90 | At or under 6.5 |
|---|---|---|---|
| 1 block, 1 why, 2 traps, 1 mnemonic | 4.61 | 5.42 | 278 |
| **2 blocks, 1 why, 2 traps, 1 mnemonic** (chosen) | 5.77 | 6.85 | 227 |
| 2 blocks, 1 why, 3 traps, 1 mnemonic | 5.97 | 7.06 | 204 |
| 2 blocks, 2 why, 2 traps, 1 mnemonic | 6.16 | 7.25 | 188 |
| everything (before) | 6.68 | 8.11 | 128 |

A one-block 3-min view was tried first and rejected: it moved revision content such as
"Cytogenetics & Risk Stratification" (leukemia) out of the 3-min view.

## Result (measured, all 299 topics)

| 3-min view | Before | After |
|---|---|---|
| Median screens | 6.68 | 5.96 |
| 90th percentile | 8.11 | 6.93 |
| Longest | 10.51 | 8.10 |
| At or under 6.5 screens | 128 / 299 | 229 / 299 (77%) |
| At or under 7 screens | 168 / 299 | 271 / 299 (91%) |
| Sideways scroll, "…" truncation | 0 | 0 |

The approved samples measure 3.9 to 4.5 screens on the same phone, images included, because
their wording was edited by hand. The topics still over 6.5 screens are long because their text
is long (mostly 4 to 5 column tables that become one card per row on a phone). Cutting table
rows was tested and gains little, so tables stay whole. These topics are the first input for
Phase 5 (shorter 3-min wording, MD reviewed).

### Topics over 6.5 screens

| Topic | Screens | First two blocks (type, columns x rows : words) |
|---|---|---|
| path-ischemic-heart-disease-mi-timeline | 8.1 | c4x10:258, s:125 |
| pharm-teratogenic-drugs-antidotes-master-list | 7.74 | c3x9:156, c3x12:172 |
| path-intracellular-accumulations-pigments | 7.63 | c5x5:145, s:200 |
| path-oncogenes-tumor-suppressor-genes | 7.61 | c3x7:117, s:275 |
| psm-national-health-programmes-ncd-nvbdcp-ayushman-bharat | 7.58 | c4x5:145, s:182 |
| path-testicular-tumors | 7.56 | c5x5:230, s:141 |
| path-nephrotic-syndrome | 7.55 | c5x6:218, s:170 |
| path-cns-tumors-glioma-meningioma-medulloblastoma | 7.48 | c5x5:161, s:132 |
| path-immunodeficiency-disorders | 7.44 | c4x6:230, s:157 |
| pharm-antihelminthics | 7.42 | c5x8:224, s:85 |
| path-autoimmune-diseases-sle-ra-scleroderma-sj-gren | 7.42 | c5x5:170, s:144 |
| psm-adolescent-school-health-geriatric-health | 7.4 | c4x4:138, s:168 |
| path-mpn-pv-et-myelofibrosis-mds | 7.37 | c5x5:153, s:152 |
| pharm-drug-interactions-pharmacogenomics | 7.3 | c4x7:200, c4x4:143 |
| pharm-anticancer-antibiotics-plant-alkaloids-targeted-therapy | 7.3 | c5x6:163, c5x5:117 |
| psm-vitamins-minerals-deficiency | 7.3 | c4x8:88, s:166 |
| path-renal-tumors | 7.27 | c5x5:209, s:135 |
| pharm-contraceptives-ocp-emergency-injectable | 7.24 | c5x5:213, s:152 |
| pharm-pharmacodynamics-receptors-dose-response-agonist-antagonist-types | 7.17 | c6x5:118, c5x4:96 |
| psm-health-planning-committees | 7.16 | c3x8:184, s:78 |
| path-special-stains-ihc | 7.14 | c4x8:133, c4x7:110 |
| pharm-uterotonics-tocolytics-infertility-drugs | 7.12 | c5x5:146, c5x5:170 |
| path-carcinogenesis-chemical-radiation-viral | 7.11 | c4x7:129, c4x6:131 |
| path-hcc-biliary-pancreatic-tumors | 7.1 | c4x5:142, s:178 |
| pharm-insulin-types | 7.09 | c6x5:181, s:182 |
| psm-contraception-spacing-terminal-emergency | 7.07 | c5x5:190, f:80 |
| psm-intestinal-infections-cholera-typhoid-hepatitis-a-e-food-poisoning | 7.04 | c5x6:152, s:188 |
| psm-rural-urban-health-panchayati-raj-village-health | 7.04 | c4x6:94, s:117 |
| path-platelet-disorders-itp-ttp-hus | 6.97 | c5x8:141, s:95 |
| path-skin-pathology-melanoma-bcc-scc-bullous-diseases | 6.96 | c4x6:158, c4x6:140 |
| psm-polio-chickenpox-mumps-rubella-covid-influenza | 6.93 | c5x5:186, s:138 |
| pharm-antiemetics-prokinetics-laxatives-antidiarrheals | 6.92 | c5x6:165, s:118 |
| pharm-gout-drugs | 6.91 | c5x6:185, f:97 |
| pharm-drugs-in-pregnancy-pediatrics-geriatrics-lactation | 6.88 | c4x6:127, s:212 |
| pharm-sex-hormones-estrogen-progestins-serms-antiandrogens | 6.87 | c5x5:86, c4x5:133 |
| psm-nutrition-macronutrients-protein-quality | 6.87 | c4x6:246, s:150 |
| pharm-serotonin-5-ht-agonists-antagonists-ergot-alkaloids-triptans | 6.83 | c5x7:106, s:124 |
| pharm-ophthalmic-drugs-glaucoma-mydriatics-dermatological-drugs | 6.82 | c4x6:149, c4x4:114 |
| path-genetics-mendelian-disorders-trinucleotide-repeats | 6.82 | c6x5:96, s:134 |
| path-lysosomal-glycogen-storage-diseases | 6.81 | c5x6:112, c5x4:113 |
| psm-maternal-health-antenatal-natal-postnatal-care | 6.8 | c4x5:184, f:74 |
| path-ovarian-tumors | 6.78 | c4x9:165, s:84 |
| psm-rmnch-a-health-indicators-mmr-imr | 6.78 | c4x5:152, s:107 |
| psm-international-health-agencies-sdgs | 6.77 | c4x6:120, s:96 |
| psm-emerging-re-emerging-infections-nipah-mpox-zika | 6.76 | c4x7:143, s:138 |
| pharm-prostaglandins-leukotriene-modifiers | 6.74 | c4x6:142, s:115 |
| pharm-adrs-pharmacovigilance-drug-toxicity-types | 6.71 | c5x6:173, s:104 |
| psm-mental-health-tobacco-alcohol-control | 6.7 | c5x4:86, s:128 |
| pharm-antianginals-nitrates | 6.68 | c6x6:144, s:118 |
| psm-nutrition-programmes-icds-mdm-poshan | 6.68 | c4x5:72, s:113 |
| psm-stis-hiv-aids-nacp | 6.67 | c4x7:173, f:90 |
| pharm-cephalosporins-carbapenems-monobactams | 6.66 | c4x5:163, s:117 |
| path-transplant-rejection | 6.66 | c5x5:131, s:123 |
| pharm-antihyperlipidemic-drugs-statins-ezetimibe-pcsk9-fibrates | 6.64 | c5x5:146, s:93 |
| pharm-penicillins-beta-lactamase-inhibitors | 6.64 | c5x4:142, s:154 |
| path-soft-tissue-tumors-joint-diseases-oa-gout | 6.64 | c4x5:136, s:134 |
| path-nutritional-pathology-vitamins-pem-obesity | 6.62 | c3x6:94, c4x6:126 |
| pharm-heart-failure-drugs-digoxin-toxicity-ivabradine | 6.6 | c3x5:116, s:191 |
| pharm-antiparkinsonian-alzheimer-s-drugs | 6.59 | c4x6:173, c4x5:114 |
| pharm-acetazolamide-mannitol-vasopressin-adh-drugs | 6.58 | c5x4:194, s:92 |
| pharm-corticosteroids | 6.58 | c5x5:42, s:147 |
| pharm-vitamins-anti-obesity-drugs | 6.58 | c4x4:126, s:176 |
| path-congenital-heart-disease-cardiac-tumors | 6.56 | c4x4:125, c4x4:150 |
| pharm-ibd-hepatobiliary-drugs-mesalamine-ursodeoxycholic-acid | 6.54 | c4x5:129, s:138 |
| path-thyroid-thyroiditis-tumors | 6.54 | c5x4:119, c4x4:98 |
| pharm-immunosuppressants-biologics | 6.53 | c5x5:115, c4x5:94 |
| pharm-general-anesthetics | 6.52 | c5x5:94, c5x5:115 |
| path-endometrium-myometrium-gestational-trophoblastic-disease | 6.52 | c5x6:141, c3x5:76 |
| path-aplastic-anemia-bone-marrow-failure | 6.51 | c4x5:126, s:113 |
| path-bone-tumors-osteosarcoma-ewing-giant-cell | 6.51 | c4x6:111, s:129 |

## Re-measuring

`npm run measure:topics -- --app http://localhost:5173 --slugs slugs.txt --out lengths.json`
(see the header of `scripts/measure-topic-length.mjs`).
