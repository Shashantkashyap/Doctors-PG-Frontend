/**
 * Checks that every diagram in src/data/diagramDrafts.json says only what its topic already says.
 *
 * For each diagram, every number in its text (steps, branches, exam point, caption) must appear in
 * the topic's content: a missing number is an ERROR (a new dose, cutoff or duration is the most
 * dangerous kind of new fact). Every longer word must appear in the content too, loosely matched;
 * missing words are listed as WARN for a person to read, because rewording is allowed.
 * Also checks that each diagram names its sources and that ids are unique within a topic.
 *
 * Content comes from the read-only snapshot written by the backend's export_topic_content.js:
 *
 *   npm run diagrams:facts -- [--content <dir>] [--slugs a,b]
 *
 * Exit code 1 when any ERROR is found.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : fallback
}
const CONTENT = arg('content', path.resolve(here, '../../PG Backend/backend/data/topic-content'))
const ONLY = (arg('slugs', '') || '').split(',').filter(Boolean)
const drafts = JSON.parse(fs.readFileSync(path.resolve(here, '../src/data/diagramDrafts.json'), 'utf8'))

const STOP = new Set(
  'mostly mainly short small three enough people person usual becomes spread about above after again along also among because before being below between both cannot could does doing during each either every first from further have having here into itself just later least less many more most much must never next only other over same should since some still such than that their them then there these they this those through under until very what when where which while whose will with within without would your always often usually first second third every keeps leave leaves makes means needs need goes gets give gives given taken takes shows show seen enter enters reach reaches back turns turn stays stay happens path split splits which test tests used uses using whole'.split(' ')
)
const flat = (v) => (typeof v === 'string' ? v : Array.isArray(v) ? v.map(flat).join(' ') : v && typeof v === 'object' ? Object.values(v).map(flat).join(' ') : v == null ? '' : String(v))
const norm = (s) => s.toLowerCase().replace(/[–—−]/g, '-').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/\s+/g, ' ')
const numbers = (s) => [...new Set((norm(s).match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(',', '')))]
const words = (s) => [...new Set((norm(s).match(/[a-z][a-z-]{4,}/g) || []).filter((w) => !STOP.has(w)))]
const hasWord = (content, w) => {
  if (content.includes(w)) return true
  const stem = w.replace(/(ations?|ing|ed|es|s|ly|al|ic|ous|ive)$/, '')
  return stem.length >= 5 && content.includes(stem)
}

let errors = 0
let warns = 0
for (const [slug, list] of Object.entries(drafts)) {
  if (slug.startsWith('_') || (ONLY.length && !ONLY.includes(slug))) continue
  const file = path.join(CONTENT, `${slug}.json`)
  if (!fs.existsSync(file)) {
    console.log(`ERROR ${slug}: no content snapshot at ${file} (run export_topic_content.js, or the slug is wrong)`)
    errors++
    continue
  }
  const content = norm(flat(JSON.parse(fs.readFileSync(file, 'utf8'))))
  const contentNumbers = new Set(numbers(content))
  const ids = new Set()
  for (const d of list) {
    const label = `${slug} / ${d.id}`
    if (ids.has(d.id)) (console.log(`ERROR ${label}: duplicate id`), errors++)
    ids.add(d.id)
    if (!Array.isArray(d.sources) || !d.sources.length) (console.log(`ERROR ${label}: no sources`), errors++)
    const text = flat([d.steps, d.branches, d.examPoint, d.caption])
    const missingNumbers = numbers(text).filter((n) => !contentNumbers.has(n))
    if (missingNumbers.length) (console.log(`ERROR ${label}: numbers not in the topic: ${missingNumbers.join(', ')}`), errors++)
    const missingWords = words(text).filter((w) => !hasWord(content, w))
    if (missingWords.length) (console.log(`WARN  ${label}: words not in the topic (check meaning): ${missingWords.join(', ')}`), warns++)
  }
}
console.log(`\n${errors} error(s), ${warns} warning(s)`)
process.exitCode = errors ? 1 : 0
