/**
 * Measures how long each topic sheet is on a phone (390 x 844), in screens.
 * Phase 1 readability target for the 3-min view: about 5.5 screens, up to 6.5 when the content
 * is needed for revision (docs/PHASE1-READABILITY.md).
 *
 * Needs a running app (npm run dev, proxied to a backend with content) and Chromium:
 *
 *   npm run measure:topics -- --app http://localhost:5173 --slugs slugs.txt --out lengths.json [--views rapid,deep]
 *
 * slugs.txt: one topic slug per line. CHROME_PATH overrides the browser (default /usr/bin/chromium).
 * The backend rate limit (1500 requests / 15 min) allows about 300 page loads per run.
 */
import fs from 'node:fs'
import puppeteer from 'puppeteer-core'

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : fallback
}
const APP = arg('app', 'http://localhost:5173')
const OUT = arg('out', 'lengths.json')
const VIEWS = arg('views', 'rapid,deep').split(',')
const LAYER = { rapid: 'wardCard', deep: 'checklist' }
const slugs = fs.readFileSync(arg('slugs', 'slugs.txt'), 'utf8').split(/\s+/).filter(Boolean)

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium', headless: true })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 })

const rows = []
for (const slug of slugs) {
  const row = { slug }
  for (const view of VIEWS) {
    try {
      await page.goto(`${APP}/topic/${slug}?preview_profile=true&layer=${LAYER[view]}`, { waitUntil: 'networkidle2' })
      await page.waitForSelector('article.rd', { timeout: 15000 })
      Object.assign(
        row,
        await page.evaluate((v) => {
          const art = document.querySelector('article.rd')
          const bottom = art.getBoundingClientRect().bottom + window.scrollY
          return {
            [v]: +(bottom / innerHeight).toFixed(2),
            [`${v}OverflowX`]: document.documentElement.scrollWidth > innerWidth + 1,
            [`${v}Truncated`]: /…/.test(art.textContent),
            [`${v}Sections`]: [...art.querySelectorAll('.rd-head, .rd-section')].map((s) => [
              (s.querySelector('h2')?.textContent || s.className).slice(0, 48),
              Math.round(s.getBoundingClientRect().height),
            ]),
          }
        }, view)
      )
    } catch (e) {
      row.error = e.message
    }
  }
  rows.push(row)
}
await browser.close()
fs.writeFileSync(OUT, JSON.stringify(rows, null, 1))

const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)]
for (const view of VIEWS) {
  const v = rows.map((r) => r[view]).filter((x) => typeof x === 'number')
  console.log(
    `${view}: median ${q(v, 0.5)}  p90 ${q(v, 0.9)}  max ${Math.max(...v)}  <=5.5: ${v.filter((x) => x <= 5.5).length}  <=6.5: ${v.filter((x) => x <= 6.5).length}/${v.length}`,
    `| sideways scroll ${rows.filter((r) => r[`${view}OverflowX`]).length} | "…" ${rows.filter((r) => r[`${view}Truncated`]).length} | errors ${rows.filter((r) => r.error).length}`
  )
}
