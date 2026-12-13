# ClinIQ: handoff (read this first on a new laptop)

Last updated: 13 Dec 2026. Covers everything up to the topic-page redesign.
Backend has its own guide for content generation: `Doctors-PG-Backend/HANDOFF_V3.md`.
To continue with Claude Code, open the `NEET` folder and say: "Read Doctors-PG-Frontend/HANDOFF.md and continue".

---

## 1. Setup on a fresh laptop

```powershell
mkdir NEET; cd NEET
git clone https://github.com/Shashantkashyap/Doctors-PG-Frontend.git
git clone https://github.com/Shashantkashyap/Doctors-PG-Backend.git
cd Doctors-PG-Backend; npm install; cd ..
cd Doctors-PG-Frontend; npm install; cd ..
```

1. **Backend `.env`:** copy `Doctors-PG-Backend/.env.example` to `.env` and fill in the values. They are not in git; take them from the old laptop or from Cloud Run's env settings. The variables are:
   - `MONGO_URI`: this is the **production** Atlas DB.
   - `JWT_SECRET`, `JWT_EXPIRES_IN`
   - `GEMINI_API_KEY`, `GEMINI_MODEL`
   - `FOUNDER_ADMIN_KEY`, `CLIENT_ORIGIN`
   - `GCS_PHOTO_BUCKET=neetmediaprod`
2. **Frontend:** no `.env` is needed. The Vite dev server proxies `/api` to `localhost:5000`. Set `VITE_BACKEND_ORIGIN` only to point at another backend.
3. **Claude preview servers:** copy `Doctors-PG-Frontend/docs/launch.json.example` to `NEET/.claude/launch.json`. It defines three servers:

   | Name | Port | What it serves |
   |---|---|---|
   | backend | :5000 | the backend |
   | frontend | :5173 | the app |
   | samples | :5600 | the static design samples |

   For the samples server, copy `Doctors-PG-Frontend/docs/design-review/` to `NEET/design-samples/`, or change the path in the launch file.
4. **Run:**
   - Backend: `npm --prefix Doctors-PG-Backend run start`
   - Frontend: `npm --prefix Doctors-PG-Frontend run dev`
5. **Local login without an account:** open `http://localhost:5173/?preview_profile=true` (mock profile).
   - Topic URL: `http://localhost:5173/topic/<slug>?preview_profile=true`
   - Example slug: `path-acute-leukemias-all-aml`
6. **Optional token saver (RTK, used on the old laptop):**
   - Install: `winget install rtk-ai.rtk`, then `rtk init -g`.
   - Effect: Claude's Bash output gets compressed. `rtk gain` shows the savings.
   - If `rtk` is not found inside Claude, use the absolute exe path in `~/.claude/settings.json`.

## 2. Ground rules (agreed with Shashant)

- **Discuss first.** Edit only when explicitly asked. Commit and push only when asked.
- **Production DB:** the local backend uses the production MongoDB, so only read from it. Never write without an explicit yes. Never print `.env` secrets.
- **Medical content:**
  - No new medical facts in UI work; wording may be simplified only.
  - No AI-generated medical images.
  - Photos must be free-licence, credited, and checked by an MD before going live.
- **Design:** don't copy competitor apps. Don't make it look like an "AI app" (no gradients, icon spam, or 4–5 images per section).
- **Explicit OK needed for:** creating public buckets, writing to GCS, and deploys.

## 3. Live system

| Part | Where |
|---|---|
| Frontend | Cloud Run `pgfrontend` (nginx, proxies `/api`) |
| Backend | Cloud Run `doctors-pg-backend`, region asia-south2, GCP project `news-content-472018` |
| DB | MongoDB Atlas (prod), 299 topics: Path 86, Pharm 78, PSM 70, Micro 65 |
| User photos | GCS bucket `neetmediaprod` (private, signed URLs); see `Doctors-PG-Backend/docs/PHOTO_STORAGE_SETUP.md` |

