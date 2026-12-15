# Content issues found while drafting diagrams

| Topic | Field | What looks wrong | Evidence in the content |
|---|---|---|---|
| pharm-loading-maintenance-dose-bioavailability-therapeutic-index | trapsAndMnemonics.mnemonics[0] | Lists Rifampicin and Remifentanil under Narrow Therapeutic Index Drugs ('WARN-D-TLC'), which looks inconsistent with the topic's own TDM list in coreBlocks[1] | `WARN-D-TLC`: `"R: Rifampicin (or Remifentanil)"` vs `coreBlocks[1]` `"Classic narrow therapeutic index drugs requiring TDM: Digoxin, Lithium, Theophylline, Warfarin, Phenytoin, Carbamazepine, Aminoglycosides."` |
| pharm-drugs-in-pregnancy-pediatrics-geriatrics-lactation | currentGuidelines.keyUpdates[2] | Groups SGLT2 inhibitors with long-acting sulfonylureas under hypoglycemia risk in AGS Beers Criteria 2023, which looks questionable | `"Strict recommendation against SGLT2 inhibitors and long-acting sulfonylureas (glimepiride, glyburide) in older adults with high hypoglycemia risk and unassisted functional impairment."` |
| pharm-contraceptives-ocp-emergency-injectable | coreBlocks[1] Non-Contraceptive Benefits of Combined OCPs | Lists "Benign Prostatic" under Combined Oral Contraceptive benefits for women, which looks like a typo for Benign Breast Disease | `"Decreased risk of Benign Prostatic / Fibrocystic Breast Disease, Pelvic Inflammatory Disease (thick mucus barrier), and Iron-Deficiency Anemia."` |
| micro-entamoeba-giardia | keyAnchors: Drug of Choice; decisionLogic[0].exception | Says the luminal agent is replaced by Chloroquine in amoebic liver abscess; contradicts the pharmacology topic, which gives Metronidazole plus a luminal agent for liver abscess too | `"For amoebic liver abscess, replace luminal agent with Chloroquine combined with Metronidazole."` vs pharm-antiprotozoals-amoebiasis-leishmaniasis-giardia: `"Amoebic Liver Abscess / Dysentery: Metronidazole (400-800 mg TID for 7-10 days) PLUS a luminal agent (Diloxanide furoate 500 mg TID for 10 days or Paromomycin)."` |
| micro-intestinal-nematodes-ascaris-hookworm | deepChecklist: Pulmonary Migration Phase | Says all major intestinal nematodes have a lung migration phase; the same topic lists Enterobius and Trichuris, which looks wrong for them | `"All major intestinal nematodes feature a lung migration phase leading to transient eosinophilia and Loeffler pneumonitis."` |
| path-ischemic-heart-disease-mi-timeline | keyAnchors: Earliest Light Microscopic Change vs coreBlocks[0] | The time of wavy fibers differs between the anchor and the topic's own table (minor) | `"Wavy myocardial fibers at borders (1-3 hours)"` vs table row `"1 - 4 hours" ... "Waviness of fibers at infarct borders"` |
| obg-puerperal-sepsis-birth-canal-injuries | keyAnchors: Pathognomonic Sign (Uterine Rupture) | Gives shortening of the umbilical cord after delivery as the pathognomonic sign of uterine rupture; this looks wrong | `"Sudden shortening / retraction of the umbilical cord following delivery due to uterine extrusion of placenta into the peritoneal cavity"` |
| obg-menopause-hrt | keyAnchors: Biochemical Diagnostic Anchor | FSH cutoff of 100 mIU/mL looks high; the cutoff usually taught is > 40 | `"Serum FSH >100 mIU/mL with Serum Estradiol (E2) <20 pg/mL"` |
| obg-gdm-thyroid-liver-infections-in-pregnancy | keyAnchors: Investigation of Choice for Intrahepatic Cholestasis | Delivery threshold for cholestasis looks outdated (RCOG 2022 uses bile acid bands with 100 micromol/L as the severe cutoff) | `"Total serum bile acids (>10 micromol/L diagnostic; >40 micromol/L indicates severe disease warranting delivery at 37 weeks)"` |
| obg-pcos-hirsutism-hyperprolactinemia | keyAnchors: Most Common Cause of Pathological Secondary Amenorrhea | Puts hypothalamic dysfunction ahead of PCOS; this looks debatable | `"Hypothalamic dysfunction, followed closely by PCOS (20-25%)"` |
| obg-endometriosis-adenomyosis | keyAnchors: Signature Malignant Transformation | Equates clear cell and endometrioid carcinoma with adenoacanthoma; this looks wrong (the generator's own judge flagged it) | `"Clear cell and Endometrioid ovarian carcinomas (historically termed adenoacanthoma)"` |
| obg-cervical-intraepithelial-neoplasia-screening | currentGuidelines.keyUpdates | Calls the WHO 2022 single-dose HPV schedule "off-label"; the wording looks wrong | `"WHO updated 2022 single-dose HPV vaccination recommendation as an off-label, highly efficacious alternative to 2-dose schedules for girls aged 9–14 years"` |

## OBG: high-yield points missing from the content (found 2026-12-15)

Checked against a list of 139 common NEET PG OBG points; these are not in any OBG topic's content.
Adding them is new content: it needs the generator or an MD, not UI work.

| Point | Topic it belongs to | Note |
|---|---|---|
| GDM screening: DIPSI (75 g, non-fasting, 2 h) and 75 g OGTT | obg-gdm-thyroid-liver-infections-in-pregnancy | Only glucose targets are given. The topic merges four subjects in ~1000 words; consider splitting GDM out |
| HIV in pregnancy (PPTCT) | obg-gdm-thyroid-liver-infections-in-pregnancy | |
| PCPNDT Act | obg-contraception-mtp-safe-motherhood or prenatal diagnosis | |
| Cervavac (Indian HPV vaccine) | obg-cervical-intraepithelial-neoplasia-screening | |
| Shoulder dystocia: McRoberts, turtle sign | obg-abnormal-labor-cpd-obstructed-labor | |
| Peripartum cardiomyopathy; NYHA / mWHO (only in an MCQ) | obg-anemia-heart-disease-in-pregnancy | |
| APGAR score | obg-neonatal-resuscitation-newborn-jaundice | |
| Postpartum blues, depression, psychosis | obg-normal-puerperium-lactation | |
| Burns-Marshall, Krukenberg tumour, hydralazine | breech, ovarian cancer, hypertension | Only inside MCQs, not in the content |
| obg-vaginal-discharge-stis-ulcers is too long | | 3-min 8.2 screens, 10-min 16.2 screens; consider splitting |
