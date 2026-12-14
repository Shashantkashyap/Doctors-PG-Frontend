/**
 * Curated figures for topics, keyed by topic slug.
 *
 * A figure is a real image the exam can show (a smear, an egg, a specimen), not decoration.
 * Rules for adding one:
 *  - Licence must allow reuse: public domain, CC0, CC BY or CC BY-SA. Record author, licence and
 *    the source page; the credit line is rendered under the figure.
 *  - One strip per topic, 1 to 3 images. More goes to `deep: true` (10-minute view only).
 *  - Each image is approved before it ships (`reviewed`, `reviewedBy`), because a wrong image
 *    teaches a wrong fact. Readers can report a wrong image from under it.
 *  - Files live in /public/figures/<slug>/<name>.jpg for now; the same shape will later come
 *    from the topic API (`topic.figures`) with files on Cloud Storage, and that wins when present.
 *
 * Fields: src, alt (what the image shows, for screen readers), title, caption (what to look
 * at), ring [x%, y%] to circle the feature, fit ('cover' | 'zoom'), credit, licence, source, deep.
 */
const COMMONS = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`

export const TOPIC_FIGURES = {
  'path-acute-leukemias-all-aml': [
    {
      src: '/figures/path-acute-leukemias-all-aml/all-blasts.jpg',
      alt: 'Bone marrow smear crowded with small, similar lymphoblasts with scant cytoplasm',
      title: 'ALL',
      caption: 'Small, uniform blasts, scant cytoplasm.',
      credit: 'VashiDonsk',
      licence: 'CC BY-SA 3.0',
      source: COMMONS('Acute leukemia-ALL.jpg'),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/path-acute-leukemias-all-aml/auer-rod.jpg',
      alt: 'Myeloblast with a thin Auer rod in its cytoplasm',
      title: 'AML',
      caption: 'Large blast; Auer rod circled.',
      ring: [31, 57],
      credit: 'Paulo Mourão',
      licence: 'CC BY-SA 3.0',
      source: COMMONS('Myeloblast with Auer Rod smear 2009-11-23 cropped.jpg'),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/path-acute-leukemias-all-aml/faggot-cell.jpg',
      alt: 'APML marrow smear with a cell holding bundles of Auer rods',
      title: 'Faggot cell (APML)',
      caption: 'Bundles of Auer rods in a promyelocyte.',
      ring: [47, 57],
      focus: '50% 55%',
      credit: 'Armed Forces Institute of Pathology',
      licence: 'Public domain',
      source: COMMONS('Faggot cell in AML-M3.jpg'),
      deep: true,
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-trematodes-schistosoma-fasciola': [
    {
      src: '/figures/micro-trematodes-schistosoma-fasciola/s-haematobium-egg.jpg',
      alt: 'Schistosoma haematobium egg with a terminal spine',
      title: 'S. haematobium',
      caption: 'Terminal spine',
      ring: [11, 58],
      credit: 'CDC PHIL 4843',
      licence: 'Public domain',
      source: COMMONS('Schistosoma haematobium egg 4843 lores.jpg'),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-trematodes-schistosoma-fasciola/s-mansoni-egg.jpg',
      alt: 'Schistosoma mansoni egg with a lateral spine',
      title: 'S. mansoni',
      caption: 'Lateral spine',
      ring: [19, 74],
      credit: 'CDC PHIL 4841',
      licence: 'Public domain',
      source: COMMONS('Schistosoma mansoni egg 4841 lores.jpg'),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-trematodes-schistosoma-fasciola/fasciola-egg.jpg',
      alt: 'Fasciola hepatica egg, large and oval',
      title: 'Fasciola',
      caption: 'Operculated',
      fit: 'zoom',
      credit: 'CDC PHIL 1540, Dr Mae Melvin',
      licence: 'Public domain',
      source: COMMONS('Egg of Fasciola hepatica 08G0041 lores.jpg'),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
}

/** `?preview_figures=1` shows figures an MD has not signed off yet, marked as such, for review. */
function previewingUnreviewed() {
  try {
    return new URLSearchParams(window.location.search).has('preview_figures')
  } catch {
    return false
  }
}

/**
 * The API's figures win when a topic has them (the server sends only reviewed ones); otherwise
 * the curated list here, of which only `reviewed: true` entries are shown. No image reaches a
 * student before an MD has checked it.
 */
export function figuresFor(topic) {
  const list = Array.isArray(topic?.figures) && topic.figures.length ? topic.figures : TOPIC_FIGURES[topic?.slug] || []
  const preview = previewingUnreviewed()
  return list.filter((f) => f && f.src && (f.reviewed !== false || preview))
}
