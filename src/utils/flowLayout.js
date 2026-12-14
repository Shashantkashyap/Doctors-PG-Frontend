/**
 * Turns a flowchart block (steps linked by `next`) into a reading order a phone can show top to
 * bottom: plain steps, and forks where the path splits. Shown as a flat numbered list, a fork
 * reads as a sequence ("start NAC", then "stop treatment"), which is wrong.
 *
 * Output items:
 *   { kind: 'step', step, n }                 one step, numbered in reading order
 *   { kind: 'fork', branches: [{ when, items }] }   the path splits; branches rejoin at the next item
 *   { kind: 'optional', when, items }        a detour taken only sometimes; the path then goes on
 *   { kind: 'goto', n }                       this branch continues at step n, shown elsewhere
 *
 * `when` is the condition of the branch's first step. Every step appears exactly once; steps no
 * path reaches are added at the end, so nothing is dropped.
 */
export function layoutFlow(steps) {
  const byId = new Map(steps.map((s) => [s.id, s]))
  const order = new Map(steps.map((s, i) => [s.id, i]))
  const nextOf = (id) => (byId.get(id)?.next || []).filter((n) => byId.has(n) && n !== id)

  const reachMemo = new Map()
  const reach = (id, trail = new Set()) => {
    if (reachMemo.has(id)) return reachMemo.get(id)
    const out = new Set([id])
    if (!trail.has(id)) {
      trail.add(id)
      nextOf(id).forEach((n) => reach(n, trail).forEach((x) => out.add(x)))
      trail.delete(id)
    }
    reachMemo.set(id, out)
    return out
  }

  const placed = new Map()
  let count = 0

  function walk(start, stop) {
    const items = []
    let cur = start
    while (cur !== undefined && cur !== stop) {
      if (placed.has(cur)) {
        items.push({ kind: 'goto', n: placed.get(cur) })
        break
      }
      placed.set(cur, ++count)
      items.push({ kind: 'step', step: byId.get(cur), n: count })
      const nexts = nextOf(cur)
      if (nexts.length <= 1) {
        cur = nexts[0]
        continue
      }
      // Where the branches meet again: the earliest step every branch reaches
      const sets = nexts.map((b) => reach(b))
      const common = [...sets[0]].filter((id) => sets.every((s) => s.has(id)))
      const merge = common.sort((a, b) => order.get(a) - order.get(b))[0]
      const branches = nexts
        .map((b) => ({ when: byId.get(b).condition, items: b === merge ? [] : walk(b, merge) }))
      const taken = branches.filter((b) => b.items.length)
      if (taken.length === 1 && merge !== undefined) items.push({ kind: 'optional', when: taken[0].when, items: taken[0].items })
      else if (taken.length) items.push({ kind: 'fork', branches: taken })
      cur = merge
    }
    return items
  }

  const items = steps.length ? walk(steps[0].id) : []
  steps.forEach((s) => {
    if (!placed.has(s.id)) items.push(...walk(s.id))
  })
  return items
}

/** True when the flowchart branches, so it needs the fork layout rather than a numbered list. */
export const flowBranches = (steps) => {
  const ids = new Set(steps.map((s) => s.id))
  return steps.some((s) => (s.next || []).filter((n) => ids.has(n)).length > 1)
}
