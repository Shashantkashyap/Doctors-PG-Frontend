/**
 * Topic diagrams (flow, cycle, fork, timeline): drawn by the app from data, never images, and
 * written only from the topic's own content. Like figures, a diagram reaches readers only once
 * approved (`reviewed: true`): the server sends only approved ones (topic.diagrams, which win),
 * and the list here shows unapproved entries only with `?preview_diagrams=1`, marked as such.
 */
import DRAFTS from './diagramDrafts.json'

function previewingDrafts() {
  try {
    return new URLSearchParams(window.location.search).has('preview_diagrams')
  } catch {
    return false
  }
}

const shapeOk = (d) => {
  const steps = Array.isArray(d.steps) ? d.steps.filter((s) => s?.text) : []
  const branches = Array.isArray(d.branches) ? d.branches.filter((s) => s?.text) : []
  if (d.type === 'fork') return branches.length >= 2
  if (d.type === 'timeline') return steps.length >= 2 && steps.every((s) => s.label)
  return ['flow', 'cycle'].includes(d.type) && steps.length >= 2
}

/** The diagrams to show for a topic. The API's diagrams win; drafts only in preview. */
export function diagramsFor(topic) {
  const served = Array.isArray(topic?.diagrams) ? topic.diagrams.filter((d) => d?.reviewed !== false) : []
  const preview = previewingDrafts()
  const list = served.length ? served : (DRAFTS[topic?.slug] || []).filter((d) => d.reviewed === true || preview)
  return list.filter((d) => d && d.title && shapeOk(d))
}
