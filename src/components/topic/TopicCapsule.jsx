import React, { useState } from 'react'
import { AlertTriangle, ArrowRight, Bug, Check, ChevronDown, ClipboardList, Eye, Landmark, Lightbulb, Link2, Pill, Scale, Stethoscope, Target } from 'lucide-react'
import Checklist from '../Checklist'
import { CoreBlock, CompactBlock, MissedTag, Panel, brief, softBreaks } from './TopicBlocks'
import { archetypeOf } from '../../utils/topicContract'
import { cn } from '../../utils/cn'

const isMissed = (tag, missed) => Boolean(tag) && missed.has(tag)

const ICONS = {
  DRUG_CLASS: Pill,
  DISEASE_CLINICAL: Stethoscope,
  CLASSIFICATION_PROTOCOL: ClipboardList,
  CONCEPT_MECHANISM: Lightbulb,
  PROGRAM_GUIDELINE: Landmark,
  ORGANISM: Bug,
}

/**
 * Each kind of topic is read differently, so each gets its own order, titles and fact layout:
 * a drug is learnt as choices, a disease as clues, a protocol as numbers, an organism as an ID card.
 */
export const LAYOUTS = {
  DRUG_CLASS: {
    anchors: { title: 'Drug facts', note: 'Drug of choice, mechanism, signature toxicity', style: 'list' },
    why: 'Choose this drug, not that',
    rapid: ['anchors', 'why', 'blocks', 'traps', 'mnemonics', 'asks'],
  },
  DISEASE_CLINICAL: {
    anchors: { title: 'Diagnosis at a glance', note: 'The clues that give it away', style: 'tiles' },
    why: 'Pick this, not the lookalike',
    rapid: ['anchors', 'blocks', 'asks', 'why', 'traps', 'mnemonics'],
  },
  CLASSIFICATION_PROTOCOL: {
    anchors: { title: 'Rules in numbers', note: 'Cut-offs and limits examiners ask', style: 'stats' },
    why: 'This rule, not that',
    rapid: ['rule', 'blocks', 'anchors', 'why', 'asks', 'traps'],
  },
  PROGRAM_GUIDELINE: {
    anchors: { title: 'Programme in numbers', note: 'Targets, schedules and doses', style: 'stats' },
    why: 'This rule, not that',
    rapid: ['rule', 'anchors', 'blocks', 'why', 'asks', 'traps'],
  },
  ORGANISM: {
    anchors: { title: 'Organism ID card', note: 'Identify it, name its weapon, treat it', style: 'idcard' },
    why: 'Why this, not that',
    rapid: ['anchors', 'blocks', 'why', 'asks', 'traps', 'mnemonics'],
  },
  CONCEPT_MECHANISM: {
    anchors: { title: 'Core principles', note: 'The ideas every question builds on', style: 'numbered' },
    why: 'Why this, not that',
    rapid: ['blocks', 'anchors', 'why', 'asks', 'traps', 'mnemonics'],
  },
}
const layoutOf = (topic) => LAYOUTS[topic.archetype] || LAYOUTS.DISEASE_CLINICAL

/** The one line to remember, on the archetype's colour. */
function Hero({ topic, compact }) {
  const arch = archetypeOf(topic)
  const Icon = ICONS[topic.archetype] || Stethoscope
  return (
    <section className="glass arch-tint relative overflow-hidden px-4 py-5 sm:px-5 flex flex-col gap-2.5">
      <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-1" style={{ background: 'var(--arch)' }} />
      <Icon aria-hidden="true" className="absolute -right-3 -bottom-4 w-24 h-24 opacity-[0.07] arch-text" strokeWidth={1.5} />
      <p className="text-xs font-medium arch-text">
        <Icon className="w-3.5 h-3.5 inline-block align-[-2px] mr-1.5" aria-hidden="true" />
        {arch.label}
        {topic.subtopic && <span className="text-muted font-normal"> · {topic.subtopic}</span>}
      </p>
      {topic.oneLiner ? (
        <p className={cn('relative font-display text-ink text-pretty leading-snug', compact ? 'text-sm' : 'text-[1.02rem]')}>{topic.oneLiner}</p>
      ) : (
        <p className="text-sm text-ink-2">The facts below are the ones examiners ask most.</p>
      )}
    </section>
  )
}

