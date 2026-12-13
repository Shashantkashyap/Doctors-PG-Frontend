/**
 * One shape for every topic and every MCQ the UI renders.
 *
 * The server sends the v3 contract (archetype, oneLiner, keyAnchors, decisionLogic, coreBlocks,
 * examinerAsks, deepChecklist). The offline fallback topics on this device still use the older
 * shape (goldenAnchors, twinsMatrix, completeChecklist), so they are mapped here the same way the
 * server maps legacy topics. Screens only ever read the normalised shape.
 */

export const ARCHETYPES = {
  DRUG_CLASS: { label: 'Drug class', short: 'Drugs', hue: 'var(--arch-drug)' },
  DISEASE_CLINICAL: { label: 'Disease', short: 'Disease', hue: 'var(--arch-disease)' },
  CLASSIFICATION_PROTOCOL: { label: 'Protocol', short: 'Protocol', hue: 'var(--arch-protocol)' },
  CONCEPT_MECHANISM: { label: 'Concept', short: 'Concept', hue: 'var(--arch-concept)' },
  PROGRAM_GUIDELINE: { label: 'National programme', short: 'Programme', hue: 'var(--arch-program)' },
  ORGANISM: { label: 'Organism', short: 'Organism', hue: 'var(--arch-organism)' },
}

export function archetypeOf(topic) {
  return ARCHETYPES[topic?.archetype] || ARCHETYPES.DISEASE_CLINICAL
}

const str = (v) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v))
const list = (v) => (Array.isArray(v) ? v : [])

function legacyAnchors(topic) {
  const ga = topic.goldenAnchors || {}
  const out = []
  if (ga.doc) out.push({ label: 'Drug / treatment of choice', value: str(ga.doc), conceptTag: '' })
  if (ga.ioc) out.push({ label: 'Investigation of choice', value: str(ga.ioc), conceptTag: '' })
  if (ga.mcc) out.push({ label: 'Most common cause', value: str(ga.mcc), conceptTag: '' })
  for (const c of list(ga.numericalCutoffs).slice(0, 2)) {
    const label = c.label || c.parameter || c.metric
    const value = c.value || c.cutoff
    if (label && value) out.push({ label: str(label), value: str(value), conceptTag: '' })
  }
  return out
}

function legacyBlocks(topic) {
  const blocks = []
  for (const m of list(topic.twinsMatrix).slice(0, 2)) {
    const left = m.leftEntity || m.conditionA || m.conceptA
    const right = m.rightEntity || m.conditionB || m.conceptB
    if (Array.isArray(m.rows) && m.rows.length) {
      blocks.push({
        type: 'comparison_table',
        title: m.title || `${left} vs ${right}`,
        columns: ['', left || 'A', right || 'B'],
        rows: m.rows.map((r) => [r.parameter || '', r.leftValue || '', r.rightValue || '']),
      })
    } else if (m.keyDistinction || m.differentiator) {
      blocks.push({
        type: 'structured_bullets',
        title: `${left} vs ${right}`,
        groups: [{ heading: m.differentiator || 'Key distinction', bullets: [m.keyDistinction].filter(Boolean) }],
      })
    }
  }
  return blocks
}

/** "Question → Answer" (or "->") becomes a recall card; a line without an arrow stays a prompt. */
function splitAsk(text) {
  const s = str(text)
  const m = s.split(/\s*(?:→|->|⇒)\s*/)
  if (m.length >= 2) return { q: m[0], a: m.slice(1).join(' → ') }
  return { q: s, a: '' }
}

function normaliseBlock(b) {
  if (!b || !b.type) return null
  const base = { type: b.type, title: str(b.title) || 'Key facts', conceptTag: str(b.conceptTag) }
  if (b.type === 'color_coded_grid') {
    const items = list(b.items)
      .map((it) => ({ color: str(it.color).toLowerCase() || 'blue', label: str(it.label), bullets: list(it.bullets).map(str).filter(Boolean), treatment: str(it.treatment) }))
      .filter((it) => it.label || it.bullets.length)
    return items.length ? { ...base, items } : null
  }
  if (b.type === 'comparison_table') {
    const columns = list(b.columns).map(str)
    const rows = list(b.rows).filter(Array.isArray).map((r) => r.map(str))
    return columns.length && rows.length ? { ...base, columns, rows } : null
  }
  if (b.type === 'flowchart') {
    const steps = list(b.steps)
      .map((s, i) => ({ id: str(s.id) || `s${i + 1}`, text: str(s.text), next: list(s.next).map(str), condition: str(s.condition) }))
      .filter((s) => s.text)
    return steps.length ? { ...base, steps } : null
  }
  if (b.type === 'structured_bullets') {
    const groups = list(b.groups)
      .map((g) => ({ heading: str(g.heading), bullets: list(g.bullets).map(str).filter(Boolean) }))
      .filter((g) => g.heading || g.bullets.length)
    return groups.length ? { ...base, groups } : null
  }
  return null
}

