import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { layoutFlow, flowBranches } from '../../src/utils/flowLayout.js'

const step = (id, next = [], condition = '') => ({ id, text: `step ${id}`, next, condition })
const ids = (items, out = []) => {
  for (const it of items) {
    if (it.kind === 'step') out.push(it.step.id)
    if (it.kind === 'optional') ids(it.items, out)
    if (it.kind === 'fork') it.branches.forEach((b) => ids(b.items, out))
  }
  return out
}

test('a linear flowchart is not treated as branching', () => {
  const steps = [step('1', ['2']), step('2', ['3']), step('3')]
  assert.equal(flowBranches(steps), false)
  assert.deepEqual(layoutFlow(steps).map((i) => i.kind), ['step', 'step', 'step'])
})

test('alternatives become a fork, not a sequence (paracetamol shape)', () => {
  const steps = [
    step('1', ['2', '3']),
    step('2', ['3'], 'Arrival <= 2 hours'),
    step('3', ['4', '5']),
    step('4', ['6'], 'Nomogram positive'),
    step('5', [], 'Nomogram negative'),
    step('6'),
  ]
  const items = layoutFlow(steps)
  assert.deepEqual(items.map((i) => i.kind), ['step', 'optional', 'step', 'fork'])
  assert.equal(items[1].when, 'Arrival <= 2 hours')
  const fork = items[3]
  assert.deepEqual(fork.branches.map((b) => b.when), ['Nomogram positive', 'Nomogram negative'])
  assert.deepEqual(ids(fork.branches[0].items), ['4', '6'])
  assert.deepEqual(ids(fork.branches[1].items), ['5'])
})

test('branches that rejoin continue after the fork', () => {
  const steps = [step('a', ['b', 'c']), step('b', ['d']), step('c', ['d']), step('d')]
  const items = layoutFlow(steps)
  assert.deepEqual(items.map((i) => i.kind), ['step', 'fork', 'step'])
  assert.equal(items[2].step.id, 'd')
})

test('every step appears exactly once, even unreachable ones', () => {
  const steps = [step('1', ['2', '3']), step('2'), step('3'), step('orphan')]
  const all = ids(layoutFlow(steps))
  assert.deepEqual([...all].sort(), ['1', '2', '3', 'orphan'])
})

test('topic diagrams have valid shapes, sources, and say who approved them', () => {
  const drafts = JSON.parse(fs.readFileSync(new URL('../../src/data/diagramDrafts.json', import.meta.url)))
  for (const [slug, list] of Object.entries(drafts)) {
    if (slug.startsWith('_')) continue
    for (const d of list) {
      const steps = d.steps || []
      const branches = d.branches || []
      assert.ok(['flow', 'cycle', 'fork', 'timeline'].includes(d.type), `${slug}: type`)
      assert.ok(d.title && d.title.length <= 80 && d.examPoint && d.examPoint.length <= 200, `${slug}: title/examPoint`)
      assert.ok([...steps, ...branches].every((s) => s.text.length <= 160 && (s.label || '').length <= 40), `${slug}: lengths`)
      if (d.type === 'fork') assert.ok(branches.length >= 2 && branches.length <= 4 && steps.length <= 4, `${slug}: fork`)
      else assert.ok(steps.length >= 2 && steps.length <= 8 && !branches.length, `${slug}: steps`)
      if (d.type === 'timeline') assert.ok(steps.every((s) => s.label), `${slug}: timeline labels`)
      assert.equal(typeof d.reviewed, 'boolean', `${slug}: reviewed`)
      if (d.reviewed) assert.ok(d.reviewedBy && d.reviewedAt, `${slug}: approved by whom, when`)
      assert.ok(d.sources?.length, `${slug}: sources`)
    }
  }
})
