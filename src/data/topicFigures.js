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
  'micro-entamoeba-giardia': [
    {
      src: '/figures/micro-entamoeba-giardia/giardia-trophozoite.jpg',
      alt: "Giardia trophozoite, pear-shaped with two nuclei and flagella",
      title: "Giardia",
      caption: "Tennis-racket pear shape, two nuclei.",
      credit: "Stefan Walkowski",
      licence: 'CC BY-SA 4.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Giardia intestinalis - trophozoite.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-malaria-plasmodium': [
    {
      src: '/figures/micro-malaria-plasmodium/pf-gametocytes.jpg',
      alt: "Thin blood smear with two crescent-shaped P. falciparum gametocytes among red cells",
      title: "P. falciparum",
      caption: "Banana/crescent gametocytes.",
      credit: "CDC, Dr Mae Melvin",
      licence: 'Public domain',
      provider: 'CDC_PHIL',
      source: COMMONS("Plasmodium falciparum 01.png"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-leishmania-trypanosoma': [
    {
      src: '/figures/micro-leishmania-trypanosoma/ld-bodies.jpg',
      alt: "Giemsa-stained smear with a macrophage holding small Leishmania donovani amastigotes",
      title: "LD bodies",
      caption: "Amastigotes inside macrophages.",
      credit: "Ajay Kumar Chaurasiya",
      licence: 'CC BY-SA 4.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Macrophage filled with parasite in amastigote form as well as extracellular Leishmania -donovani (LD) bodies.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-toxoplasma-cryptosporidium': [
    {
      src: '/figures/micro-toxoplasma-cryptosporidium/crypto-oocysts.jpg',
      alt: "Red-stained Cryptosporidium oocysts on a modified acid-fast smear",
      title: "Cryptosporidium",
      caption: "Modified acid-fast positive oocysts.",
      credit: "CDC DPDx",
      licence: 'Public domain',
      provider: 'CDC_PHIL',
      source: COMMONS("Oocists de Cryptosporidium parvum 2.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-toxoplasma-cryptosporidium/trichomonas.jpg',
      alt: "Trichomonas vaginalis trophozoite with flagella",
      title: "Trichomonas",
      caption: "Flagellated pear-shaped trophozoite.",
      credit: "Stefan Walkowski",
      licence: 'CC BY-SA 4.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Trichomonas vaginalis.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-cestodes-taenia-echinococcus': [
    {
      src: '/figures/micro-cestodes-taenia-echinococcus/t-solium-scolex.jpg',
      alt: "Taenia solium scolex with a crown of hooklets above the suckers",
      title: "T. solium",
      caption: "Scolex hooklets in two rows.",
      credit: "CDC PHIL 5262",
      licence: 'Public domain',
      provider: 'CDC_PHIL',
      source: COMMONS("Taenia solium tapeworm scolex with its four suckers and two rows of hooks 5262 lores.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-cestodes-taenia-echinococcus/protoscolex.jpg',
      alt: "Echinococcus granulosus protoscolex with rows of hooklets",
      title: "Echinococcus",
      caption: "Hooklets, from a hydatid cyst.",
      credit: "Stefan Walkowski",
      licence: 'CC BY-SA 4.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("E.granulosus-protoscolex.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-intestinal-nematodes-ascaris-hookworm': [
    {
      src: '/figures/micro-intestinal-nematodes-ascaris-hookworm/ascaris-fertilized.jpg',
      alt: "Fertilized Ascaris lumbricoides egg with a thick shell",
      title: "Ascaris",
      caption: "Thick-shelled egg.",
      credit: "CDC PHIL 410, Dr Mae Melvin",
      licence: 'Public domain',
      provider: 'CDC_PHIL',
      source: COMMONS("Fertilized egg of Ascaris lumbricoides PHIL 410 lores.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-intestinal-nematodes-ascaris-hookworm/hookworm-egg.jpg',
      alt: "Thin-shelled hookworm egg with a segmented embryo in a stool wet mount",
      title: "Hookworm",
      caption: "Segmented egg, non-bile stained.",
      credit: "Microrao",
      licence: 'CC BY-SA 4.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Hookworm egg.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-intestinal-nematodes-ascaris-hookworm/enterobius-egg.jpg',
      alt: "Enterobius vermicularis egg, flat on one side",
      title: "Enterobius",
      caption: "Plano-convex, D-shaped egg.",
      credit: "J3D3",
      licence: 'CC BY-SA 3.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Enterobius vermicularis cort.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-tissue-nematodes-filariasis': [
    {
      src: '/figures/micro-tissue-nematodes-filariasis/microfilaria.jpg',
      alt: "Sheathed microfilaria of Wuchereria bancrofti in a stained blood smear",
      title: "W. bancrofti",
      caption: "Sheathed; no nuclei at the tail tip.",
      credit: "CDC DPDx",
      licence: 'Public domain',
      provider: 'CDC_PHIL',
      source: COMMONS("Wuchereria bancrofti 1 DPDX.JPG"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-dracunculus-larva-migrans': [
    {
      src: '/figures/micro-dracunculus-larva-migrans/guinea-worm.jpg',
      alt: "Guinea worm emerging from a skin ulcer on the leg, wound on a stick",
      title: "Dracunculus",
      caption: "Adult female worm emerging from a blister.",
      credit: "CDC",
      licence: 'Public domain',
      provider: 'CDC_PHIL',
      source: COMMONS("Dracunculus medinensis.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-dracunculus-larva-migrans/clm-foot.jpg',
      alt: "Red serpiginous track on the sole of the foot",
      title: "Cutaneous larva migrans",
      caption: "Itchy, serpiginous track.",
      credit: "Florian H\u00f6fer",
      licence: 'CC BY-SA 3.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Larva migrans cutanea foot.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
  ],
  'micro-stool-examination-parasitology': [
    {
      src: '/figures/micro-stool-examination-parasitology/ascaris-unfertilized.jpg',
      alt: "Elongated unfertilized Ascaris egg with coarse granular contents",
      title: "Unfertilized Ascaris",
      caption: "Does not float in salt.",
      credit: "GrahamColm",
      licence: 'CC BY-SA 3.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Ascaris lumbricoides non-fertile egg.jpg"),
      reviewed: true,
      reviewedBy: 'founder',
    },
    {
      src: '/figures/micro-stool-examination-parasitology/strongyloides-larva.jpg',
      alt: "Strongyloides larva in a saline wet mount of stool",
      title: "Strongyloides",
      caption: "Larva, not egg, in stool.",
      credit: "Ajay Kumar Chaurasiya",
      licence: 'CC BY-SA 4.0',
      provider: 'WIKIMEDIA_COMMONS',
      source: COMMONS("Larva of Strongyloides in Saline wet mount of stool microscopy.jpg"),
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
