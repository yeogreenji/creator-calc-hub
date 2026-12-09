# Creator Calc Hub

**Ten free calculators for the money side of creative work.** No sign-up, no email, no paywall —
every field is editable and every calculation runs in your browser.

**Live: <https://creator-calc-hub.vercel.app>**

Put in what a brand or a platform is asking about — median views, placement, audience niche and
country, usage rights — and the calculators return a rate with a floor, a target and a stretch.
The same numbers then carry into a quote, a one-page media kit and the pitch email you send.

## The ten tools

| Tool | What it answers | URL |
|---|---|---|
| Sponsored video rate | Floor / target / stretch for dedicated, integration, Shorts, TikTok and podcast placements, with niche, country and rights factors, plus the quote and pitch email | `/sponsorship-rate` |
| Newsletter slot rate | A slot priced on opens, not subscribers | `/newsletter-rate` |
| Engagement rate & price | Followers, likes and comments into a rate band | `/engagement-rate` |
| YouTube & Shorts RPM | Ad revenue split between long-form and Shorts | `/youtube-rpm` |
| Freelance rate & take-home | The income you want to keep, priced back into a day rate | `/freelance-rate` |
| Campaign ROI & ROAS | The buyer's side: ROI, ROAS and the break-even cost per acquisition | `/campaign-roi` |
| Digital product break-even | Copies a product needs before it pays for itself | `/break-even` |
| Fees & net payout | What actually reaches the bank from a $12 sale | `/payout-fees` |
| AI token & API cost | Sixteen models on your own token mix | `/ai-api-cost` |
| UTM campaign link builder | One clean URL, before the link splits your report | `/utm-builder` |

Six written guides sit at `/guides`: how much YouTubers make, what a good engagement rate is,
newsletter sponsorship pricing, brand-deal contract terms that cost you money, AI API costs, and
UTM parameters.

## Where the numbers come from, and what they are not

- **Five published rate sources**, each linked on the tool page with its publication date and
  sample, all opened on **3 December 2026**: SponsorRadar (“The State of YouTube Sponsorships
  2026”), ThoughtLeaders data via GetCreatorComps (“YouTube sponsorship rates 2026”),
  Pitchkinetic (“YouTuber Sponsorship Rates 2026”), Podder (“Podcast advertising CPM: the 2026
  benchmarks”) and Gaugius (“Newsletter Sponsorship Industry Statistics”).
- **Anything the tool adds itself is labelled as such** on the page, under “Estimated by this
  tool, not taken from a source”: the six placement CPM presets, the niche factors (×0.80–×1.40),
  the country factor (×0.70–×1.80), the rights multipliers, the 35% exclusivity premium, and the
  80% / 125% floor and stretch.
- **They are planning ranges, not a measurement of any one account.** Two similar channels often
  differ threefold; the bands are wide on purpose. After three closed deals, replace the CPM with
  your own — that number beats any published band, including this one.
- **AI list prices**: sixteen models, verified `2026-11-30`, with vendor pricing links in
  `src/config/models.ts`.

## Free before paid

The media kit, a rate card and five starter prompts are free at `/free-templates` — a single ZIP,
no email needed: <https://creator-calc-hub.vercel.app/free-templates>

## Paid companion: Creator Sponsorship Kit ($12)

The calculators give you the number. The kit carries the deal past it: a 10-tab rate workbook
(Excel + Google Sheets), a 14-section sponsorship agreement (Word + PDF) with the 15 red-flag
clauses and the sentence to send back, an invoice template, the W-8BEN and tax guide, 30 pitch
and follow-up emails, and the late-payment sequence. 18 files, 76 pages, one ZIP, instant
download, 30-day refund.

- Kit: <https://jihyunan.gumroad.com/l/sponsorship-kit-2027>
- The kit's arithmetic is the same as the free calculators' — try it before buying anything.

## Stack

- **Vite 5 + TypeScript**, one HTML entry per page (`vite.config.ts`), no framework, no runtime
  dependencies.
- **Static output** in `dist/`. Vercel builds with `npm run build` and serves `dist/`.
- **Self-hosted fonts** (latin subsets) — no third-party font requests.
- Every calculation runs in the browser. No API, no database, no cookies for results.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc --noEmit && vite build  → dist/
npm run preview    # serve the built site
```

Before a deploy, the built site is checked page by page — load, single H1, meta tags, formulas,
labelled inputs, 390 px mobile overflow, zero console errors — with Playwright. Those check
scripts are in `tools/` and expect a local Chromium; they are workspace helpers, not a packaged
test suite.

## Layout

```
index.html                 hub
sponsorship-rate.html      rate desk (dedicated, integration, Shorts, TikTok, podcast)
newsletter-rate.html       newsletter slot pricing
engagement-rate.html       engagement → rate band
youtube-rpm.html           long-form and Shorts RPM
freelance-rate.html        day rate and take-home
campaign-roi.html          buyer-side ROI / ROAS
break-even.html            digital product break-even
payout-fees.html           fees and net payout
ai-api-cost.html           LLM token cost
utm-builder.html           UTM links
free-templates.html        free media kit, rate card, prompts
guides/                    six long-form guides
about.html privacy.html terms.html contact.html
src/
  styles.css               the whole design system
  lib/ui.ts                formatting, form persistence, copy, ad slots
  lib/affiliates.ts        affiliate card renderer
  config/site.ts           brand, canonical origin, AdSense switches
  config/affiliates.ts     one-line affiliate URL swaps
  config/models.ts         LLM price table + verification date + sources
  config/benchmarks.ts     engagement medians, niche CPM/RPM
  pages/*.ts               one module per page
public/                    robots.txt, sitemap.xml, ads.txt, og.png, favicon, fonts, downloads
```

## Maintenance notes

**Turning on ads.** `src/config/site.ts` → `ADS.enabled = true`, `ADS.publisherId = 'ca-pub-…'`
and the three slot IDs; then `public/ads.txt` → replace the placeholder publisher ID. Until that
is done, no ad script loads and no slot renders.

**Swapping an affiliate URL.** `src/config/affiliates.ts` — put the referral URL in `url`.
Cards are marked `rel="sponsored noopener"` and every page carries a disclosure line.

**Updating AI prices.** `src/config/models.ts` holds list prices per 1M tokens with
`PRICES_VERIFIED`. Check <https://platform.openai.com/docs/pricing>,
<https://platform.claude.com/docs/en/about-claude/pricing>,
<https://ai.google.dev/gemini-api/docs/pricing>, then update the numbers and the date.

## Feedback and corrections

A wrong number is worth reporting: the method and the correction history are at `/about`, or open
an issue here. The site is maintained by one person at Studio Yeodan.

- Live: <https://creator-calc-hub.vercel.app>
- Method: <https://creator-calc-hub.vercel.app/about>
- Privacy: <https://creator-calc-hub.vercel.app/privacy>
