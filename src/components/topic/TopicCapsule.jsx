import React from 'react'
import { ArrowRight } from 'lucide-react'
import { MissedTag, softBreaks } from './TopicBlocks'
import { archetypeOf } from '../../utils/topicContract'
import { figuresFor } from '../../data/topicFigures'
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
function Section({ id, title, missed, children, className }) {
  return (
    <section id={id ? `rd-${id}` : undefined} className={cn('rd-section', className)} aria-label={typeof title === 'string' ? title : undefined}>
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

/** A strip of real images with what to look at, and the credit the licence asks for. */
function Figures({ figures }) {
  if (!figures.length) return null
  const cols = figures.length >= 3 ? 'rd-fig-3' : figures.length === 2 ? 'rd-fig-2' : 'rd-fig-1'
  return (
    <>
      <div className={cn('rd-fig', cols)}>
        {figures.map((f, i) => (
          <figure key={i} className="rd-ph">
            <div className={cn('rd-frame', f.fit === 'zoom' && 'is-zoom')}>
              <img src={f.src} alt={f.alt} loading="lazy" decoding="async" style={f.focus ? { objectPosition: f.focus } : undefined} />
              {Array.isArray(f.ring) && <span aria-hidden="true" className="rd-ring" style={{ left: `${f.ring[0]}%`, top: `${f.ring[1]}%` }} />}
            </div>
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
 * What the 3-minute view keeps: enough to revise the topic for the exam, about 5.5 to 6.5 phone
 * screens. Measured on all 299 topics at 390x844, the full sheet ran to a median 6.7 screens
 * (max 10.5). The first two core blocks carry most of what is revised (the main table, then the
 * high-yield pearls or flowchart), so both stay; the 10-min view shows everything.
 */
const RAPID = { blocks: 2, why: 1, traps: 2, mnemonics: 1 }

/** The sections a topic has, in reading order, filtered to the view. */
function sectionsFor(topic, deep, missed) {
  const figures = figuresFor(topic).filter((f) => deep || !f.deep)
  const n = topic.keyAnchors.length
  const take = (list, max) => (deep ? list : list.slice(0, max))
  const out = []
  if (figures.length) out.push({ id: 'see', title: 'On the slide', body: <Figures figures={figures} /> })
  if (n) out.push({ id: 'facts', title: n <= 10 ? `${NUMBER_WORDS[n]} ${n === 1 ? 'fact' : 'facts'} to carry into the exam` : 'Facts to carry into the exam', body: <Facts anchors={topic.keyAnchors} missed={missed} /> })
  if (!deep && topic.archetype === 'PROGRAM_GUIDELINE' && hasRule(topic)) out.push({ id: 'rule', title: 'The current rule', body: <Rule topic={topic} limit={3} /> })
  // A block holding a concept the reader got wrong in practice stays in the 3-min view
  topic.coreBlocks.forEach((b, i) => {
    if (deep || i < RAPID.blocks || isMissed(b.conceptTag, missed)) out.push({ id: `b${i}`, block: b })
  })
  const why = take(topic.decisionLogic, RAPID.why)
  if (why.length) out.push({ id: 'why', title: 'Why this, not that', body: <Why items={why} /> })
  if (deep && topic.deepChecklist.length) {
    topic.deepChecklist.forEach((d, i) => {
      if (d.bullets.length) out.push({ id: `d${i}`, title: d.domain || 'More detail', body: <Groups groups={[{ heading: '', bullets: d.bullets }]} /> })
    })
  }
  const traps = take(topic.traps, RAPID.traps)
  if (traps.length) out.push({ id: 'traps', title: "Don't confuse", body: <Traps traps={traps} /> })
  const mnemonics = take(topic.mnemonics, RAPID.mnemonics)
  if (mnemonics.length) out.push({ id: 'mn', title: 'Remember it', body: <Mnemonics items={mnemonics} /> })
  if (deep && topic.examinerAsks.length) out.push({ id: 'asks', title: 'What the examiner asks', body: <Asks asks={topic.examinerAsks} /> })
  if (deep && hasRule(topic)) out.push({ id: 'rule', title: topic.currentGuidelines.title ? `Current rule: ${topic.currentGuidelines.title}` : 'The current rule', body: <Rule topic={topic} limit={8} /> })
  if (deep && topic.connectedTopics.length) out.push({ id: 'links', title: 'Connects to', body: <Links items={topic.connectedTopics} /> })
  return out
}

/** What the 10-min view adds to the 3-min one, named, so the 3-min view never hides anything silently. */
function deepAdds(topic, missed) {
  const more = (list, max) => Math.max(0, list.length - max)
  const adds = topic.coreBlocks
    .filter((b, i) => i >= RAPID.blocks && !isMissed(b.conceptTag, missed))
    .map((b) => blockTitle(b.title))
    .filter(Boolean)
  const counted = [
    [more(topic.decisionLogic, RAPID.why), 'choice', 'choices'],
    [more(topic.traps, RAPID.traps), 'trap', 'traps'],
    [more(topic.mnemonics, RAPID.mnemonics), 'mnemonic', 'mnemonics'],
  ]
  counted.forEach(([k, one, many]) => k && adds.push(`${k} more ${k === 1 ? one : many}`))
  if (topic.examinerAsks.length) adds.push('examiner questions')
  return adds
}

const joinList = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)

function Sheet({ topic, deep, mistakeTags, children }) {
  const missed = new Set(mistakeTags)
  const sections = sectionsFor(topic, deep, missed)
  return (
    <article lang="en" className="rd" style={{ '--rd-acc': accentOf(topic) }}>
      <Head topic={topic} deep={deep} count={sections.length} />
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
            <Block block={s.block} missed={missed} />
          </div>
        ) : (
          <Section key={s.id} id={s.id} title={s.title}>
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
export function DeepView({ topic, mistakeTags = [], onPractice }) {
  return (
    <Sheet topic={topic} deep mistakeTags={mistakeTags}>
      <Next text="End of the topic." actions={[{ label: 'Test yourself', onClick: onPractice }]} />
    </Sheet>
  )
}

export { MissedTag }