- **Known issue:** the GitHub workflow deploys `medrecall-backend`, not the live `doctors-pg-backend`. Deploys were done by hand. Check this before relying on CI.
- **Last commits before this one:** backend `83a16b6`, frontend `c97c632`.

## 4. What happened in this phase (the story)

1. **Problem.** Reviewer Dr. Aman Jha said the topic content "looks messy, not study-friendly, no images".
   - The analysis agreed: 12–13 text styles, lines cut off with "…", and 0 of 299 topics had images.
2. **Analytics check (read-only).** Only ~7 real users, which is too little to conclude anything. Two tracking bugs were found (see §7).
3. **Static samples.** 3 topics, built in plain HTML: leukemia (Path), trematodes (Micro), BMW (PSM).
   - **v1:** plain black-and-white. Rejected as "Wikipedia, rough copy".
   - **v2:** premium, with gradients and icons. Rejected: "don't make an AI app, don't stuff images".
   - **v3:** an editorial look, like a medical publisher. **Approved by Dr. Aman** (WhatsApp):
     - "Yesssss… This is well organised"
     - "itna content per topic is good"
     - "interface clean, readable, understandable hona chahiye"
     - "Images sahi hain"
     - "3-min view usske according sahi hai"
   - The approved sample is in this repo at `docs/design-review/index.html`, with its photos in `docs/design-review/img/`. Open it with any static server.
4. **Applied v3 to the real app** for all 299 topics, both 3-min and 10-min views. This is the commit that ships this handoff.

## 5. The new topic page: how it works

**Files:**

| File | Role |
|---|---|
| `src/components/topic/TopicCapsule.jsx` | `RapidView` (3-min) and `DeepView` (10-min); both render one `Sheet` |
| `src/styles/reading.css` | All styling. Every class starts with `rd-`, so it does not leak into the rest of the app. Imported from `src/index.css`. |
| `src/data/topicFigures.js` | The curated image list per topic slug, plus `figuresFor(topic)`. API `topic.figures` wins when present. |
| `public/figures/<slug>/*.jpg` | The 6 photos: 3 leukemia, 3 trematodes |
| `src/screens/TopicScreen.jsx` | Header unchanged. The title now lives inside the sheet; the header shows it only on the Practice tab. |

**Section order (built in `sectionsFor()`):**
1. On the slide (images)
2. N facts to carry into the exam (a `<dl>`)
3. Current rule: in the 3-min view, only for programme topics
4. Every core block:
   - real table (4 or more columns become one card per row on phones)
   - colour bins
   - numbered steps
   - grouped bullets
5. Why this, not that ("Choose X over ~~Y~~", Because, Exception)
6. 10-min only: the deep checklist domains
7. Don't confuse
8. Remember it (mnemonics: 2 in the 3-min view, all in the 10-min view)
9. 10-min only: What the examiner asks (`<details>` with "Show answer"), Current rule, Connects to

**Rules:**
- **3-min vs 10-min:** the 10-min view adds the deep checklist, examiner questions, current rule, links and a section-link row. Figures marked `deep: true` show only in the 10-min view.
- **No truncation anywhere.** `brief()` is no longer used by the topic page.
- **Accent colour per subject** (`SUBJECT_ACCENT` in TopicCapsule):
  - Path: wine
  - Micro: purple
  - PSM: teal
  - Pharm: blue
  - Other subjects fall back to the archetype hue.
- **Fonts:**
  - Title and mnemonic: serif stack `"Source Serif 4", Georgia, "Noto Serif", serif`. Source Serif is NOT self-hosted yet, so phones show Georgia or Noto Serif. To match the sample exactly, add the woff2 to `public/fonts` (ask first).
  - Body: the app's own Instrument Sans.
- **Light mode only** (the app has no dark mode).
- **Unused code:** `CoreBlock`, `CompactBlock`, `brief` and `Panel` in `TopicBlocks.jsx` are no longer used by the topic page. They are kept for now and can be deleted in a cleanup.

**Verified locally (phone size 375 px):**
- 298 of 299 topics × 2 views logged by an automated check:
  - no sideways scroll
  - no "…"
  - every topic has sections
  - images load
