# Creator Calc Hub — Studio Yeodan Tools

Free, zero-login calculators for the money side of creative work. Static, multi-page,
SEO-first, built to carry Google AdSense and SaaS affiliate links.

Live: <https://creator-calc-hub.vercel.app>

| # | Tool | URL |
|---|------|-----|
| 01 | Engagement rate & sponsorship price | `/engagement-rate` |
| 02 | AI token & API cost estimator | `/ai-api-cost` |
| 03 | YouTube & Shorts RPM estimator | `/youtube-rpm` |
| 04 | Freelance rate & take-home | `/freelance-rate` |
| 05 | UTM campaign link builder | `/utm-builder` |

## Stack

- **Vite 5 + TypeScript**, one HTML entry per tool (`vite.config.ts`), no framework, no runtime dependencies.
- **Static output** in `dist/`. Vercel builds with `npm run build` and serves `dist/`.
- **Self-hosted fonts** (Instrument Serif + Inter, latin subsets) — no third-party font requests.
- Every calculation runs in the browser. No API, no database, no cookies for results.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc --noEmit && vite build  → dist/
npm run preview    # serve the built site
```

Tests (Playwright, Python): `python3 e2e/test_site.py` — 60+ checks across every page
(loads, single H1, meta, formulas, table rows, mobile overflow at 390 px, labelled inputs,
zero console errors). Screenshots: `python3 e2e/shots.py`.

## Layout

```
index.html                 hub
engagement-rate.html       tool 01
ai-api-cost.html           tool 02
youtube-rpm.html           tool 03
freelance-rate.html        tool 04
utm-builder.html           tool 05
about.html privacy.html    AdSense-required pages
404.html
src/
  styles.css               the whole design system
  lib/ui.ts                formatting, form persistence, copy, ad slots
  lib/affiliates.ts        affiliate card renderer
  config/site.ts           brand, canonical origin, AdSense switches
  config/affiliates.ts     one-line affiliate URL swaps
  config/models.ts         LLM price table + verification date + sources
  config/benchmarks.ts     engagement medians, niche CPM/RPM
  pages/*.ts               one module per page
public/                    robots.txt, sitemap.xml, ads.txt, og.png, favicon, fonts
MONETIZATION_ROADMAP.md    the 7-day → 1-year plan
```

## Turning on ads

1. `src/config/site.ts` → `ADS.enabled = true`, `ADS.publisherId = 'ca-pub-…'`, and the three slot IDs.
2. `public/ads.txt` → replace `pub-0000000000000000` and delete the comment lines.
3. Append the AdSense verification snippet to `<head>` of `index.html` if AdSense asks for it
   (the script is otherwise injected from `src/lib/ui.ts`).
4. Rebuild and deploy. Until step 1 is done, no ad script loads and no slot is rendered.

## Swapping an affiliate link

`src/config/affiliates.ts` — put the referral URL in `url`. Nothing else changes.
Cards are marked with `rel="sponsored noopener"` and every page carries a disclosure line.

## Updating AI prices

`src/config/models.ts` holds list prices per 1M tokens with `PRICES_VERIFIED`.
Check <https://platform.openai.com/docs/pricing>,
<https://platform.claude.com/docs/en/about-claude/pricing>,
<https://ai.google.dev/gemini-api/docs/pricing>, then update the numbers and the date.

## Links

- Method, corrections: `/about`
- Privacy: `/privacy`
- Plan: [MONETIZATION_ROADMAP.md](./MONETIZATION_ROADMAP.md)

## Paid companion: Creator Sponsorship Kit ($12)

The calculators give you the number. The kit carries the deal past it: a 10-tab rate workbook
(Excel + Google Sheets), a 14-section sponsorship agreement (Word + PDF) with the 15 red-flag
clauses and the sentence to send back, an invoice template, the W-8BEN and tax guide, 30 pitch
and follow-up emails, and the late-payment sequence. 18 files, 76 pages, one ZIP.

- Kit: <https://jihyunan.gumroad.com/l/sponsorship-kit-2027>
- Free samples first (media kit, rate card, 5 prompts): <https://creator-calc-hub.vercel.app/free-templates>
