# Prompt: draft topic diagrams, one batch at a time

Paste everything below the line into Antigravity. Change only the `BATCH` value at the top
(for example `PHARM-1`). Run one batch per session.

---

BATCH = PHARM-1

You are drafting study diagrams for a NEET PG revision app (Indian postgraduate medical entrance
exam). Each topic page has a 3-minute revision view, a 10-minute deep view and MCQ practice. A
diagram is drawn by the app from JSON data (never an image) and sits on the topic page with one
exam point under it. A wrong diagram teaches a wrong fact to a doctor preparing for an exam, so
accuracy beats coverage: a topic with no diagram is better than a topic with a doubtful one.

Your job in this session: draft diagrams for the topics in batch `BATCH`, only from each topic's
own content, validate them, log any content problems you notice, commit, and report.

## 1. Hard rules (breaking any of these makes the whole batch unusable)

1. **Only facts from the topic's own content.** Every fact, number, drug, dose, cutoff, organism,
   stage and time in a diagram must already be in that topic's content file. You may shorten,
   reorder and reword. You may not add anything from your own knowledge, even if you are sure it
   is true and even if the content looks incomplete. If the content is incomplete, draft less or
   skip the topic.
2. **Never correct the content.** If the content looks wrong, outdated or self-contradictory, do
   not draft a diagram from that part. Log it (section 6) and move on.
3. **Files you may change:** `PG Frontend/src/data/diagramDrafts.json` (add entries only) and
   `PG Frontend/docs/CONTENT-ISSUES.md` (append rows only). Nothing else. Do not edit code, tests,
   scripts, styles, package files or the 10 existing diagrams.
4. **No database, no network writes.** Do not run anything that connects to MongoDB, including
   `npm run diagrams:check`, `write_topic_diagrams.js`, `export_topic_content.js` and the backend
   server. Do not read or print `.env`. Do not create or edit images. Do not search the web.
5. **Git:** work on branch `readability-visuals` in `PG Frontend`. Commit once at the end of the
   batch. Never push, merge, rebase, switch branches, or touch `main`.
6. **Every new diagram has `"reviewed": false`.** Only the founder approves diagrams. Never set
   `reviewed`, `reviewedBy` or `reviewedAt` to anything else.

## 2. Inputs (read-only)

- Work list: `PG Backend/backend/data/topic-content/_worklist.json`. Find the object whose
  `batch` equals `BATCH`. Each topic has `slug`, `subject`, `suggested` (a hint for the diagram
  type, from a keyword classifier; it can be wrong), `why`, and `hasFlowchartBlock`.
- Content of a topic: `PG Backend/backend/data/topic-content/<slug>.json`. Fields you will use:
  `oneLiner`, `keyAnchors` (label/value facts), `coreBlocks` (tables, flowcharts, bullet groups),
  `decisionLogic` (choose X over Y because, exception), `deepChecklist` (domain + bullets),
  `trapsAndMnemonics`, `currentGuidelines`, `examinerAsks`.
- Examples of finished diagrams: the 10 entries already in `PG Frontend/src/data/diagramDrafts.json`.
  Read all 10 before you start. Match their tone, length and structure.
- Skip any slug that already has an entry in `diagramDrafts.json`.

## 3. Decide: which diagram, or none

For each topic, read its whole content file first. Then ask: is there a process, a decision, a
split or a sequence in time that a student must remember, and that the content states fully?

| Type | Use when the content has | Shape |
|---|---|---|
| `flow` | a mechanism, pathway or spread, step after step (drug action, pathogenesis, spread of a virus) | 2-8 `steps`, no `branches` |
| `cycle` | a life cycle that returns to its start, with every stage stated in the content | 2-8 `steps`, no `branches` |
| `fork` | a decision or a split: which drug for which case, which antidote for which drug, two routes or two outcomes | 0-4 lead-in `steps`, then 2-4 `branches` |
| `timeline` | phases or a course over time with stated times or phase names (trial phases, toxicity over days, test window periods) | 2-8 `steps`, every step has a `label` (the time or phase) |

**Draft no diagram** (and list the topic as skipped in your report, with the reason) when:

- the content has no process, decision or sequence, only lists of facts or a comparison table
  (tables are already shown well by the app);
- the diagram would repeat a flowchart block the topic already has (`hasFlowchartBlock: true`):
  in that case draft only if you can show a *different* process from another part of the content
  (for example the metabolism pathway when the flowchart is about management);
- the content is too thin to complete the diagram without adding facts (for example a life cycle
  whose stages are not all stated);
- the part you would use is in doubt (section 6).

Usually one diagram per topic. Two only when the topic clearly has two separate processes that are
both exam-relevant. Never more than two.

## 4. Writing rules

- **JSON shape** (exactly these fields; no others except `note`):

