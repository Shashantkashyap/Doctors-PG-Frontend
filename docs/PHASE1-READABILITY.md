# Phase 1: readability of the topic page

Goal: the 3-min view reads like the samples Dr. Aman approved, without losing the 3-min / 10-min /
Practice structure. Target: 90% of topics at or under 5.5 phone screens in the 3-min view.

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

The 3-min view keeps one of each kind; the 10-min view still shows everything.

| | 3-min view | 10-min view |
|---|---|---|
| Core blocks | first one (a table in 293 of 299 topics), plus any block with a concept the reader missed in practice | all |
| Why this, not that | 1 | all |
| Don't confuse | 2 | all |
| Remember it | 1 | all |

- The end of the 3-min view names what the 10-min view adds (for example "Cytogenetics & Risk
  Stratification, 1 more mnemonic and examiner questions"), so nothing is hidden silently.
- Block headings drop the filler prefixes "High-Yield" (86 headings) and "Head-to-Head:" (12).
  No other wording changed.

## Result

| 3-min view | Before | After |
|---|---|---|
| Median screens | 6.68 | 4.80 |
| 90th percentile | 8.11 | 5.61 |
| At or under 5.5 screens | 68 / 299 | 258 / 299 (86%) |
| Sideways scroll | 0 | 0 |

The approved samples measure 3.9 to 4.5 screens on the same phone, images included.

Cutting table rows would bring only 5 more topics under 5.5 (tested: 6-row cap gives 263), so
tables stay whole. The remaining 41 topics are long because their text is long: they are the first
input for Phase 5 (curated 3-min wording, MD reviewed).

### Topics still over 5.5 screens

| Topic | Screens | First block (type, columns x rows : words) |
|---|---|---|
| path-ischemic-heart-disease-mi-timeline | 6.84 | c4x10:258 |
| pharm-antihelminthics | 6.32 | c5x8:224 |
| psm-health-planning-committees | 6.29 | c3x8:184 |
| psm-contraception-spacing-terminal-emergency | 6.12 | c5x5:190 |
| path-testicular-tumors | 6.07 | c5x5:230 |
| pharm-gout-drugs | 6.02 | c5x6:185 |
| path-nephrotic-syndrome | 6.02 | c5x6:218 |
| psm-maternal-health-antenatal-natal-postnatal-care | 6 | c4x5:184 |
| path-autoimmune-diseases-sle-ra-scleroderma-sj-gren | 5.99 | c5x5:170 |
| psm-national-health-programmes-ncd-nvbdcp-ayushman-bharat | 5.98 | c4x5:145 |
| path-platelet-disorders-itp-ttp-hus | 5.97 | c5x8:141 |
| path-cns-tumors-glioma-meningioma-medulloblastoma | 5.93 | c5x5:161 |
| path-immunodeficiency-disorders | 5.89 | c4x6:230 |
| psm-adolescent-school-health-geriatric-health | 5.89 | c4x4:138 |
| psm-international-health-agencies-sdgs | 5.85 | c4x6:120 |
| path-ovarian-tumors | 5.83 | c4x9:165 |
| psm-rural-urban-health-panchayati-raj-village-health | 5.81 | c4x6:94 |
| pharm-contraceptives-ocp-emergency-injectable | 5.8 | c5x5:213 |
| pharm-drug-interactions-pharmacogenomics | 5.79 | c4x7:200 |
| psm-polio-chickenpox-mumps-rubella-covid-influenza | 5.76 | c5x5:186 |
| path-mpn-pv-et-myelofibrosis-mds | 5.75 | c5x5:153 |
| psm-stis-hiv-aids-nacp | 5.75 | c4x7:173 |
| psm-rmnch-a-health-indicators-mmr-imr | 5.74 | c4x5:152 |
| pharm-antihyperlipidemic-drugs-statins-ezetimibe-pcsk9-fibrates | 5.68 | c5x5:146 |
| pharm-pharmacodynamics-receptors-dose-response-agonist-antagonist-types | 5.67 | c6x5:118 |
| path-renal-tumors | 5.67 | c5x5:209 |
| path-intracellular-accumulations-pigments | 5.66 | c5x5:145 |
| psm-mental-health-tobacco-alcohol-control | 5.65 | c5x4:86 |
| pharm-anticancer-antibiotics-plant-alkaloids-targeted-therapy | 5.63 | c5x6:163 |
| pharm-oral-antidiabetics-metformin-su-sglt2i-glp-1-dpp-4 | 5.61 | c5x6:164 |
| psm-vitamins-minerals-deficiency | 5.61 | c4x8:88 |
| pharm-bronchial-asthma-drugs-ics-laba-saba-montelukast-theophylline | 5.6 | c4x5:188 |
| pharm-adrs-pharmacovigilance-drug-toxicity-types | 5.59 | c5x6:173 |
| pharm-antiemetics-prokinetics-laxatives-antidiarrheals | 5.58 | c5x6:165 |
| psm-emerging-re-emerging-infections-nipah-mpox-zika | 5.58 | c4x7:143 |
| psm-nutrition-programmes-icds-mdm-poshan | 5.58 | c4x5:72 |
| pharm-ophthalmic-drugs-glaucoma-mydriatics-dermatological-drugs | 5.56 | c4x6:149 |
| pharm-acetazolamide-mannitol-vasopressin-adh-drugs | 5.55 | c5x4:194 |
| pharm-insulin-types | 5.54 | c6x5:181 |
| pharm-antianginals-nitrates | 5.51 | c6x6:144 |
| psm-vaccines-uip-cold-chain | 5.51 | c4x5:109 |

## Open decision

Moving the second core block to the 10-min view is a product call. For the leukemia topic it
moves "Cytogenetics & Risk Stratification", which the approved sample showed in its 3-min view
(in shorter wording). Dr. Aman should look at 10 random topics before this ships.

## Re-measuring

`npm run measure:topics -- --app http://localhost:5173 --slugs slugs.txt --out lengths.json`
(see the header of `scripts/measure-topic-length.mjs`).