export function normaliseTopic(raw) {
  if (!raw) return null
  const hasV3 = Array.isArray(raw.keyAnchors) && raw.keyAnchors.length > 0
  const keyAnchors = (hasV3 ? raw.keyAnchors : legacyAnchors(raw))
    .map((a) => ({ label: str(a.label), value: str(a.value), conceptTag: str(a.conceptTag) }))
    .filter((a) => a.label && a.value)

  const rawBlocks = Array.isArray(raw.coreBlocks) && raw.coreBlocks.length ? raw.coreBlocks : legacyBlocks(raw)
  const coreBlocks = rawBlocks.map(normaliseBlock).filter(Boolean)

  const deepSource = list(raw.deepChecklist).length ? raw.deepChecklist : list(raw.completeChecklist)
  const deepChecklist = deepSource
    .map((d) => ({ domain: str(d.domain || d.title), bullets: list(d.bullets).map(str).filter(Boolean), contentMarkdown: d.contentMarkdown || d.content || '' }))
    .filter((d) => d.domain || d.bullets.length || d.contentMarkdown)

  const tm = raw.trapsAndMnemonics || {}
  const mnemonics = list(tm.mnemonics)
    .map((m) => (typeof m === 'string' ? { title: '', main: m, note: '' } : { title: str(m.title), main: str(m.expansion || m.text || m.mnemonic), note: str(m.note || m.explanation) }))
    .filter((m) => m.main || m.note)
  const traps = list(tm.examTraps)
    .map((t) => (typeof t === 'string' ? { what: t } : { what: str(t.dontConfuse || t.trap || t.examTrap), notWith: str(t.withWhat), how: str(t.differentiator || t.reality), tip: str(t.tip) }))
    .filter((t) => t.what || t.how)

  return {
    ...raw,
    archetype: raw.archetype || (raw.goldenAnchors?.doc ? 'DRUG_CLASS' : 'DISEASE_CLINICAL'),
    oneLiner: str(raw.oneLiner),
    keyAnchors,
    decisionLogic: list(raw.decisionLogic)
      .map((d) => ({ choose: str(d.choose), over: str(d.over), because: str(d.because), exception: str(d.exception) }))
      .filter((d) => d.choose && d.because),
    coreBlocks,
    examinerAsks: list(raw.examinerAsks).map(splitAsk).filter((a) => a.q),
    deepChecklist,
    mnemonics,
    traps,
    connectedTopics: list(raw.connectedTopics),
    pyqTags: list(raw.pyqTags),
  }
}

const LETTERS = ['A', 'B', 'C', 'D']

/** One MCQ shape for the topic drill, the practice screen, the mistakes deck and offline fallbacks. */
export function normaliseQuestion(raw, fallback = {}) {
  if (!raw) return null
  const options = list(raw.options).map(str)
  const correctIndex = Number.isInteger(raw.correctIndex) ? raw.correctIndex : 0
  const ruleOuts = list(raw.ruleOutExplanations).map((r, i) => {
    const o = typeof r === 'string' ? { reason: r } : r || {}
    const optionIndex = Number.isInteger(o.optionIndex) ? o.optionIndex : i
    return {
      optionIndex,
      isCorrect: Boolean(o.isCorrect) || optionIndex === correctIndex,
      reason: str(o.reason || o.explanation).replace(/^(correct|incorrect)\s*[:.]\s*/i, ''),
    }
  })
  const correctReason = ruleOuts.find((r) => r.optionIndex === correctIndex)?.reason || ''
  const topicId = raw.topicId || fallback.topicId || null
  const coreIndex = Number.isInteger(raw.coreIndex) ? raw.coreIndex : Number.isInteger(raw.mcqIndex) ? raw.mcqIndex : null
  const questionId =
    str(raw.questionId) ||
    (topicId && coreIndex !== null ? `${topicId}_core_${coreIndex}` : '') ||
    str(raw.id) ||
    ''

  return {
    questionId,
    topicId,
    topicSlug: raw.topicSlug || fallback.topicSlug || null,
    topicTitle: raw.topicTitle || fallback.topicTitle || '',
    coreIndex,
    question: str(raw.question || raw.stem),
    options,
    correctIndex,
    directAnswer: str(raw.directAnswer) || (options[correctIndex] ? `${LETTERS[correctIndex]}. ${options[correctIndex]}` : ''),
    keyTakeaway: str(raw.keyTakeaway),
    whyCorrect: str(raw.whyCorrect) || correctReason,
    ruleOutExplanations: ruleOuts,
    conceptTag: str(raw.conceptTag),
    pyqTag: str(raw.pyqTag),
    difficulty: raw.difficulty || 'medium',
    topicKeyTakeaways: list(raw.topicKeyTakeaways).map(str).filter(Boolean),
  }
}

/** A tag reads as a real past paper only when it names a year; everything else is a pattern question. */
export function examTagOf(q) {
  const tag = str(q?.pyqTag)
  if (!tag) return null
  const isPast = /\b(19|20)\d{2}\b/.test(tag)
  return { text: isPast ? tag : tag.replace(/\s*PYQ\b/i, ' pattern').replace(/^(NEET PG|INI-CET|FMGE)$/i, '$1 pattern'), isPast }
}
