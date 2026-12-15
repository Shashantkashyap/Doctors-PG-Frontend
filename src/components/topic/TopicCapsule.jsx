import React from 'react'
import { ArrowRight } from 'lucide-react'
import { MissedTag, softBreaks } from './TopicBlocks'
import { archetypeOf } from '../../utils/topicContract'
import { figuresFor } from '../../data/topicFigures'
import { diagramsFor } from '../../data/topicDiagrams'
import { layoutFlow, flowBranches } from '../../utils/flowLayout'
import { cn } from '../../utils/cn'

/**
 * The topic page reads like a page from a good reference book: one white sheet, a serif title,
 * thin rules between sections, real tables, and at most one strip of real images. Colour is
 * used once, as the subject's accent. Approved by the reviewing doctor on the Dec 2026 samples.
 */

const isMissed = (tag, missed) => Boolean(tag) && missed.has(tag)

/** One muted accent per subject, as in the approved samples; other subjects use the archetype hue. */
const SUBJECT_ACCENT = {
  pathology: 'oklch(42% 0.15 10)',
  microbiology: 'oklch(43% 0.14 295)',
  psm: 'oklch(45% 0.08 185)',
  pharmacology: 'oklch(44% 0.12 255)',
}
const accentOf = (topic) => SUBJECT_ACCENT[topic.subject?.slug] || archetypeOf(topic).hue

const NUMBER_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

/**
 * "t(12;21) [ETV6-RUNX1]: Excellent prognosis" -> the label before the colon in bold, so a list
 * can be skimmed by its keys. Only a short label counts, so a sentence with a colon stays plain.
 */
function Rich({ text }) {
  const s = String(text || '')
  const i = s.indexOf(': ')
  if (i > 0 && i <= 48 && !/[.!?]/.test(s.slice(0, i))) {
    return (
      <>
        <b>{softBreaks(s.slice(0, i))}</b>: {softBreaks(s.slice(i + 2))}
      </>
    )
  }
  return softBreaks(s)
}

/** One section of the sheet: a plain heading over its content, a rule above it. */
const NewTag = () => <p className="rd-new">Only in 10-min</p>

function Section({ id, title, missed, isNew, children, className }) {
  return (
    <section id={id ? `rd-${id}` : undefined} className={cn('rd-section', className)} aria-label={typeof title === 'string' ? title : undefined}>
      {isNew && <NewTag />}
      {title && <h2 className="rd-h2">{title}</h2>}
      {missed && <MissedTag className="mb-3" />}
      {children}
    </section>
  )
}

function Head({ topic, deep, count }) {
  const subject = topic.subject?.name || topic.subject?.code
  return (
    <div className="rd-head">
      <p className="rd-kicker">
        {[subject, topic.subtopic || archetypeOf(topic).label].filter(Boolean).join(' · ')}
      </p>
      <h1 className="rd-title">{topic.title}</h1>
      {topic.oneLiner && <p className="rd-lede">{topic.oneLiner}</p>}
      <p className="rd-meta">
        {deep ? '10-min deep' : '3-min revision'} · {count} sections
      </p>
    </div>
  )
}

/**
 * Opens the report sheet for one photo strip or diagram. The topic screen provides it; without a
 * provider (e.g. a preview) the link is not shown. Visuals go live on the founder's approval, so
 * readers are the check that a wrong image does not stay up.
 */
export const ReportVisualContext = React.createContext(null)

function ReportVisual({ what }) {
  const report = React.useContext(ReportVisualContext)
  if (!report) return null
  return (
    <button type="button" className="rd-report" onClick={() => report(what)}>
      Wrong or unclear? Report it
    </button>
  )
}

/** A strip of real images with what to look at, and the credit the licence asks for. */
/** A photo at full width over the page, with its caption; closes on the button, a tap outside or Escape. */
function PhotoView({ figure: f, onClose }) {
  const close = React.useRef(null)
  React.useEffect(() => {
    const before = document.activeElement
    close.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      before?.focus?.()
    }
  }, [onClose])
  return (
    <div className="rd-view" role="dialog" aria-modal="true" aria-label={f.title} onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={f.src} alt={f.alt} />
        <figcaption>
          <b>{f.title}</b> {f.caption}
          <span className="rd-view-credit">
            {f.credit}, {f.licence}
          </span>
        </figcaption>
      </figure>
      <button ref={close} type="button" className="rd-view-close" onClick={onClose}>
        Close
      </button>
    </div>
  )
}

