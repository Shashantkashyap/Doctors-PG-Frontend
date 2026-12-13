# Topic images: how we add them from now on

Approved by Dr. Aman on the v3 samples: "Images sahi hain". This is the system to keep that quality across 299 topics.

## The rule

One small strip per topic, 1 to 3 real images, only where the exam actually shows an image.
- **Good fit:** a smear, an egg, a specimen, a gross organ, a slide, a Gram stain, a culture plate, a bin colour.
- **Bad fit:** decoration, stock photos, diagrams that only repeat the text, AI-generated images.

No image is better than a wrong image.

## Which topics need images (priority)

| Priority | Subject | Why | Approx. topics |
|---|---|---|---|
| 1 | Micro | Eggs, parasites, Gram stains, colonies, fungi: image-based questions are common | ~40 of 65 |
| 2 | Path | Smears (leukemia, anemia), histology (granuloma, amyloid), gross specimens | ~45 of 86 |
| 3 | PSM | Only a few: BMW bins, vectors (mosquito, sandfly), cold chain, growth chart | ~10 of 70 |
| 4 | Pharm | Almost none; skip | 0–3 of 78 |

Total: about 90–100 topics × 2–3 images = **200–300 images**.

## Where images come from (free licence only)

1. **CDC PHIL** (phil.cdc.gov): public domain. Best for parasites, bacteria, fungi and vectors.
2. **Wikimedia Commons**: only files marked public domain, CC0, CC BY or CC BY-SA. Record the author and licence.
3. **PathPresenter / WebPathology / Librepathology**: check the licence for each image; many do not allow reuse, so use them only when the licence clearly allows it.
4. **Our own photos**: slides photographed in a college lab with permission are best in the long run (we own them).

**Never use:** images from Google Images without a licence, textbook scans (Robbins, Ananthanarayan, Park), competitor app images, or AI-generated images.

## Process for each topic (about 10 minutes per topic)

1. **Pick:** I propose 2–3 candidates per topic: file, source link, licence, and what it shows.
2. **Check (MD):** Dr. Aman or another MD looks at the candidates and says yes or no. One screen per topic, approve or reject. Nothing ships without this.
3. **Prepare:**
   - Crop to 4:3 and resize to 800 px wide, about 60–100 KB as JPG/WebP.
   - Mark the key feature with one ring position (x%, y%).
   - Caption: a title plus one short line on what to look at.
4. **Store:** Cloud Storage at `topic-figures/<topic-slug>/<name>.jpg`.
5. **Attach:** add the entry to the topic's `figures` field in the database with `reviewed: true` and the credit.
6. **Show:** the app shows it in the "On the slide" section; the credit line appears underneath automatically.

## Data shape (already supported in the app code)

```js
figures: [{
  src: 'https://…/topic-figures/path-acute-leukemias-all-aml/auer-rod.jpg',
  alt: 'Myeloblast with a thin Auer rod in its cytoplasm',   // for screen readers
  title: 'AML',
  caption: 'Large blast; Auer rod circled.',
  ring: [31, 57],          // optional: circle on the feature, % from left/top
  fit: 'cover' | 'zoom',   // optional
  focus: '50% 55%',        // optional crop centre
  deep: false,             // true = only in the 10-min view
  credit: 'Paulo Mourão', licence: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/…',
  reviewed: true           // MD checked
}]
```

**Now (local):** the list is in `src/data/topicFigures.js`; files are in `public/figures/`.

**Later (live):** the same fields come from the topic API (`topic.figures`). If the API sends figures, the app uses them, and the local file is then not needed.

## What is needed to go live (needs your OK)

1. **Backend:** add an optional `figures` field to the Topic schema. This is a schema change; existing data is not touched.
2. **Cloud Storage:** upload the images to the `topic-figures/` folder. The bucket `neetmediaprod` is private, so either serve signed URLs from the backend or create a separate public bucket for images only.
3. **Database:** add the figures for the 2 sample topics. This is a production write and needs your yes first.

## Pace

- **Week 1:** Micro parasitology plus Path hematology (about 25 topics). Dr. Aman reviews in one sitting.
- **After that:** about 20 topics per week. In 4–5 weeks all priority topics have images.
