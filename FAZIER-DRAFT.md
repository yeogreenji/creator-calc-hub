# Fazier free launch — submission draft (2026-12-05)

State: **everything except the gallery images is done and submitted to the wizard.** The free launch
is on hold at step 2 because the site's gallery uploader does not open a file chooser. This file keeps
the copy so the last step takes minutes whenever it is resumed.

## What is already done (verified 2026-12-05, KST)

| Step | Status | Evidence |
|---|---|---|
| Fazier profile | `Studio Yeodan` (`@studio-yeodan`, website `creator-calc-hub.vercel.app`, Seoul / Korea South) | fazier.com/p/studio-yeodan |
| 3 helpful comments (free tier requirement) | 3/3 | Coast FIRE Calculator, Receptionist Math, Inbox Archive |
| Product link entered | `https://creator-calc-hub.vercel.app` | — |
| Fazier badge on the site | live, verified by Fazier (`✅ Verification Passed`) | footer badge on 24 pages, commit `f85e143` |
| Wizard step 1 (product information) | filled (copy below) | `fazier.com/launch-new` |
| Wizard step 2 (gallery) | **blocked** | see below |

## Why it is blocked (site bug, not an account problem)

The gallery drop zone renders `<input type="file" multiple>` **without an `id`**, while its
label points at `for="file-upload"`, an id no element on the page has. So clicking the label or the
drop zone opens no file chooser, and no other trigger exists (the six dashed slots are decorative
divs). The square-logo input on the same screen does have `id="logo"` and uploads normally.
Verified on two fresh page mounts; `browser_upload` on the drop zone times out (no `filechooser`
event) 5 times. Drag-and-drop of local files is not possible through the browser tooling, and the
`browser_evaluate` tool refuses page-acting scripts, so the file input cannot be filled
programmatically from here either.

**Next time:** drag the four images into the Gallery box (they are attached to the Fazier task in chat
as well). Or retry the wizard once Fazier fixes the input id.

## Gallery images (1200×628, live site screenshots)

- `press/01-rate-desk-hero.png` — rate desk + calculator result ($1,320 target)
- `press/02-benchmarks.png` — benchmark table and deal-value by reach
- `press/03-deal-kit.png` — the $12 kit contents and file previews
- `press/04-calculators.png` — the ten calculators grid
- `press/00-logo-250.png` — 250×250 square logo (already uploaded to the wizard)

Public copies (CORS-enabled, usable from a browser console):
`https://raw.githubusercontent.com/yeogreenji/creator-calc-hub/main/press/{file}`

## Wizard copy

**Name** (max 40): `Creator Rate Desk`

**Tagline** (max 60): `Price a sponsorship, build the media kit, send the pitch`

**Website**: `https://creator-calc-hub.vercel.app`

**Category**: Products

**Topics** (3): Influencer marketing, Freelancing, Monetisation

**Social links**: left empty on purpose — the personal X account must not be attached to the Studio
Yeodan listings.

**Description**

> Most creators price a sponsorship by guessing, then find out the number was half what the channel
> was worth. Creator Rate Desk turns that into a calculation: enter your median views and a few
> basics, and get a rate, a floor you should not go under, and a stretch you can ask for.
>
> The model is built on published 2026 rate benchmarks — niche CPM ranges, placement type, audience
> geography, usage rights and exclusivity. Every source is linked and dated on the page, and a figure
> that is this tool's own planning estimate is labelled as one, so nothing looks like a measurement
> it is not.
>
> The same inputs produce a one-page media kit (PNG or PDF), a quote sheet and a pitch email ready to
> send. No account, and nothing you type leaves the browser. Ten calculators, six guides and the
> templates are free; the $12 kit covers what comes after the first yes — a 14-section agreement,
> invoice, W-8BEN guide, 22-page pitch playbook, 30-email swipe file and a 10-tab rate workbook.

**Features** (bullets)

- Rate calculator for YouTube integrations, shorts, dedicated videos, TikTok, newsletters and podcasts, with floor, target and stretch on every result.
- Published 2026 benchmarks with the source link and the date checked on the page, and planning estimates labelled as estimates.
- One-page media kit built from your own numbers, ready as PNG or PDF.
- Quote sheet and pitch email written from the same inputs, so the number in the email matches the calculator.
- Ten free calculators, including YouTube RPM, newsletter rate, freelance rate, campaign ROI, payout fees and engagement rate.
- Six guides and free templates for rate cards, proposals and outreach.
- Runs in the browser: no sign-up, no upload, and inputs stay in your browser.
- $12 kit for the paperwork after the first yes — 14-section agreement, invoice, W-8BEN guide, pitch playbook, 30-email swipe file and a 10-tab workbook.

**Use cases** (bullets)

- A creator with a first brand enquiry who needs a defensible number and a media kit today.
- Someone who quotes a flat per-video price and wants it broken down by reach, niche, rights and exclusivity.
- Comparing a newsletter sponsorship with a YouTube integration on the same basis.
- A freelancer or consultant pricing a paid partnership without guessing.
- Checking a brand's offer against published 2025-2026 ranges before replying.

**YouTube video**: none.

## Comments posted (for the record)

1. *Coast FIRE Calculator* — print the assumptions (real return, inflation, withdrawal rate) and the run date on the printable report; add a "bad first decade" line for the bridge years.
2. *Receptionist Math* — show the call volume where the next plan tier beats paying overage; flag per-call / 30-second rounding; stamp "prices checked on" on the print view.
3. *Inbox Archive* — lay sends on a timeline with gaps and group them into series; flag whether personalization tokens arrived resolved; add read-only share links; keep the per-brand RSS.

## Reminder

The free tier is 3 comments + a badge on the site, reviewed and listed within 30 days. The $29 Lite
plan skips those steps; no payment was made.
