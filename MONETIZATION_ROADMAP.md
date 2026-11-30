# Monetization roadmap — 7 days to 1 year

**Project:** Studio Yeodan Global Tools Hub (`creator-calc-hub.vercel.app`)
**Model:** English-language utility pages → Google organic search → display ads (AdSense) + SaaS affiliate links
**Cost to run:** $0 (Vercel Hobby, static site, no API keys, no database)
**Written:** 30 November 2026

> Every number below is a planning assumption, labelled as one. Nothing here is a
> promise of earnings. The purpose of the plan is to make each week's decision obvious
> and to make the point where this should be stopped or doubled down on equally obvious.

---

## 1. The bet, in one paragraph

Free calculators are one of the few page types that earn links without asking for them,
rank for high-intent commercial queries ("engagement rate calculator", "youtube rpm
calculator"), and monetise twice: a display ad next to the result and an affiliate card
under it. The audience is global and English-speaking, where display RPMs run several
times Korean ones. The trade-off is time: a new domain earns almost nothing for the first
two to three months while Google decides whether the pages are worth ranking. The plan is
therefore built around **publishing a small number of genuinely useful pages that each own
a real query**, not around publishing many pages quickly.

---

## 2. Unit economics

| Line | Assumption used for planning | Where it comes from |
|---|---|---|
| Display RPM (US/UK/CA/AU traffic, tools) | **$5 – $12 per 1,000 pageviews** | Utility/tools content typically sits below finance and above general blogging |
| Affiliate click-through on a tool page | **1.5 – 4%** of sessions | Typical range for a relevant inline recommendation |
| Affiliate conversion after click | **1 – 3%** | Typical SaaS trial-to-paid on a referred visit |
| Commission per conversion | **$15 – $60** (or 20–30% recurring) | Notion, beehiiv, hosting, design tools |
| Pages needed to be "a real site" | **15 – 25** | Enough for AdSense review and for internal linking to work |

**Break-even on effort is not at $10/month.** The first meaningful month is the one where
a page earns more than the hour spent improving it. Realistically:

- **Month 3:** 300–1,500 sessions/month → **$2–$15/month**. This is the "is it indexing at all" phase.
- **Month 6:** 3,000–10,000 sessions/month → **$25–$110/month** from ads, plus $0–$150 affiliate.
- **Month 12:** 15,000–60,000 sessions/month → **$150–$700/month** from ads, plus $100–$600 affiliate.

If month 6 arrives at the bottom of those ranges, the answer is not "more pages" — it is
"the pages are not the ones people search for". That is the decision this plan is built to
surface early.

---

## 3. Four experiments, not one deadline

The site is a single asset, but it can be read as four experiments with different
questions. Each one has a pass condition and a decision attached to it.

| Window | Question it answers | Pass condition | If it fails |
|---|---|---|---|
| **30 days** | Do the pages get indexed and appear for anything? | ≥ 60% of pages indexed in Search Console; ≥ 1 page ranking in the top 100 for its target query | Fix crawlability and internal links before adding pages. Do not publish more. |
| **60 days** | Are any pages wanted by searchers? | ≥ 100 organic sessions/month from ≥ 5 distinct queries; average position improving week over week | Change the query set, not the design. Pick queries with commercial intent and lower difficulty. |
| **90 days** | Is the unit economics plausible? | ≥ 400 organic sessions/month and ≥ $5 attributed revenue (ads or affiliate) | Re-evaluate the niche; keep the working pages, replace the rest. |
| **365 days** | Is this a business or a hobby? | ≥ 10,000 sessions/month and ≥ $150/month, with at least 3 pages each earning on their own | Keep as a small asset if it is cheap; do not invest further engineering time. |

---

## 4. Day 0–7 — launch

**Done already (this build):**

- [x] Five tools, each on its own indexable URL, mobile-first at 390 px
- [x] `sitemap.xml`, `robots.txt`, Open Graph tags, per-page FAQ structured data
- [x] `ads.txt` placeholder, labelled ad slots, one-switch AdSense config
- [x] Affiliate config with switchable URLs and a disclosure on every page
- [x] Privacy policy, About/method page, 404
- [x] Live on Vercel, HTTP 200 verified, screenshots taken

**This week:**

- [ ] Google Search Console: add the domain property, verify, submit `sitemap.xml`
- [ ] Bing Webmaster Tools: import from Search Console (Bing feeds DuckDuckGo and ChatGPT search)
- [ ] Pick **10 target queries** and write them down with the page that answers each. Start from:
      `engagement rate calculator`, `instagram engagement rate calculator`, `tiktok engagement rate`,
      `sponsorship rate calculator`, `how much to charge for a sponsored post`,
      `ai api cost calculator`, `gpt token cost`, `claude api pricing calculator`,
      `youtube rpm calculator`, `shorts rpm`, `freelance hourly rate calculator`,
      `freelance rate calculator us`, `utm builder`, `utm link generator`
- [ ] Ask 3 people who do this work to use one tool each and say what was missing; fix the top 3 complaints
- [ ] Decide the AdSense application moment (see §8) — **do not apply on day 1**

**Do not do this week:** add more tools, redesign, or buy traffic. Nothing is knowable yet.

---

## 5. Day 8–30 — make the site indexable and credible

1. **Internal links.** Every tool page links to two others in its own niche (done) and each
   new page must link to and from at least two existing pages. Orphan pages do not rank.
2. **Three new pages**, each answering a query the existing tools almost answer:
   - `/instagram-engagement-rate` — same calculator, Instagram-specific benchmarks and examples
   - `/youtube-shorts-rpm` — Shorts-only revenue page with its own worked example
   - `/sponsored-post-rates` — a rate-card page by follower tier and niche, no calculator needed
3. **A worked example on every tool page.** Real numbers, written out, so the page is useful
   before the reader touches an input. This is also what separates the page from the ten
   clones above it.
4. **Apply for AdSense at the end of week 3 or 4** if §8 is satisfied. Expect a first answer
   in 2–4 weeks; a rejection is normal and usually means "more original content, better
   navigation".
5. **Measure:** impressions in Search Console, indexed page count, and which query each
   impression came from.

---

## 6. Day 31–60 — earn the first links

- **Publish 3–4 more pages**, chosen by what Search Console is already showing impressions for
  (not by what seems interesting).
- **Link earning, the only kind that works at this size:**
  - Answer 5 real questions on Reddit (r/socialmedia, r/freelance, r/NewTubers) and link the
    tool only when it genuinely answers the question. Read each subreddit's rules first.
  - Submit the free tools to 3–5 curated directories (AlternativeTo, Product Hunt "free tools"
    collections, Indie Hackers). One listing that sticks beats fifty spam comments.
  - Write one genuinely useful guest piece for a creator-newsletter with a large audience and
    link the calculator as the tool version of the article.
- **Improve the two worst-performing pages rather than adding a sixth tool.** Compare bounce and
  scroll depth; if people leave before the result, the inputs are the problem.
- **Add email-free retention:** a "copy result" link is already there; add a shareable URL that
  encodes the inputs so a rate card can be pasted into an email. (Half a day of work, real utility.)

---

## 7. Day 61–90 — turn on the money

- [ ] AdSense approved → set `ADS.enabled = true` and the publisher ID in `src/config/site.ts`,
      fill `public/ads.txt`, redeploy.
- [ ] Apply to affiliate programmes that accept small sites: beehiiv, Notion affiliate,
      Canva, Wise, Plausible. Most take 1–3 weeks to approve.
- [ ] Put the **first real affiliate URL** into `src/config/affiliates.ts` and mark the card.
- [ ] Consent: if traffic includes the EU/UK, enable a Google-certified CMP in AdSense before
      serving ads (required since 2024). The calculator pages must stay usable if consent is refused.
- [ ] Check the 90-day experiment (§3) and write down the answer.
- **Avoid:** interstitial ads, ads above the result, and more than two ad units per page. The
  first measurement that matters is whether people still finish a calculation.

---

## 8. AdSense approval checklist

Google rejects sites that are thin, unclear, or hard to navigate. This site's job is to be
none of those. Before applying, confirm every line:

**Content**
- [ ] 15+ pages with original written content (this build has 8; add 7)
- [ ] Every tool page has: what it does, the formula, assumptions, a worked example, FAQ
- [ ] No placeholder text, no "lorem", no empty category pages
- [ ] No copied description text from vendors or other sites
- [ ] No AI-generated filler pages with no unique data

**Structure**
- [ ] About page that says who runs the site and how the numbers are made → `/about`
- [ ] Privacy policy that names Google AdSense and the opt-out links → `/privacy`
- [ ] Contact method that works (email link is acceptable) → in `/about`
- [ ] Working navigation from every page, and a 404 page
- [ ] `sitemap.xml` submitted in Search Console; `robots.txt` does not block AdSense crawler
      (the file explicitly allows `Mediapartners-Google`)

**Technical**
- [ ] No intrusive interstitials, no pop-ups, no auto-playing audio
- [ ] Ads never placed inside a form, next to a copy button, or above the result
- [ ] Site loads in under 2 seconds on 4G (currently ~100 KB, fonts included)
- [ ] Mobile usable at 390 px with no horizontal scroll (verified in `e2e/test_site.py`)
- [ ] HTTPS everywhere (Vercel provides it)
- [ ] A consent management platform configured if serving EU/UK traffic

**Policy risk to avoid**
- [ ] No claims of guaranteed income, no "make $X per month" copy
- [ ] No trademark use in a way that implies endorsement (footer disclaimer on every page)
- [ ] No scraped data presented as original analysis

---

## 9. Daily automated SEO expansion

The failure mode here is the obvious one: publishing 200 thin AI pages a day until Google
classifies the domain as spam. Google's scaled-content policy targets exactly that. So the
automation below **drafts and prepares; a person approves.** Volume is deliberately small
(3–5 pages a week), because each page has to be better than the ten pages already ranking.

**What to automate (a scheduled morning run):**

1. **Query harvesting** — pull new questions from Search Console (queries with impressions
   but position > 15), Google's "People also ask", and Reddit threads in the niche. Append to
   a `content/queue.md` with the source URL.
2. **Page drafting from a template** — a page per *data variant*, not per keyword:
   - `AI model pricing` pages generated automatically from `src/config/models.ts` when a
     vendor changes a price (the table is already structured for this)
   - `RPM by niche` and `CPM by niche` pages from `src/config/benchmarks.ts`
   - `Freelance rate in {country}` pages with country-specific tax defaults, each with a
     written explanation of the tax assumption (not just a different number)
3. **Freshness** — a weekly diff of the three vendor pricing pages. If a price changed, open a
   pull request that updates `models.ts` and `PRICES_VERIFIED`, and regenerate the OG/date
   stamps. Stale price tables are the main reason a tool page loses rankings.
4. **Internal linking** — every new page automatically links to its two nearest siblings and
   gets a line added to the hub's index.
5. **Sitemap + IndexNow** — regenerate `sitemap.xml` on every merge and ping IndexNow. Request
   indexing in Search Console for the week's new URLs only.
6. **Weekly report** — sessions, impressions, clicks, average position, revenue by page,
   plus the single page that lost the most position. One screen, every Monday.

**What a human still does:** approve each drafted page, write the opening two paragraphs,
check the numbers, and decide the title. That last part is the difference between a page that
ranks and a page that exists.

---

## 10. Month 4–6 — depth over breadth

- **Consolidate:** if two pages compete for the same query, merge them into the stronger one
  and redirect the other. Ten strong pages outrank thirty overlapping ones.
- **Add a second format per topic:** the calculator plus a "what this number should be" guide
  plus a comparison table. The guide earns links; the calculator earns the click.
- **Add the AI-cost tracker** — a small public page logging price changes over time with dates.
  This is the kind of page journalists and newsletters link to, and it is generated from the
  same config file.
- **Test one paid channel** with $50, only after organic is working: a newsletter sponsorship
  aimed at creators. Paid traffic to a free tool rarely pays back; it is a test of the landing
  page, not a revenue channel.

## 11. Month 7–12 — decide what this is

- **Double down** if: ≥ 3 pages each earn ≥ $20/month on their own, and one page has ranked in
  the top 5 for its query. Then build 10 more pages in that same cluster, because the
  cluster is what ranks, not the page.
- **Hold** if: traffic grows but revenue per session is under $2/1,000. Then move to
  higher-CPM topics (finance, B2B software) rather than adding creator tools.
- **Stop** if: after 12 months the site is under 5,000 sessions/month with a clear
  downward trend. Keep it live (it costs nothing) and stop spending time.

---

## 12. Risks and the honest counter-arguments

| Risk | Why it is real | Mitigation |
|---|---|---|
| Google algorithm change | Utility pages can lose 60% of traffic in one update | Diversify query clusters; keep an email-free but link-worthy asset (a data page) |
| AI Overviews answer the query directly | "What is a good engagement rate" may be answered in the SERP | Own the *calculation* and the *personalised number*, which an overview cannot produce |
| AdSense rejection | Common on new domains | §8 checklist; apply at 15+ pages, not 8 |
| Zero links, zero authority | The site has no domain history | Directories + genuine answers in communities, 3–5 links in month 2, not 50 |
| Thin-content penalty from automation | Very likely if §9 is run without review | Draft-and-approve, 3–5 pages/week, every page carries unique data |
| Currency/price drift on the AI page | Wrong prices destroy trust in a tool | Weekly diff job, `PRICES_VERIFIED` displayed on the page |

---

## 13. One-line summary

Publish fifteen genuinely useful pages in ninety days, let Search Console tell you which
three matter, put ads and affiliate links on those, and decide at month six whether this is
an asset or a hobby — using the numbers in §2, not optimism.