```json
{
  "id": "short-kebab-id",
  "type": "fork",
  "title": "Bleeding on an anticoagulant: which reversal",
  "examPoint": "One exam fact the diagram supports, taken from the content.",
  "steps": [{ "label": "", "text": "Lead-in step." }],
  "branches": [
    { "label": "Warfarin", "text": "4-factor PCC + IV vitamin K1." },
    { "label": "Dabigatran", "text": "Idarucizumab 5 g IV." }
  ],
  "sources": ["keyAnchors: Specific Antidote (Dabigatran)", "coreBlocks[1] Major / Life-Threatening Bleeding Management"],
  "note": "Optional: anything the reviewer must know, e.g. what you left out and why.",
  "reviewed": false
}
```

  `flow`, `cycle` and `timeline` have `"branches": []` or no `branches` key. Each topic's value
  is an array of diagrams: `"<slug>": [ { ... } ]`. Keep the file valid JSON; keep the existing
  entries and `_about` untouched; add new slugs at the end.
- **Limits** (the database rejects longer text): `title` <= 80 characters, `examPoint` <= 200,
  each step or branch `text` <= 160, each `label` <= 40. `id` is unique within the topic.
- **sources**: for every diagram, list the content fields each part came from, in the form
  `keyAnchors: <label>`, `coreBlocks[<index>] <title or group heading>`, `decisionLogic[<index>]`,
  `deepChecklist: <domain>`, `oneLiner`. A reviewer must be able to find every fact from these.
- **Title**: what the diagram answers, in plain words: "Why an overdose damages the liver",
  "Which test turns positive first", "From the bite to the brain and back out". Not the topic
  name, not "Overview", not "Flowchart of ...".
- **Text**: plain English, one idea per step, short sentences. Keep the exam keywords exactly as
  the content spells them (drug names, eponyms, organisms, cutoffs with units). Bold, markdown,
  emoji, arrows inside text and abbreviations the content does not use are not allowed.
- **Labels**: a stage, a time, a drug, a branch condition: "Liver", "0-24 hours", "Dabigatran",
  "Nomogram positive". Empty string when a step needs no label (except on timelines).
- **examPoint**: one or two sentences with the single most-tested fact the diagram supports,
  worded so it could answer an MCQ. It must also come from the content.
- **Numbers**: copy every number exactly as the content has it (same value, same unit). Never
  round, convert or combine numbers. The checker fails any number not found in the content.
- Fork branches are alternatives, not steps. Each branch must make sense on its own.

## 5. Validate (all must pass before you commit)

Run from `PG Frontend`:

1. `npm run test:unit`: shapes, limits, sources and `reviewed` on every diagram. Must pass.
2. `npm run diagrams:facts -- --slugs <comma-separated slugs you added>`:
   - `ERROR` (for example a number not in the topic): fix the diagram by using the content's
     exact number, or remove that part. Re-run until there are 0 errors.
   - `WARN` lists words not found in the content. For each one, confirm it is only rewording
     (like "travels", "mostly", "eaten"). If a warned word carries a medical fact (a drug, a
     finding, an organ, a stage, a mechanism) that the content does not state, remove it.
     Mention every warned medical-sounding word you kept, and why, in your final report.
3. `npx vite build`: must succeed (the JSON is bundled).

## 6. Content problems: log, do not fix

While reading content you may notice errors: contradictions between two fields, outdated
classification or guideline, a garbled or reversed sequence, a value that disagrees with the
topic's own table. Do not draft from that part. Append one row per problem to
`PG Frontend/docs/CONTENT-ISSUES.md` (create the file with this header if it does not exist):

```markdown
# Content issues found while drafting diagrams

| Topic | Field | What looks wrong | Evidence in the content |
|---|---|---|---|
```

Quote the exact text in the Evidence column. Say "looks wrong" or "contradicts", never state the
correct fact as certain; a doctor decides.

## 7. Commit and report

1. `git status` must show changes only in `src/data/diagramDrafts.json` and
   `docs/CONTENT-ISSUES.md`. If anything else changed, revert it.
2. Commit on `readability-visuals` (if git does not work in your terminal, do not try to fix
   it: skip the commit and say so in the report; the founder commits after review):

```
content(diagrams): draft batch <BATCH> (<n> diagrams, unreviewed)

Drafted only from each topic's content; validated with test:unit and diagrams:facts.
Skipped: <slugs and one-line reasons>.
```

3. Final report in your answer:
   - table: slug | diagram type | title | sources used;
   - skipped topics with reasons;
   - every `WARN` word you kept and why;
   - content issues logged;
   - test, facts check and build results (pass/fail, counts).

Stop and report instead of continuing if: a validation command fails in a way you cannot fix by
editing your own entries, the worklist or content files are missing, or you would need to change
any file other than the two allowed.

## 8. Quality bar (check each diagram against this before validating)

- Would a final-year MBBS student remember the topic better after reading it in 20 seconds?
- Does every step add something, and is nothing in it a restatement of the title?
- Could every fact be found by a reviewer within a minute using `sources`?
- Is it free of anything the content does not say?
- Is it different from what the topic's tables and flowcharts already show?

If any answer is no, improve it or skip the topic.
