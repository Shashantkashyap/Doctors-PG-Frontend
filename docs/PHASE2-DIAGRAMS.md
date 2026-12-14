# Phase 2: diagrams

Diagrams are drawn by the app from data, never images, and written only from the topic's own
content. Text stays sharp and editable, and no new fact can enter through a picture.

## 1. Branching flowcharts (live content, all topics)

36 topics have a flowchart block; 20 of them branch (for example "level above the treatment
line: start NAC" vs "below: stop treatment"). The app showed every flowchart as one numbered list,
so alternatives read as a sequence. `src/utils/flowLayout.js` now follows each step's `next`:

- where the path splits, the branches sit side by side (one under the other on a phone), each
  labelled with its condition;
- a step taken only sometimes ("Only if: arrival <= 2 hours") is shown as a dashed detour;
- branches that rejoin continue after the fork; every step appears exactly once.

Checked on all 36 flowcharts: no step lost or repeated. Linear flowcharts look as before.

## 2. Topic diagrams: flow, cycle, fork, timeline

| Type | For | Shape |
|---|---|---|
| flow | a mechanism or pathway | numbered steps, optional stage label |
| cycle | a life cycle | numbered steps, then "back to step 1" |
| fork | a decision or a split | optional lead-in steps, then 2-4 branches |
| timeline | phases or a course over time | time label + text per step |

Every diagram carries an exam point shown under it. Limits come from the Topic schema
(`diagramSchema`): title 80, step text 160, label 40, exam point 200 characters.

**Review gate.** The server sends only `reviewed: true` diagrams. Drafts live in
`src/data/diagramDrafts.json` and show only with `?preview_diagrams=1`, marked "Not yet reviewed",
with the content fields each one came from, so the MD can check that nothing new was added.

**After MD approval** (backend, production write, needs an explicit OK):

    npm run diagrams:check                      # validates drafts against the schema, writes nothing
    node src/scripts/write_topic_diagrams.js --write --slugs <slug,slug> --reviewed-by "<MD name>"

## Pilot: 10 topics (MD review)

Open each with `?preview_diagrams=1` (3-min view).

| Topic | Diagram |
|---|---|
| pharm-warfarin-doacs-reversal-agents | fork: bleeding on an anticoagulant, which reversal |
| pharm-paracetamol-overdose-analgesic-principles | fork: why an overdose damages the liver (NAPQI) |
| pharm-drug-development-clinical-trial-phases-essential-medicines-rational-use | timeline: preclinical to Phase 4 |
| pharm-heparin-lmwh-fondaparinux | fork: chain length decides what gets blocked |
| pharm-cholinergics-direct-indirect-op-vs-carbamate-poisoning | timeline: OP poisoning over three weeks |
| micro-malaria-plasmodium | flow: from the mosquito bite to the smear |
| micro-trematodes-schistosoma-fasciola | fork: how flukes reach you |
| micro-hepatitis-viruses | fork: feco-oral vs parenteral |
| micro-rabies-rhabdovirus | flow: from the bite to the brain and back out |
| micro-hiv-retroviruses | timeline: which test turns positive first |

## Content problems found while drafting (MD decision)

- **HIV:** the NACO 3-test bullets are garbled ("Test II: If Test I is reactive, perform Test
  III"). No NACO flow was drafted.
- **Hepatitis:** HEV family is given as Caliciviridae (older classification; current:
  Hepeviridae). The HBV serology sequence is named but not given, so no serology timeline.
- **Malaria:** the content has no full life cycle; the draft is a bite-to-smear flow. "Sporozoites
  reach the liver" is implied by "hypnozoites in liver", not stated.