function Figures({ figures }) {
  const [open, setOpen] = React.useState(null)
  const closeView = React.useCallback(() => setOpen(null), [])
  if (!figures.length) return null
  const cols = figures.length >= 3 ? 'rd-fig-3' : figures.length === 2 ? 'rd-fig-2' : 'rd-fig-1'
  return (
    <>
      {open !== null && <PhotoView figure={figures[open]} onClose={closeView} />}
      <div className={cn('rd-fig', cols)}>
        {figures.map((f, i) => (
          <figure key={i} className="rd-ph">
            <button type="button" className={cn('rd-frame', f.fit === 'zoom' && 'is-zoom')} onClick={() => setOpen(i)} aria-label={`Enlarge photo: ${f.title}`}>
              <img src={f.src} alt={f.alt} loading="lazy" decoding="async" style={f.focus ? { objectPosition: f.focus } : undefined} />
              {Array.isArray(f.ring) && <span aria-hidden="true" className="rd-ring" style={{ left: `${f.ring[0]}%`, top: `${f.ring[1]}%` }} />}
            </button>
            <figcaption>
              <b>{f.title}</b>
              {f.caption}
              {f.reviewed === false && <span className="rd-unreviewed"> · Not yet reviewed</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="rd-credit">
        {figures.length === 1 ? 'Photo' : 'Photos'}:{' '}
        {figures.map((f, i) => (
          <React.Fragment key={i}>
            {i > 0 && '; '}
            {/^https:\/\//i.test(f.source || '') ? (
              <a href={f.source} target="_blank" rel="noopener noreferrer">
                {f.credit}
              </a>
            ) : (
              f.credit
            )}
            , {f.licence}
          </React.Fragment>
        ))}
        .
      </p>
      <ReportVisual what={`Photo: ${figures.map((f) => f.title).join(', ')}`} />
    </>
  )
}

function Facts({ anchors, missed }) {
  return (
    <dl className="rd-facts">
      {anchors.map((a, i) => (
        <div key={i} className={cn(isMissed(a.conceptTag, missed) && 'is-missed')}>
          <dt>
            {a.label}
            {isMissed(a.conceptTag, missed) && <span className="rd-miss"> · missed</span>}
          </dt>
          <dd>{softBreaks(a.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

const BIN = {
  yellow: 'var(--bin-yellow)',
  red: 'var(--bin-red)',
  white: 'var(--bin-white)',
  blue: 'var(--bin-blue)',
  black: 'var(--bin-black)',
  green: 'var(--bin-green)',
}

/** Up to three columns fit a phone as a real table; wider ones become one card per row. */
function Table({ block }) {
  const cols = block.columns
  const stack = cols.length > 3
  return (
    <div className={cn('rd-tw', stack && 'is-stack')} role="region" aria-label={`${block.title}, table`}>
      <table className="rd-table">
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((r, ri) => (
            <tr key={ri}>
              {cols.map((c, ci) =>
                ci === 0 ? (
                  <th key={ci} scope="row">
                    {softBreaks(r[0])}
                  </th>
                ) : (
                  <td key={ci} data-l={c}>
                    {softBreaks(r[ci] || '—')}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Bins({ block }) {
  return (
    <div className="rd-bins">
      {block.items.map((it, i) => (
        <div key={i} className="rd-bin">
          <h3>
            <span aria-hidden="true" className="rd-sw" style={{ background: BIN[it.color] || BIN.blue }} />
            {it.label}
          </h3>
          {it.bullets.length > 0 && (
            <ul>
              {it.bullets.map((b, j) => (
                <li key={j}>{softBreaks(b)}</li>
              ))}
            </ul>
          )}
          {it.treatment && <p className="rd-bin-how">{it.treatment}</p>}
        </div>
      ))}
    </div>
  )
}

function Steps({ block }) {
  if (flowBranches(block.steps)) return <FlowItems items={layoutFlow(block.steps)} />
  return (
    <ol className="rd-steps">
      {block.steps.map((s, i) => (
        <li key={i}>
          {s.condition && <span className="rd-cond">{s.condition}</span>}
          {softBreaks(s.text)}
        </li>
      ))}
    </ol>
  )
}

/**
 * A branching flowchart: steps in reading order, and boxes side by side where the path splits.
 * A branch's condition is its label, so the first step inside a branch does not repeat it.
 */
function FlowItems({ items, inBranch = false }) {
  const out = []
  let run = []
  const flush = () => {
    if (!run.length) return
    out.push(
      <ol key={`s${out.length}`} className="rd-steps">
        {run.map(({ step, n }, i) => (
          <li key={n} data-n={n}>
            {step.condition && !(inBranch && out.length === 0 && i === 0) && <span className="rd-cond">{step.condition}</span>}
            {softBreaks(step.text)}
          </li>
        ))}
      </ol>
    )
    run = []
  }
  items.forEach((it) => {
    if (it.kind === 'step') return run.push(it)
    flush()
    if (it.kind === 'goto') out.push(<p key={`g${out.length}`} className="rd-goto">Then step {it.n}</p>)
    else if (it.kind === 'optional')
      out.push(
        <div key={`o${out.length}`} className="rd-branch is-optional">
          <span className="rd-cond">Only if: {it.when || 'needed'}</span>
          <FlowItems items={it.items} inBranch />
        </div>
      )
    else
      out.push(
        <div key={`f${out.length}`} className="rd-fork">
          {it.branches.map((b, i) => (
            <div key={i} className="rd-branch">
              {b.when && <span className="rd-cond">{b.when}</span>}
              <FlowItems items={b.items} inBranch />
            </div>
          ))}
        </div>
      )
  })
  flush()
  return inBranch ? out : <div className="rd-flow">{out}</div>
}

/**
 * A topic diagram, drawn from data. flow: numbered steps; cycle: steps that return to the start;
 * timeline: steps with a time label; fork: optional lead-in steps, then the branches side by side.
 * The exam point sits under it, so the diagram always says what it is for.
 * In the 3-min view it starts folded: the exam point shows and the drawing opens on a tap, which
 * keeps the view near its length budget (a drawn diagram adds about one phone screen).
 */
function Diagram({ diagram: d, folded = false }) {
  const [open, setOpen] = React.useState(!folded)
  const steps = (d.steps || []).filter((s) => s.text)
  const branches = (d.branches || []).filter((s) => s.text)
  if (!open)
    return (
      <figure className={cn('rd-diagram', 'is-folded')}>
        <figcaption className="rd-exam is-flush">{d.examPoint}</figcaption>
        <button type="button" className="rd-open" aria-expanded="false" onClick={() => setOpen(true)}>
          Show diagram
        </button>
      </figure>
    )
  return (
    <figure className={cn('rd-diagram', `is-${d.type}`)}>
      {d.type === 'timeline' ? (
        <ol className="rd-timeline">
          {steps.map((s, i) => (
            <li key={i}>
              <span className="rd-when">{s.label}</span>
              <span>{softBreaks(s.text)}</span>
            </li>
          ))}
        </ol>
      ) : (
        steps.length > 0 && (
          <ol className="rd-steps">
            {steps.map((s, i) => (
              <li key={i}>
                {s.label && <span className="rd-cond">{s.label}</span>}
                {softBreaks(s.text)}
              </li>
            ))}
          </ol>
        )
      )}
      {d.type === 'cycle' && <p className="rd-goto">Then back to step 1.</p>}
      {d.type === 'fork' && (
        <div className={cn('rd-fork', !steps.length && 'is-flush', branches.length > 2 && 'is-many')}>
          {branches.map((b, i) => (
            <div key={i} className="rd-branch">
              {b.label && <span className="rd-cond">{b.label}</span>}
              <p>{softBreaks(b.text)}</p>
            </div>
          ))}
        </div>
      )}
      <figcaption className="rd-exam">
        {d.examPoint}
        {d.reviewed === false && <span className="rd-unreviewed"> · Not yet reviewed</span>}
      </figcaption>
      {d.reviewed === false && Array.isArray(d.sources) && (
        <p className="rd-sources">
          From: {d.sources.join('; ')}
          {d.note && <><br />Note: {d.note}</>}
        </p>
      )}
      <ReportVisual what={`Diagram: ${d.title}`} />
    </figure>
  )
}

function Groups({ groups }) {
  return (
    <div className="rd-groups">
      {groups.map((g, i) => (
        <div key={i}>
          {g.heading && <h3>{g.heading}</h3>}
          <ul>
            {g.bullets.map((b, j) => (
              <li key={j}>
                <Rich text={b} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/**
 * Block headings without filler: every section is high-yield, so "High-Yield" and
 * "Head-to-Head:" only push the heading onto a second line. The rest of the wording is kept.
 */
const blockTitle = (title) => String(title || '').replace(/^(?:high[- ]yield|head[- ]to[- ]head)\s*:?\s+/i, '').trim()

function Block({ block, missed }) {
  const body =
    block.type === 'comparison_table' ? <Table block={block} /> :
    block.type === 'color_coded_grid' ? <Bins block={block} /> :
    block.type === 'flowchart' ? <Steps block={block} /> :
    block.type === 'structured_bullets' ? <Groups groups={block.groups} /> : null
  if (!body) return null
  return (
    <Section title={blockTitle(block.title)} missed={isMissed(block.conceptTag, missed)}>
      {body}
    </Section>
  )
}

function Why({ items }) {
  return (
    <div className="rd-two">
      {items.map((d, i) => (
        <div key={i} className="rd-box">
          <p className="rd-choose">
            Choose <b>{d.choose}</b>
            {d.over && (
              <>
                {' '}over <s>{d.over}</s>
              </>
            )}
          </p>
          <span className="rd-lbl">Because</span>
          <p>{d.because.replace(/^because\s+/i, '')}</p>
          {d.exception && (
            <>
              <span className="rd-lbl">Exception</span>
              <p className="rd-muted">{d.exception}</p>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

function Traps({ traps }) {
  return (
    <div className="rd-list">
      {traps.map((t, i) => (
        <div key={i}>
          <p className="rd-vs">
            {t.what}
            {t.notWith && (
              <>
                <i> vs </i>
                {t.notWith}
              </>
            )}
          </p>
          {t.how && <p>{t.how}</p>}
          {t.tip && <p className="rd-muted">{t.tip}</p>}
        </div>
      ))}
    </div>
  )
}

function Mnemonics({ items }) {
  return items.map((m, i) => (
    <div key={i} className="rd-mn">
      {m.title && <span className="rd-lbl">{m.title}</span>}
      {m.main && <p className="rd-mn-big">{m.main}</p>}
      {m.note && <p className="rd-muted">{m.note}</p>}
    </div>
  ))
}

function Asks({ asks }) {
  return (
    <div className="rd-asks">
      {asks.map((a, i) =>
        a.a ? (
          <details key={i}>
            <summary>{a.q}</summary>
            <p>{a.a}</p>
          </details>
        ) : (
          <p key={i} className="rd-ask-plain">{a.q}</p>
        )
      )}
    </div>
  )
}

function Rule({ topic, limit }) {
  const g = topic.currentGuidelines
  const updates = Array.isArray(g?.keyUpdates) ? g.keyUpdates.filter(Boolean).slice(0, limit) : []
  return (
    <>
      {updates.length > 0 && <Groups groups={[{ heading: g.program || '', bullets: updates }]} />}
      {g?.examControversyAlert && <p className="rd-note">{g.examControversyAlert}</p>}
    </>
  )
}

function hasRule(topic) {
  const g = topic.currentGuidelines
  return Boolean(g && ((Array.isArray(g.keyUpdates) && g.keyUpdates.some(Boolean)) || g.examControversyAlert))
}

function Links({ items }) {
  return (
    <ul className="rd-links">
      {items.map((c, i) => (
        <li key={i}>
          <b>
            {c.targetTitle}
            {c.targetSubject && <span className="rd-muted"> · {c.targetSubject}</span>}
          </b>
          {c.examIntegrationNote}
        </li>
      ))}
    </ul>
  )
}

function MistakeNote({ count }) {
  if (!count) return null
  return (
    <p className="rd-note rd-note-top">
      You missed {count} {count === 1 ? 'concept' : 'concepts'} in practice. They are marked below.
    </p>
  )
}

function Next({ text, actions }) {
  const shown = actions.filter((a) => a.onClick)
  if (!shown.length) return null
  return (
    <section className="rd-section rd-next">
      <p className="rd-muted">{text}</p>
      <div className="rd-next-btns">
        {shown.map((a, i) => (
          <button key={i} type="button" onClick={a.onClick} className="rd-btn">
            {a.label}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  )
}

/**
 * What the 3-minute view keeps. There is no single shape: a drug topic is revised through its drug
 * choices, a programme or protocol through its current rule, an organism through its short traps.
 * The facts are already specific to the topic (DOC/IOC only where they apply) and always show.
 *
 * Each archetype names what it always keeps (`keep`) and what it adds next while the sheet stays
 * within RAPID_WORDS (`then`, taken one item per kind in turn). A short topic therefore shows in
 * full, a long one keeps its exam core, and a block the reader got wrong in practice always shows.
 * Measured on all 299 topics at 390x844: about 82 words fill one phone screen, so 520 words is
 * about 6.5 screens. The 10-min view always shows everything.
 */
const RAPID_WORDS = 520
const RAPID_PROFILE = {
  DRUG_CLASS: { keep: { blocks: 2, why: 2, traps: 1, mnemonics: 1 }, then: ['traps', 'why', 'blocks', 'mnemonics'] },
  DISEASE_CLINICAL: { keep: { blocks: 2, why: 1, traps: 2, mnemonics: 1 }, then: ['traps', 'blocks', 'why', 'mnemonics'] },
  ORGANISM: { keep: { blocks: 2, why: 1, traps: 1, mnemonics: 1 }, then: ['traps', 'mnemonics', 'why', 'blocks'] },
  PROGRAM_GUIDELINE: { rule: true, keep: { blocks: 2, why: 1, traps: 1, mnemonics: 1 }, then: ['traps', 'why', 'blocks', 'mnemonics'] },
  CLASSIFICATION_PROTOCOL: { rule: true, keep: { blocks: 2, why: 1, traps: 1, mnemonics: 1 }, then: ['traps', 'why', 'blocks', 'mnemonics'] },
  CONCEPT_MECHANISM: { keep: { blocks: 2, why: 1, traps: 1, mnemonics: 1 }, then: ['blocks', 'traps', 'why', 'mnemonics'] },
}
const RULE_ITEMS = 3

const words = (v) =>
  typeof v === 'string' ? v.split(/\s+/).filter(Boolean).length
    : Array.isArray(v) ? v.reduce((n, x) => n + words(x), 0)
      : v && typeof v === 'object' ? Object.values(v).reduce((n, x) => n + words(x), 0) : 0

/** How much of each kind the 3-min view shows for this topic: { blocks: Set of indices, why, traps, mnemonics, rule }. */
function rapidPlan(topic, missed = new Set()) {
  const profile = RAPID_PROFILE[topic.archetype] || RAPID_PROFILE.DISEASE_CLINICAL
  const lists = { blocks: topic.coreBlocks, why: topic.decisionLogic, traps: topic.traps, mnemonics: topic.mnemonics }
  const count = Object.fromEntries(Object.keys(lists).map((k) => [k, Math.min(lists[k].length, profile.keep[k] || 0)]))
  const blocks = new Set(topic.coreBlocks.map((b, i) => i).filter((i) => i < count.blocks || isMissed(topic.coreBlocks[i].conceptTag, missed)))
  const rule = Boolean(profile.rule && hasRule(topic))
  const g = topic.currentGuidelines
  // Diagrams start folded in this view, so only their exam point counts
  const pictures = diagramsFor(topic).filter((d) => !d.deep)
  let used = words([topic.oneLiner, topic.keyAnchors, pictures.map((d) => d.examPoint)]) + (rule ? words([(g.keyUpdates || []).slice(0, RULE_ITEMS), g.examControversyAlert]) : 0)
  Object.keys(lists).forEach((k) => {
    used += k === 'blocks' ? [...blocks].reduce((n, i) => n + words(topic.coreBlocks[i]), 0) : words(lists[k].slice(0, count[k]))
  })
  // Fill in the archetype's order, one item per kind per round, while it fits the budget
  const nextBlock = () => topic.coreBlocks.findIndex((b, i) => !blocks.has(i))
  for (let added = true; added; ) {
    added = false
    for (const k of profile.then) {
      const item = k === 'blocks' ? topic.coreBlocks[nextBlock()] : lists[k][count[k]]
      if (!item || used + words(item) > RAPID_WORDS) continue
      used += words(item)
      if (k === 'blocks') blocks.add(nextBlock())
      else count[k] += 1
      added = true
    }
  }
  return { blocks, why: count.why, traps: count.traps, mnemonics: count.mnemonics, rule }
}

/** The sections a topic has, in reading order, filtered to the view. */
function sectionsFor(topic, deep, missed) {
  const figures = figuresFor(topic).filter((f) => deep || !f.deep)
  const n = topic.keyAnchors.length
  const plan = deep ? null : rapidPlan(topic, missed)
  const take = (list, kind) => (deep ? list : list.slice(0, plan[kind]))
  const out = []
  if (figures.length) out.push({ id: 'see', size: figures.length, title: 'On the slide', body: <Figures figures={figures} /> })
  if (n) out.push({ id: 'facts', size: n, title: n <= 10 ? `${NUMBER_WORDS[n]} ${n === 1 ? 'fact' : 'facts'} to carry into the exam` : 'Facts to carry into the exam', body: <Facts anchors={topic.keyAnchors} missed={missed} /> })
  if (!deep && plan.rule) out.push({ id: 'rule', title: 'The current rule', body: <Rule topic={topic} limit={RULE_ITEMS} /> })
  diagramsFor(topic)
    .filter((d) => deep || !d.deep)
    .forEach((d, i) => out.push({ id: `dg${i}`, title: d.title, body: <Diagram diagram={d} folded={!deep} /> }))
  topic.coreBlocks.forEach((b, i) => {
    if (deep || plan.blocks.has(i)) out.push({ id: `b${i}`, size: 1, block: b })
  })
  const why = take(topic.decisionLogic, 'why')
  if (why.length) out.push({ id: 'why', size: why.length, title: 'Why this, not that', body: <Why items={why} /> })
  if (deep && topic.deepChecklist.length) {
    topic.deepChecklist.forEach((d, i) => {
      if (d.bullets.length) out.push({ id: `d${i}`, title: d.domain || 'More detail', body: <Groups groups={[{ heading: '', bullets: d.bullets }]} /> })
    })
  }
  const traps = take(topic.traps, 'traps')
  if (traps.length) out.push({ id: 'traps', size: traps.length, title: "Don't confuse", body: <Traps traps={traps} /> })
  const mnemonics = take(topic.mnemonics, 'mnemonics')
  if (mnemonics.length) out.push({ id: 'mn', size: mnemonics.length, title: 'Remember it', body: <Mnemonics items={mnemonics} /> })
  if (deep && topic.examinerAsks.length) out.push({ id: 'asks', title: 'What the examiner asks', body: <Asks asks={topic.examinerAsks} /> })
  if (deep && hasRule(topic)) out.push({ id: 'rule', title: topic.currentGuidelines.title ? `Current rule: ${topic.currentGuidelines.title}` : 'The current rule', body: <Rule topic={topic} limit={8} /> })
  if (deep && topic.connectedTopics.length) out.push({ id: 'links', title: 'Connects to', body: <Links items={topic.connectedTopics} /> })
  return out
}

/** What the 10-min view adds to the 3-min one, named, so the 3-min view never hides anything silently. */
function deepAdds(topic, missed) {
  const plan = rapidPlan(topic, missed)
  const adds = topic.coreBlocks
    .filter((b, i) => !plan.blocks.has(i))
    .map((b) => blockTitle(b.title))
    .filter(Boolean)
  const counted = [
    [topic.decisionLogic.length - plan.why, 'choice', 'choices'],
    [topic.traps.length - plan.traps, 'trap', 'traps'],
    [topic.mnemonics.length - plan.mnemonics, 'mnemonic', 'mnemonics'],
  ]
  counted.forEach(([k, one, many]) => k > 0 && adds.push(`${k} more ${k === 1 ? one : many}`))
  if (topic.examinerAsks.length) adds.push('examiner questions')
  return adds
}

/**
 * Marks each 10-min section the 3-min view already showed in full (same section, same number of
 * items). Diagrams are never marked: the 3-min view shows them folded, so the drawing is new here.
 */
function markRead(topic, missed, sections) {
  const rapid = new Map(sectionsFor(topic, false, missed).filter((s) => s.size).map((s) => [s.id, s.size]))
  return sections.map((s) => ({ ...s, read: Boolean(s.size) && rapid.get(s.id) === s.size }))
}

const joinList = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)

/**
 * The topic sheet. In the 10-min view, sections the 3-min view already showed are marked; a reader
 * who arrives from the end of the 3-min view (skipRead) starts at what is new, and can show the rest.
 */
function Sheet({ topic, deep, mistakeTags, skipRead = false, children }) {
  const missed = new Set(mistakeTags)
  const all = deep ? markRead(topic, missed, sectionsFor(topic, true, missed)) : sectionsFor(topic, false, missed)
  const read = all.filter((s) => s.read)
  const canSkip = deep && read.length > 0 && read.length < all.length
  const [showRead, setShowRead] = React.useState(!skipRead)
  const hiding = canSkip && !showRead
  const sections = hiding ? all.filter((s) => !s.read) : all
  const tagNew = deep && canSkip && showRead
  return (
    <article lang="en" className="rd" style={{ '--rd-acc': accentOf(topic) }}>
      <Head topic={topic} deep={deep} count={all.length} />
      {canSkip && skipRead && (
        <div className="rd-read">
          <p>
            {hiding
              ? `Starting at what is new. You read ${read.length} ${read.length === 1 ? 'section' : 'sections'} in the 3-min view.`
              : 'Showing the whole topic. Sections marked "Only in 10-min" are new.'}
          </p>
          <button type="button" className="rd-open" aria-expanded={!hiding} onClick={() => setShowRead(hiding)}>
            {hiding ? 'Show what I read' : 'Hide what I read'}
          </button>
        </div>
      )}
      {deep && sections.length > 4 && (
        <nav className="rd-toc" aria-label="Sections">
          {sections.map((s) => (
            <a key={s.id} href={`#rd-${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`rd-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
              {(s.title || blockTitle(s.block?.title)).replace(/:.*/, '')}
            </a>
          ))}
        </nav>
      )}
      <MistakeNote count={mistakeTags.length} />
      {sections.map((s) =>
        s.block ? (
          <div key={s.id} id={`rd-${s.id}`}>
            {tagNew && !s.read && <NewTag />}
            <Block block={s.block} missed={missed} />
          </div>
        ) : (
          <Section key={s.id} id={s.id} title={s.title} isNew={tagNew && !s.read}>
            {s.body}
          </Section>
        )
      )}
      {children}
    </article>
  )
}

/** 3-minute revision: the essentials of each kind; the rest is named at the end and lives in 10-min. */
export function RapidView({ topic, mistakeTags = [], onDeeper, onPractice }) {
  const adds = deepAdds(topic, new Set(mistakeTags))
  return (
    <Sheet topic={topic} deep={false} mistakeTags={mistakeTags}>
      <Next
        text={adds.length ? `End of the 3-minute version. The 10-min view adds ${joinList(adds)}.` : 'End of the 3-minute version.'}
        actions={[
          { label: 'Continue to 10-min deep', onClick: onDeeper },
          { label: 'Test yourself', onClick: onPractice },
        ]}
      />
    </Sheet>
  )
}

/** 10-minute view: the 3-minute sheet plus the detail, examiner questions, current rule and links. */
export function DeepView({ topic, mistakeTags = [], fromRapid = false, onPractice }) {
  return (
    <Sheet topic={topic} deep mistakeTags={mistakeTags} skipRead={fromRapid}>
      <Next text="End of the topic." actions={[{ label: 'Test yourself', onClick: onPractice }]} />
    </Sheet>
  )
}

export { MissedTag }