- A re-check after the last CSS fixes covered 33 topics.
- `vite build` passes.

**Length (phone screens):**

| View | Median | Max | Sample |
|---|---|---|---|
| 3-min | 7.4 | 11.4 | ~5.5 |
| 10-min | 10.7 | 14.9 | — |

**Open question for Shashant:** shorten the 3-min view? Options:
- show only the first 2 core blocks, or
- collapse tables to their first 2 columns.

## 6. Images: plan going forward

Full plan: `docs/design-review/IMAGES-PLAN.md`. In short:
- **Where images go:** 1–3 real images per topic, only where the exam shows an image.
  - Priority: Micro (~40 topics), then Path (~45), then PSM (~10). Pharm needs almost none.
- **Sources:** CDC PHIL (public domain) and Wikimedia Commons (PD/CC0/CC BY/CC BY-SA only).
  - Never textbook scans, competitor images or AI images.
- **Per topic:** propose 2–3 candidates → MD approves → crop to 4:3, ~800 px → upload to GCS `topic-figures/<slug>/` → add to `topic.figures` with credit and `reviewed: true`.
- **Data shape:** `{src, alt, title, caption, ring:[x%,y%], fit:'cover'|'zoom', focus, deep, credit, licence, source, reviewed}`. The app already reads this shape.
- **To go live (each step needs an explicit OK):**
  1. Add an optional `figures` field to the backend Topic schema.
  2. Upload to GCS (private plus signed URLs, or a separate public images-only bucket).
  3. Write the 2 sample topics' figures to the prod DB.
- **Review status:** all 6 current photos have `reviewed: false` until Dr. Aman confirms them in the app. He approved them in the static sample.

The current photos:

| Topic | File | Credit | Licence |
|---|---|---|---|
| Leukemia | `all-blasts.jpg` | VashiDonsk | CC BY-SA 3.0 |
| Leukemia | `auer-rod.jpg` | Paulo Mourão | CC BY-SA 3.0 |
| Leukemia | `faggot-cell.jpg` | AFIP | public domain |
| Trematodes | `s-haematobium-egg.jpg` | CDC PHIL 4843 | public domain |
| Trematodes | `s-mansoni-egg.jpg` | CDC PHIL 4841 | public domain |
| Trematodes | `fasciola-egg.jpg` | CDC PHIL 1540 | public domain |

No S. japonicum photo has been found yet.

## 7. Open items / backlog

1. **Decide the 3-min length** (see §5), then deploy the new topic page (needs an OK).
2. **Image pipeline:** schema field, GCS, then the first 25 topics (Micro parasitology plus Path hematology) for one MD review sitting.
3. **Analytics bugs** (found in the read-only check):
   - `time_spent` and `card_tab_switch` events are never sent by the frontend.
   - `topic_view` fires twice (42 duplicates within 3 s).
4. **Content fixes (data, not UI):**
   - jargon labels in keyAnchors
   - BMW: blood bags are included in the chlorinated phase-out in one section and excluded in another; needs an MD decision
   - 13 Micro topics have no `decisionLogic`
5. **CI deploy target mismatch** (see §3).
6. **Public review link for Dr. Aman:**
   - The claude.ai artifact (https://claude.ai/artifact/9A94UWuYd5WTDKvnE1cD6B) is private. Shashant must use Share → "Anyone with the link".
   - Or host `docs/design-review/` somewhere public (needs an OK).
7. **Cleanup:** remove the now-unused blocks in `TopicBlocks.jsx`; optionally self-host Source Serif 4.

## 8. Unrelated side notes from this period

- **Naukri profile:** key skills, headline and IT-skills years were edited.
  - Still to fix: date overlaps between Regrip and Independent dev / TyreBook, and the college name spelling.
  - The React.js "last used 2026" entry is unverified.
- **Token tools:** RTK was installed. Caveman was rejected:
  - only ~3% fewer output tokens
  - its rules cost ~1,160 input tokens
  - telemetry is on by default
  - it changes the configs of 30+ agents