function MissFlag() {
  return (
    <span className="text-warn inline-flex items-center gap-1">
      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
      missed
    </span>
  )
}

// "Strictly 48 hours (prior…)" -> "48 hours". A number without a unit (Copper T 380A) is never enlarged.
const NUMBER = /(?<![A-Za-z\d])(\d+(?:[.,]\d+)?%?(?:\s*(?:-|–|to)\s*\d+(?:[.,]\d+)?)?\s*(?:%|hours?|hrs?|days?|weeks?|months?|years?|yrs?|mg|mcg|mL|ml|kg|IU|units?|°C|cm|mm|doses?|lakh|crore)(?![A-Za-z]))/i

function AnchorBody({ style, anchors, missed }) {
  if (style === 'stats') {
    return (
      <ul className="grid grid-cols-2 gap-2">
        {anchors.map((a, i) => {
          const m = NUMBER.exec(a.value)
          const miss = isMissed(a.conceptTag, missed)
          const big = m && m[1].trim().length <= 14 ? m[1].trim() : null
          return (
            <li key={i} className={cn('rounded-input bg-paper-3 border border-rule p-3 flex flex-col gap-1 min-w-0', !big && 'col-span-2', miss && 'missed-ring')}>
              <p className="text-xs text-muted break-words">{a.label} {miss && <MissFlag />}</p>
              {big && <p className="font-display font-bold text-2xl leading-none tabular arch-text break-words">{big}</p>}
              <p className={cn('break-words', big ? 'text-xs text-ink-2' : 'text-sm text-ink')}>{softBreaks(a.value)}</p>
            </li>
          )
        })}
      </ul>
    )
  }
  if (style === 'idcard') {
    return (
      <div className="rounded-input border-2 border-dashed overflow-hidden" style={{ borderColor: 'color-mix(in oklch, var(--arch) 35%, transparent)' }}>
        <dl className="divide-y divide-dashed divide-[var(--color-rule)] bg-paper-3">
          {anchors.map((a, i) => {
            const miss = isMissed(a.conceptTag, missed)
            return (
              <div key={i} className={cn('px-3.5 py-2.5 grid grid-cols-[minmax(0,6.5rem)_1fr] gap-3', miss && 'missed-ring')}>
                <dt className="text-2xs uppercase tracking-wide font-medium arch-text pt-0.5 break-words">{a.label} {miss && <MissFlag />}</dt>
                <dd className="text-sm text-ink break-words">{softBreaks(a.value)}</dd>
              </div>
            )
          })}
        </dl>
      </div>
    )
  }
  if (style === 'tiles') {
    return (
      <ul className="flex flex-col gap-2">
        {anchors.map((a, i) => {
          const miss = isMissed(a.conceptTag, missed)
          return (
            <li key={i} className={cn('rounded-input arch-tint px-3.5 py-3 flex flex-col gap-1 min-w-0', miss && 'missed-ring')}>
              <p className="text-xs arch-text font-medium inline-flex items-center gap-1.5 flex-wrap">{a.label} {miss && <MissFlag />}</p>
              <p className="text-[0.95rem] text-ink break-words">{softBreaks(a.value)}</p>
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <dl className="rows border-y border-rule">
      {anchors.map((a, i) => {
        const miss = isMissed(a.conceptTag, missed)
        return (
          <div key={i} className={cn('py-3 flex gap-3 min-w-0', miss && 'missed-ring pl-3 -ml-1')}>
            {style === 'numbered' && (
              <span aria-hidden="true" className="font-display font-bold arch-text tabular w-5 shrink-0 pt-0.5">{i + 1}</span>
            )}
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              <dt className={cn('text-xs inline-flex items-center gap-1.5 flex-wrap', style === 'list' ? 'arch-text font-medium' : 'text-muted')}>
                {a.label}
                {miss && <MissFlag />}
              </dt>
              <dd className="text-[0.95rem] text-ink break-words">{softBreaks(a.value)}</dd>
            </div>
          </div>
        )
      })}
    </dl>
  )
}

/** Label / value facts, laid out the way this kind of topic is learnt. */
function Anchors({ topic, missed }) {
  const anchors = topic.keyAnchors
  if (!anchors.length) return null
  const { title, note, style } = layoutOf(topic).anchors
  return (
    <Panel title={title} note={note}>
      <AnchorBody style={style} anchors={anchors} missed={missed} />
    </Panel>
  )
}

/** Programmes and protocols: what the current rule says, before anything else. */
function CurrentRule({ topic, limit = 3 }) {
  const g = topic.currentGuidelines
  const updates = Array.isArray(g?.keyUpdates) ? g.keyUpdates.filter(Boolean) : []
  if (!g || (!updates.length && !g.examControversyAlert)) return null
  return (
    <Panel title="The current rule" note={g.program || g.title}>
      {updates.length > 0 && (
        <ul className="flex flex-col gap-2">
          {updates.slice(0, limit).map((u, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-ink-2">
              <Check className="w-4 h-4 arch-text shrink-0 mt-0.5" aria-hidden="true" />
              <span className="flex-1 min-w-0 break-words">{u}</span>
            </li>
          ))}
        </ul>
      )}
      {g.examControversyAlert && (
        <p className="text-sm text-ink-2 flex items-start gap-2 bg-warn-soft rounded-chip px-2.5 py-2 break-words">
          <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <span className="text-ink font-medium">Old books vs exam key: </span>
            {g.examControversyAlert}
          </span>
        </p>
      )}
    </Panel>
  )
}

/** "Choose X over Y because…, unless…": the reasoning examiners test, one card each. */
function WhyThis({ items, title = 'Why this, not that' }) {
  if (!items.length) return null
  return (
    <Panel title={title} note="The choice and the reason behind it">
      <ul className="flex flex-col gap-2.5">
        {items.map((d, i) => (
          <li key={i} className="rounded-input border border-rule bg-paper-3 p-3.5 flex flex-col gap-2">
            <p className="flex items-center gap-2 flex-wrap text-sm">
              <span className="font-display font-bold text-ink">{d.choose}</span>
              {d.over && (
                <>
                  <span className="text-xs text-muted">over</span>
                  <span className="text-ink-2 line-through decoration-muted">{d.over}</span>
                </>
              )}
            </p>
            <p className="text-sm text-ink-2 break-words">
              <span className="arch-text font-medium">Because </span>
              {d.because.replace(/^because\s+/i, '')}
            </p>
            {d.exception && (
              <p className="text-sm text-ink-2 break-words flex items-start gap-2 bg-warn-soft rounded-chip px-2.5 py-2">
                <Scale className="w-4 h-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <span className="text-ink font-medium">Exception: </span>
                  {d.exception}
                </span>
              </p>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/** Viva questions: try to answer first, then reveal. */
function ExaminerAsks({ asks, limit }) {
  const [open, setOpen] = useState({})
  const [showAll, setShowAll] = useState(false)
  if (!asks.length) return null
  const shown = showAll || !limit ? asks : asks.slice(0, limit)
  return (
    <Panel title="What the examiner asks" note="Answer in your head, then tap to check">
      <ul className="flex flex-col gap-2">
        {shown.map((a, i) => {
          const isOpen = Boolean(open[i]) || !a.a
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => a.a && setOpen((p) => ({ ...p, [i]: !p[i] }))}
                aria-expanded={a.a ? isOpen : undefined}
                className={cn(
                  'w-full text-left rounded-input border px-3.5 py-3 flex flex-col gap-1.5 transition-colors duration-short ease-out',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                  a.a ? 'cursor-pointer' : 'cursor-default',
                  isOpen ? 'border-rule bg-paper-3' : 'border-transparent bg-[var(--well-fill)] hover:border-rule'
                )}
              >
                <span className="flex items-start gap-2.5 text-sm text-ink">
                  <span aria-hidden="true" className="font-display font-bold arch-text tabular shrink-0">Q{i + 1}</span>
                  <span className="flex-1 min-w-0 break-words">{a.q}</span>
                  {a.a && !isOpen && <Eye className="w-4 h-4 text-muted shrink-0 mt-0.5" aria-hidden="true" />}
                </span>
                {a.a &&
                  (isOpen ? (
                    <span className="text-sm text-ink-2 pl-8 break-words">
                      <span className="text-success font-medium">Answer: </span>
                      {a.a}
                    </span>
                  ) : (
                    <span className="text-xs text-muted pl-8">Tap to reveal the answer</span>
                  ))}
              </button>
            </li>
          )
        })}
      </ul>
      {limit && asks.length > limit && (
        <button type="button" onClick={() => setShowAll((v) => !v)} className="btn btn-ghost self-start -ml-3 text-accent">
          {showAll ? 'Show fewer' : `Show all ${asks.length} questions`}
          <ChevronDown className={cn('w-4 h-4 transition-transform duration-short', showAll && 'rotate-180')} aria-hidden="true" />
        </button>
      )}
    </Panel>
  )
}

function Traps({ traps, limit }) {
  if (!traps.length) return null
  traps = limit ? traps.slice(0, limit) : traps
  return (
    <Panel title="Don't confuse" note="Where marks are lost">
      <ul className="flex flex-col gap-2.5">
        {traps.map((t, i) => (
          <li key={i} className="rounded-input bg-error-soft px-3.5 py-3 flex flex-col gap-1.5">
            <p className="text-sm text-ink font-medium flex items-start gap-2 flex-wrap">
              <AlertTriangle className="w-4 h-4 text-error shrink-0 mt-0.5" aria-hidden="true" />
              <span className="flex-1 min-w-0">
                {t.what}
                {t.notWith && (
                  <>
                    <span className="text-muted font-normal"> vs </span>
                    {t.notWith}
                  </>
                )}
              </span>
            </p>
            {t.how && <p className="text-sm text-ink-2 pl-6 break-words">{t.how}</p>}
            {t.tip && <p className="text-xs text-ink-2 pl-6">{t.tip}</p>}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Mnemonics({ mnemonics, limit }) {
  if (!mnemonics.length) return null
  mnemonics = limit ? mnemonics.slice(0, limit) : mnemonics
  return (
    <Panel title="Memory hooks">
      <ul className="flex flex-col gap-2.5">
        {mnemonics.map((m, i) => (
          <li key={i} className="rounded-input border border-dashed border-rule px-3.5 py-3 flex flex-col gap-1.5">
            {m.title && (
              <p className="text-xs text-muted inline-flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-warn" aria-hidden="true" />
                {m.title}
              </p>
            )}
            {m.main && <p className="text-sm text-ink break-words">{m.main}</p>}
            {m.note && <p className="text-xs text-ink-2 break-words">{m.note}</p>}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Connected({ items }) {
  if (!items.length) return null
  return (
    <Panel title="Connects to" note="Where this topic shows up in other subjects">
      <ul className="flex flex-col gap-3">
        {items.map((c, i) => (
          <li key={i} className="flex items-start gap-3">
            <Link2 className="w-4 h-4 text-muted shrink-0 mt-1" aria-hidden="true" />
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <p className="text-sm text-ink">
                {c.targetTitle}
                {c.targetSubject && <span className="text-xs text-muted"> · {c.targetSubject}</span>}
              </p>
              {c.examIntegrationNote && <p className="text-sm text-ink-2 break-words">{c.examIntegrationNote}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/** Banner when practice found gaps: says how many and that they are marked below. */
function MistakeBanner({ count }) {
  if (!count) return null
  return (
    <p className="glass px-4 py-3 text-sm text-ink-2 flex items-start gap-2.5">
      <Target className="w-4 h-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
      <span>
        You missed <span className="text-ink tabular">{count}</span> {count === 1 ? 'concept' : 'concepts'} in practice. They are marked in amber below.
      </span>
    </p>
  )
}

function NextStep({ label, sub, onClick }) {
  if (!onClick) return null
  return (
    <button type="button" onClick={onClick} className="glass press px-4 py-4 flex items-center justify-between gap-3 text-left cursor-pointer">
      <span className="flex flex-col gap-0.5 min-w-0">
        <span className="font-display font-bold text-ink">{label}</span>
        <span className="text-sm text-ink-2">{sub}</span>
      </span>
      <ArrowRight className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
    </button>
  )
}

/** Every table, algorithm and list of the topic, condensed: the whole topic, revision-sized. */
function RevisionSheet({ blocks, missed }) {
  if (!blocks.length) return null
  return (
    <Panel title="Revision sheet" note="Every table and list of this topic, cut to what you revise">
      <div className="flex flex-col gap-4 divide-y divide-[var(--color-rule)] [&>*:not(:first-child)]:pt-4">
        {blocks.map((b, i) => (
          <CompactBlock key={i} block={b} missed={isMissed(b.conceptTag, missed)} />
        ))}
      </div>
    </Panel>
  )
}

/** "Choose X over Y because…" as one line each. */
function WhyThisBrief({ items, title }) {
  if (!items.length) return null
  return (
    <Panel title={title} note="The choice and the one-line reason">
      <ul className="flex flex-col gap-2">
        {items.map((d, i) => (
          <li key={i} className="text-sm text-ink-2 break-words">
            <span className="font-display font-bold text-ink">{d.choose}</span>
            {d.over && (
              <>
                <span className="text-muted"> over </span>
                <span className="text-ink">{d.over}</span>
              </>
            )}
            <span className="text-muted">: </span>
            {brief(d.because.replace(/^because\s+/i, ''), 110)}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function TrapsBrief({ traps }) {
  if (!traps.length) return null
  return (
    <Panel title="Don't confuse">
      <ul className="flex flex-col gap-2">
        {traps.slice(0, 3).map((t, i) => (
          <li key={i} className="text-sm text-ink-2 flex gap-2 items-start break-words">
            <AlertTriangle className="w-3.5 h-3.5 text-error shrink-0 mt-1" aria-hidden="true" />
            <span className="min-w-0">
              <span className="text-ink font-medium">
                {t.what}
                {t.notWith && <span className="text-muted font-normal"> vs </span>}
                {t.notWith}
              </span>
              {t.how && <>: {brief(t.how, 100)}</>}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/**
 * 3-minute card: the whole topic, revision-sized. Same coverage as the 10-minute view (every
 * fact, every table, every choice), each cut to its first clause; the full detail, deep
 * checklist and remaining questions stay in the 10-minute view.
 */
export function RapidView({ topic, mistakeTags = [], onDeeper, onPractice }) {
  const missed = new Set(mistakeTags)
  const layout = layoutOf(topic)
  const parts = {
    rule: () => <CurrentRule topic={topic} limit={2} />,
    anchors: () => <Anchors topic={topic} missed={missed} />,
    blocks: () => <RevisionSheet blocks={topic.coreBlocks} missed={missed} />,
    why: () => <WhyThisBrief items={topic.decisionLogic} title={layout.why} />,
    traps: () => <TrapsBrief traps={topic.traps} />,
    mnemonics: () => <Mnemonics mnemonics={topic.mnemonics} limit={1} />,
    asks: () => <ExaminerAsks asks={topic.examinerAsks} limit={3} />,
  }
  return (
    <div className="flex flex-col gap-3" style={{ '--arch': archetypeOf(topic).hue }}>
      <Hero topic={topic} />
      <MistakeBanner count={mistakeTags.length} />
      {layout.rapid.map((key) => (
        <React.Fragment key={key}>{parts[key]()}</React.Fragment>
      ))}
      <NextStep label="Full detail in 10 minutes" sub="Complete tables, deep checklist, every trap and question" onClick={onDeeper} />
      <NextStep label="Test yourself" sub="Exam-style MCQs on this topic, each option explained" onClick={onPractice} />
    </div>
  )
}

/** 10-minute view: everything on the topic, the 3-minute card's facts included. */
export function DeepView({ topic, mistakeTags = [], onPractice }) {
  const missed = new Set(mistakeTags)
  const layout = layoutOf(topic)
  const checklist = topic.deepChecklist
  return (
    <div className="flex flex-col gap-3" style={{ '--arch': archetypeOf(topic).hue }}>
      <Hero topic={topic} compact />
      <MistakeBanner count={mistakeTags.length} />
      <Anchors topic={topic} missed={missed} />
      {topic.coreBlocks.map((b, i) => (
        <CoreBlock key={i} block={b} missed={isMissed(b.conceptTag, missed)} />
      ))}
      <WhyThis items={topic.decisionLogic} title={layout.why} />
      {checklist.length > 0 && (
        <section className="flex flex-col gap-2" aria-label="Deep checklist">
          <h2 className="text-base px-1 pt-2">Deep checklist</h2>
          <Checklist checklist={checklist} />
        </section>
      )}
      <Traps traps={topic.traps} />
      <Mnemonics mnemonics={topic.mnemonics} />
      <CurrentRule topic={topic} limit={8} />
      <ExaminerAsks asks={topic.examinerAsks} />
      <Connected items={topic.connectedTopics} />
      <NextStep label="Test yourself" sub="Exam-style MCQs on this topic, each option explained" onClick={onPractice} />
    </div>
  )
}

export { MissedTag }
