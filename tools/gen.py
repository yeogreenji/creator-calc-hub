# -*- coding: utf-8 -*-
"""Generates the guide and calculator pages for creator-calc-hub.

The hand-written pages (index, the first five tools, about, privacy) stay as they are;
everything added after 2026-12-02 is produced from this file so the chrome, meta tags
and internal links stay consistent.

    python3 tools/gen.py
"""
import html as H
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://creator-calc-hub.vercel.app"
TODAY = "2026-12-02"

# --------------------------------------------------------------------------- tools
# Each tool: slug, nav label, title, description, h1, kicker, intro, form html,
# module (TS file), prose html, faq [(q, a)], related [(href, label)], ld type name.
TOOLS = [
    dict(
        slug="sponsorship-rate",
        nav="Sponsor rate",
        title="Sponsored Video Rate Calculator — what to charge a brand in 2027",
        desc="Work out a defensible sponsorship rate from median views, niche and audience country, then see the same number with 30-day or 90-day paid usage and whitelisting.",
        h1="What to charge for a sponsored video",
        kicker="Rate calculator",
        intro=(
            "A brand deal is priced on reach, audience quality, format and rights — not on follower count. "
            "Put in your median views and the two things that move a rate most, and you get a floor, a target "
            "and a stretch number for one placement."
        ),
        form="""
              <div class="field">
                <label for="platform">Placement</label>
                <select id="platform" name="platform">
                  <option value="yt-dedicated">YouTube — dedicated video</option>
                  <option value="yt-integration" selected>YouTube — 60s integration</option>
                  <option value="shorts">YouTube Shorts / Reels</option>
                  <option value="tiktok">TikTok video</option>
                  <option value="newsletter">Newsletter slot</option>
                  <option value="podcast">Podcast host-read</option>
                </select>
                <p class="help">Each placement has its own CPM band; a Short and a dedicated video are not the same product.</p>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="reach">Median reach <span class="hint">views / opens</span></label>
                  <input id="reach" name="reach" type="text" inputmode="numeric" data-format="comma" value="42,000" autocomplete="off" />
                </div>
                <div class="field">
                  <label for="cpm">Base CPM <span class="hint">$ /1,000</span></label>
                  <input id="cpm" name="cpm" type="number" inputmode="decimal" min="1" max="200" step="1" value="16" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="niche">Audience niche</label>
                  <select id="niche" name="niche">
                    <option value="1.40">Personal finance &amp; investing</option>
                    <option value="1.30">B2B, software, business</option>
                    <option value="1.10" selected>Tech &amp; gadgets</option>
                    <option value="1.05">Beauty, fashion, fitness</option>
                    <option value="1.00">Education &amp; how-to</option>
                    <option value="0.95">Travel</option>
                    <option value="0.90">Food &amp; cooking</option>
                    <option value="0.85">Gaming, vlog, lifestyle</option>
                    <option value="0.80">Kids &amp; animation</option>
                  </select>
                </div>
                <div class="field">
                  <label for="us">US / UK / CA / AU share <span class="hint">%</span></label>
                  <input id="us" name="us" type="number" inputmode="numeric" min="0" max="100" step="1" value="61" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="rights">Rights requested</label>
                  <select id="rights" name="rights">
                    <option value="1">Organic only</option>
                    <option value="1.3" selected>+30 days paid usage</option>
                    <option value="1.6">+90 days paid usage</option>
                    <option value="1.75">+90 days and whitelisting</option>
                  </select>
                </div>
                <div class="field">
                  <label for="exclusive">Category exclusivity <span class="hint">days</span></label>
                  <input id="exclusive" name="exclusive" type="number" inputmode="numeric" min="0" max="180" step="30" value="0" />
                </div>
              </div>

              <div class="actions">
                <button type="button" class="btn ghost small" id="sr-reset">Reset to example</button>
              </div>
        """,
        module="sponsorship-rate",
        prose="""
          <h2>Why the rate is built on median reach</h2>
          <p>
            A media buyer plans a campaign against a number that will repeat. Your best video is not that
            number; your last twenty posts are. If you quote the outlier, the campaign report arrives with a
            lower figure than the plan, and the second deal never happens. Median reach is also the number a
            buyer can check themselves, which makes your quote verifiable rather than hopeful.
          </p>
          <div class="formula">
            rate = (reach ÷ 1,000) × CPM × niche factor × country factor × rights factor
          </div>

          <h3>The two factors people forget</h3>
          <p>
            <strong>Country.</strong> The same 50,000 views are worth two to three times more from a US, UK,
            Canadian or Australian audience, because the advertiser's cost per acquisition differs by that
            much. This is the single largest lever a creator controls, and it is invisible in a follower count.
          </p>
          <p>
            <strong>Rights.</strong> A 60-second integration with 90 days of paid usage is not the same product
            as an organic mention. Most creators negotiate hard on the fee and then hand over perpetual,
            worldwide, all-media rights for nothing — which is a 50% discount they never noticed they gave.
          </p>

          <h3>What the number is not</h3>
          <p>
            It is a starting position, not a market price. The CPM bands behind it are published planning
            ranges, wide on purpose because two similar channels often differ threefold. After three closed
            deals, replace the CPM with your own — your data beats any published band, including this one.
          </p>
        """,
        faq=[
            ("Should I price by followers or by views?",
             "Views. Followers are a distribution asset, not a deliverable; the brand is buying impressions on a specific placement. Median views over your last 15–20 posts of the same format is the number that repeats."),
            ("What is a normal CPM for a sponsored YouTube video?",
             "Roughly $10–16 for a 60-second integration and $15–45 for a dedicated video, per 1,000 median views, with finance and B2B at the top and entertainment at the bottom. Treat any single figure as a starting band, not a fact."),
            ("How much should paid usage add?",
             "About 25–40% for 30 days of paid media on named channels, 50–80% for 90 days, and another 30–50% for whitelisting. Perpetual, all-media rights should be priced at three times the organic fee or refused."),
            ("Do I charge extra for exclusivity?",
             "Yes. Category exclusivity for 30 days typically adds 30–40% because it takes other deals off your calendar. Name the competitors in the contract so the definition cannot grow later."),
            ("Why is my figure lower than what I was offered?",
             "The bands assume a mid-tier CPM. If a brand offered more, take it — then raise your CPM input for the next quote. The calculator is a floor for your reasoning, not a ceiling on your pricing."),
        ],
        related=[("/engagement-rate", "Engagement rate first"), ("/newsletter-rate", "Newsletter pricing"), ("/guides/brand-deal-contract-terms", "Contract terms that cost you")],
    ),
    dict(
        slug="newsletter-rate",
        nav="Newsletter rate",
        title="Newsletter Sponsorship Rate Calculator — price a slot from opens, not subscribers",
        desc="Turn list size and open rate into the number of people who actually see a sponsor slot, then price a primary or secondary placement from CPM bands.",
        h1="What a newsletter slot is worth",
        kicker="Rate calculator",
        intro=(
            "Newsletter sponsorships are sold on opens, not subscribers. A 10,000-person list at 55% open "
            "beats a 25,000-person list at 18%, and the price should say so. Two numbers in, a slot value out."
        ),
        form="""
              <div class="grid-2">
                <div class="field">
                  <label for="list">List size</label>
                  <input id="list" name="list" type="text" inputmode="numeric" data-format="comma" value="9,400" autocomplete="off" />
                </div>
                <div class="field">
                  <label for="open">Open rate <span class="hint">%</span></label>
                  <input id="open" name="open" type="number" inputmode="decimal" min="1" max="100" step="0.1" value="48" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="placement">Placement</label>
                  <select id="placement" name="placement">
                    <option value="1" selected>Primary — above the fold</option>
                    <option value="0.45">Secondary — a section further down</option>
                    <option value="0.25">Classified / text line</option>
                  </select>
                </div>
                <div class="field">
                  <label for="click">Click rate <span class="hint">%</span></label>
                  <input id="click" name="click" type="number" inputmode="decimal" min="0" max="40" step="0.1" value="4.2" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="cpm">Base CPM <span class="hint">$ /1,000 opens</span></label>
                  <input id="cpm" name="cpm" type="number" inputmode="decimal" min="1" max="300" step="1" value="35" />
                </div>
                <div class="field">
                  <label for="niche">Audience</label>
                  <select id="niche" name="niche">
                    <option value="1.4">B2B, software, finance</option>
                    <option value="1.15" selected>Marketing, design, creators</option>
                    <option value="1.0">General interest</option>
                    <option value="0.85">Consumer lifestyle</option>
                  </select>
                </div>
              </div>

              <div class="actions">
                <button type="button" class="btn ghost small" id="nr-reset">Reset to example</button>
              </div>
        """,
        module="newsletter-rate",
        prose="""
          <h2>Opens are the product</h2>
          <p>
            A sponsor buys impressions inside an inbox. The only impressions that count are the ones where
            someone actually opened the mail, so the reach of a slot is <em>list size × open rate</em>, and
            everything else — subscriber count, growth rate, design — is a supporting detail.
          </p>
          <div class="formula">
            slot reach = list size × open rate<br />
            rate = (reach ÷ 1,000) × CPM × placement factor
          </div>

          <h3>Why primary beats three secondaries</h3>
          <p>
            A primary slot sits where the reader already is, above the fold and before the first link. A
            secondary slot in the middle of a long issue might see a third of the opens — which is why it is
            priced at roughly 45% rather than 100%. Selling four placements at full price is the fastest way to
            lose a sponsor who measures clicks.
          </p>

          <h3>The number that sells the slot</h3>
          <p>
            Click rate, not open rate, is what a performance-minded buyer asks about — and the only number you
            can put next to a competitor's. Report clicks per issue and click-through rate from your own sends;
            a 4% click rate on 4,500 opens is 180 visits, which is a sentence a media buyer can take to their
            manager.
          </p>

          <h3>What to charge beyond the slot</h3>
          <p>
            Add for a dedicated send (roughly 1.5–2× the primary rate), for a custom section (a small premium),
            and for a guaranteed position for a quarter (a package discount, not a free upgrade). Do not add
            for a link in a past issue: archive traffic is not a placement.
          </p>
        """,
        faq=[
            ("Is CPM based on subscribers or opens?",
             "Opens, when you are pricing honestly. $35 per 1,000 opens for a business audience is a normal band; the same figure per 1,000 subscribers would be three times too cheap for a 30% open rate."),
            ("What open rate should I expect?",
             "40–55% is healthy for a niche B2B or creator newsletter, 25–35% for a large general one. Apple Mail privacy inflates some opens, so quote clicks alongside the open rate."),
            ("How much is a dedicated send worth?",
             "Roughly 1.5–2× a primary slot. It costs you an issue, the sponsor gets the whole attention of the list, and the rate should reflect that."),
            ("Can I charge for a classified line?",
             "Around 20–30% of a primary slot. It is a real placement with real clicks, so do not give it away as a favour."),
        ],
        related=[("/sponsorship-rate", "Video sponsorship rate"), ("/guides/newsletter-sponsorship-pricing", "The pricing guide"), ("/engagement-rate", "Engagement benchmarks")],
    ),
    dict(
        slug="campaign-roi",
        nav="Campaign ROI",
        title="Campaign ROI Calculator — revenue, spend, ROAS and break-even CPA",
        desc="Enter spend, revenue and margin to get ROI, ROAS, break-even CPA and the number of sales you need before a campaign pays for itself.",
        h1="Did the campaign pay for itself",
        kicker="Campaign maths",
        intro=(
            "ROI and ROAS are not the same number, and neither one is the number that matters if you do not "
            "know your margin. This works out all three, plus the cost per acquisition you can afford."
        ),
        form="""
              <div class="grid-2">
                <div class="field">
                  <label for="spend">Campaign spend <span class="hint">$</span></label>
                  <input id="spend" name="spend" type="text" inputmode="numeric" data-format="comma" value="1,450" autocomplete="off" />
                </div>
                <div class="field">
                  <label for="revenue">Attributed revenue <span class="hint">$</span></label>
                  <input id="revenue" name="revenue" type="text" inputmode="numeric" data-format="comma" value="4,200" autocomplete="off" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="margin">Gross margin <span class="hint">%</span></label>
                  <input id="margin" name="margin" type="number" inputmode="numeric" min="0" max="100" step="1" value="65" />
                </div>
                <div class="field">
                  <label for="orders">Orders</label>
                  <input id="orders" name="orders" type="number" inputmode="numeric" min="0" step="1" value="60" />
                </div>
              </div>

              <div class="actions">
                <button type="button" class="btn ghost small" id="roi-reset">Reset to example</button>
              </div>
        """,
        module="campaign-roi",
        prose="""
          <h2>ROAS is not profit</h2>
          <p>
            ROAS divides revenue by spend, so it ignores what the product costs to make. A 3× ROAS on a 30%
            margin campaign loses money; a 1.8× ROAS on an 80% margin campaign does not. ROI uses profit, which
            is why it is the number to make decisions on and ROAS is the number to report internally.
          </p>
          <div class="formula">
            ROAS = revenue ÷ spend<br />
            profit = revenue × margin − spend<br />
            ROI = profit ÷ spend × 100<br />
            break-even CPA = revenue per order × margin
          </div>

          <h3>Break-even CPA is the number to negotiate against</h3>
          <p>
            If an order is worth $70 and your margin is 65%, you can spend up to $45.50 to acquire one customer
            before the campaign stops paying for itself. That figure is what you compare against a creator's
            quoted CPM: divide the fee by the clicks or orders you expect and you have a cost per acquisition to
            set beside it.
          </p>

          <h3>Attribution will be approximate</h3>
          <p>
            Creator campaigns are usually measured with a code, a UTM link or a post-purchase survey, and each
            undercounts in a different way. Treat the number as a direction: a campaign that returns 2.5× on
            tracked revenue is strong, one that returns 0.8× on tracked revenue rarely turns out to be a winner
            once you dig.
          </p>
        """,
        faq=[
            ("What is a good ROAS for a creator campaign?",
             "For e-commerce with healthy margins, 2–4× tracked revenue is a solid result and 1.5× can still be profitable if the margin is high. Anything under 1× needs a reason to run again."),
            ("Should I use ROI or ROAS?",
             "Decide with ROI (it accounts for margin) and report ROAS (it is the common language). If the two disagree, the margin is the reason."),
            ("How do I know which sales came from the campaign?",
             "A discount code, a UTM-tagged link and a post-purchase survey question are the three practical methods. Use two of them; each misses a different group."),
            ("What is a break-even CPA?",
             "Revenue per order multiplied by gross margin: the most you can pay to acquire one order without losing money on it."),
        ],
        related=[("/sponsorship-rate", "Price the placement"), ("/break-even", "Break-even units"), ("/utm-builder", "Tag the campaign")],
    ),
    dict(
        slug="break-even",
        nav="Break-even",
        title="Break-Even Calculator for Digital Products — units, days and the ad spend you can carry",
        desc="Fixed costs, price and unit cost in; break-even units, break-even revenue and the days to get there out. Built for ebooks, templates and courses.",
        h1="How many copies before it pays",
        kicker="Break-even",
        intro=(
            "A digital product has almost no unit cost, which makes break-even feel trivial — and then platform "
            "fees, ad spend and the hours you spent arrive. This counts all three."
        ),
        form="""
              <div class="grid-2">
                <div class="field">
                  <label for="price">Price <span class="hint">$</span></label>
                  <input id="price" name="price" type="number" inputmode="decimal" min="0" step="0.5" value="12" />
                </div>
                <div class="field">
                  <label for="fee">Platform fee <span class="hint">% of price</span></label>
                  <input id="fee" name="fee" type="number" inputmode="decimal" min="0" max="60" step="0.5" value="13" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="fixed">Fixed costs <span class="hint">$ — tools, ads, design</span></label>
                  <input id="fixed" name="fixed" type="text" inputmode="numeric" data-format="comma" value="600" autocomplete="off" />
                </div>
                <div class="field">
                  <label for="unit">Per-unit cost <span class="hint">$ — payment fee, delivery</span></label>
                  <input id="unit" name="unit" type="number" inputmode="decimal" min="0" step="0.1" value="0.6" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="sales">Expected sales <span class="hint">per month</span></label>
                  <input id="sales" name="sales" type="number" inputmode="numeric" min="0" step="1" value="25" />
                </div>
                <div class="field">
                  <label for="hours">Hours you spent building</label>
                  <input id="hours" name="hours" type="number" inputmode="numeric" min="0" step="1" value="40" />
                </div>
              </div>

              <div class="actions">
                <button type="button" class="btn ghost small" id="be-reset">Reset to example</button>
              </div>
        """,
        module="break-even",
        prose="""
          <h2>Break-even is a contribution question</h2>
          <p>
            What one sale contributes after the platform's cut and the per-unit cost is the contribution margin.
            Divide the fixed costs by it and you have the number of sales before the product has paid for
            itself. The interesting part is the fourth number: the effective hourly rate those sales earn you,
            which is usually lower than the creator expects.
          </p>
          <div class="formula">
            contribution = price × (1 − fee%) − unit cost<br />
            break-even units = fixed costs ÷ contribution<br />
            effective hourly = (units × contribution − fixed) ÷ hours
          </div>

          <h3>Gumroad's fee, and everyone else's</h3>
          <p>
            At the time of writing Gumroad's flat fee is around 10% plus a payment-processing component, which
            lands near 13% for a $12 product; Stripe is roughly 2.9% + $0.30; PayPal is similar. Set the fee
            field to your own checkout's real number rather than the default.
          </p>

          <h3>The number this page is really about</h3>
          <p>
            A $12 template that takes 40 hours to build and sells 25 copies a month, after fees and $600 of
            fixed cost, pays about $6 an hour in the first year. That is not an argument against making it — it
            is an argument for pricing it higher, reusing the work, or treating the first product as the proof
            that gets you the second one.
          </p>
        """,
        faq=[
            ("Does break-even include my time?",
             "Only in the effective hourly figure. Your hours are not a cash cost, but they are the real reason most products feel unprofitable, so the page shows both."),
            ("What counts as a fixed cost?",
             "Anything you pay before the first sale: tools, design, ads, a domain. Payment fees belong in the per-unit cost or the fee percentage, not both."),
            ("Why does a 13% platform fee matter so much?",
             "Because it is charged on the price, not the profit. On a $12 product with $0.60 unit cost it takes about a fifth of every contribution."),
            ("How do I raise the effective hourly rate?",
             "Raise the price, cut the scope, or sell the same asset more times. All three are easier than selling many more units."),
        ],
        related=[("/payout-fees", "Fees and net payout"), ("/campaign-roi", "Campaign ROI"), ("/freelance-rate", "Your hourly rate")],
    ),
    dict(
        slug="payout-fees",
        nav="Payout fees",
        title="Payout Fee Calculator — what actually reaches your bank from a $12 sale",
        desc="See the gross-to-net of a digital sale across Gumroad, Stripe, PayPal and Lemon Squeezy, including currency conversion and payout fees.",
        h1="What actually arrives in your account",
        kicker="Fees &amp; net",
        intro=(
            "The price on the page is not the money you get. Platform commission, payment processing, currency "
            "conversion and a payout fee each take a slice — and on a $12 product the slices are the margin."
        ),
        form="""
              <div class="grid-2">
                <div class="field">
                  <label for="price">Sale price <span class="hint">$</span></label>
                  <input id="price" name="price" type="number" inputmode="decimal" min="1" step="0.5" value="12" />
                </div>
                <div class="field">
                  <label for="channel">Where you sell</label>
                  <select id="channel" name="channel">
                    <option value="gumroad" selected>Gumroad (10% + processing)</option>
                    <option value="stripe">Stripe checkout (2.9% + $0.30)</option>
                    <option value="paypal">PayPal (3.49% + $0.49)</option>
                    <option value="lemonsqueezy">Lemon Squeezy (5% + 50¢)</option>
                    <option value="custom">Custom — set the fields below</option>
                  </select>
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="pct">Percentage fee <span class="hint">%</span></label>
                  <input id="pct" name="pct" type="number" inputmode="decimal" min="0" max="60" step="0.1" value="13" />
                </div>
                <div class="field">
                  <label for="flat">Flat fee <span class="hint">$ per sale</span></label>
                  <input id="flat" name="flat" type="number" inputmode="decimal" min="0" step="0.01" value="0.3" />
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label for="sales">Sales per month</label>
                  <input id="sales" name="sales" type="number" inputmode="numeric" min="0" step="1" value="40" />
                </div>
                <div class="field">
                  <label for="fx">Currency conversion <span class="hint">%</span></label>
                  <input id="fx" name="fx" type="number" inputmode="decimal" min="0" max="10" step="0.1" value="1.5" />
                </div>
              </div>

              <div class="actions">
                <button type="button" class="btn ghost small" id="pf-reset">Reset to example</button>
              </div>
        """,
        module="payout-fees",
        prose="""
          <h2>Fees are a percentage of the price, not of the profit</h2>
          <p>
            On a $12 sale with a 13% combined fee and a $0.30 flat charge, about $1.86 leaves before you have
            paid for anything else. That is 15% of the price and, if your contribution margin is $8, about 23%
            of the profit. The lower the price, the harder a percentage fee bites — which is why a $5 product
            and a $12 product are not the same business.
          </p>

          <h3>Payout fees and conversion</h3>
          <p>
            Selling in USD from a non-US account usually adds two more costs: a conversion spread of roughly
            1–3% and a fixed payout fee (often $1–$3, sometimes free above a threshold). Monthly payouts
            amortise the fixed part; weekly payouts do not. Add the conversion figure above and keep the
            platform's payout schedule in mind when you plan cash flow.
          </p>

          <h3>Raising the price is the cheapest fee cut</h3>
          <p>
            Moving a $12 product to $15 raises the net by about $2.60 — more than switching platforms is likely
            to save you, and it costs nothing to try. The fee table is there to show you exactly how much a
            price change is worth after everyone has taken their slice.
          </p>
        """,
        faq=[
            ("Which platform keeps the least?",
             "For a $12 digital product, a plain Stripe checkout on your own site is usually cheapest, then Lemon Squeezy, then Gumroad and PayPal. Each also provides something different — discovery, tax handling, simplicity — so the cheapest fee is not always the cheapest option."),
            ("Do the percentages include payment processing?",
             "On Gumroad, no: the 10% is separate from the processing component, which is why the combined figure lands near 13%. On Stripe and PayPal the quoted rate already includes processing."),
            ("Why does currency conversion matter so much?",
             "It is charged on the whole amount, not on the margin, and it is invisible until you compare the payout with the sales report."),
            ("Should I set a higher price to cover fees?",
             "Yes — price for the net you want, not the gross. That is the same reasoning as pricing a sponsorship from the fee you need to keep."),
        ],
        related=[("/break-even", "Break-even units"), ("/freelance-rate", "Freelance take-home"), ("/campaign-roi", "Campaign ROI")],
    ),
]


KIT_URL = "https://gumroad.com/l/sponsorship-kit-2027"
KIT_FREE_URL = "/free-templates"


def kit_cta(show_free=True):
    free_line = (f'<p class="small">Want the templates first? <a href="{KIT_FREE_URL}">Download them free</a>.</p>'
                 if show_free else "")
    return f"""
          <aside class="kit-cta" aria-label="Creator Sponsorship Kit">
            <p class="eyebrow" style="margin:0">From the studio</p>
            <h3>Creator Sponsorship Kit — $12</h3>
            <p>
              Rate workbook with live formulas, a 17-page pitch playbook, 42 prompts, and the media kit and rate
              card templates. Seven files, instant download, 30-day refund.
            </p>
            <a class="btn" href="{KIT_URL}" target="_blank" rel="sponsored noopener">See the kit →</a>
            {free_line}
          </aside>
"""


# ---------------------------------------------------------------- kit preview
# Everything shown here is taken from the delivered kit: the workbook's own
# example channel, the playbook's clause table (p.13) and objection replies
# (p.11–12), and the package ladder with the workbook's prices.

def _sheet_card():
    return """
      <article class="kit-card">
        <div class="kit-card-head">
          <span class="kit-file">02 · Sponsorship-Rate-Workbook.xlsx</span>
          <span class="kit-tab">tab 2_Rate_Calculator</span>
        </div>
        <table class="sheet">
          <thead>
            <tr><th>Format</th><th>Reach</th><th>CPM</th><th>Floor</th><th class="rate-h">Rate</th><th>Stretch</th></tr>
          </thead>
          <tbody>
            <tr><td>Dedicated video</td><td class="in">42,000</td><td>25</td><td>710</td><td class="rate">1,580</td><td>1,980</td></tr>
            <tr><td>60s integration</td><td>37,800</td><td>16</td><td>410</td><td class="rate">910</td><td>1,140</td></tr>
            <tr><td>Newsletter primary</td><td>4,512</td><td>35</td><td>107</td><td class="rate">240</td><td>300</td></tr>
          </tbody>
        </table>
        <p class="kit-cap">Nine placements, live formulas, and a floor column so a deal below it is flagged before you say yes.
          The cream cell is the only thing you type: the workbook's own example channel, 42,000 median views and 61% US/UK/CA.</p>
      </article>"""


def _clause_card():
    return """
      <article class="kit-card">
        <div class="kit-card-head">
          <span class="kit-file">03 · Brand-Pitch-Playbook.pdf</span>
          <span class="kit-tab">page 13</span>
        </div>
        <p class="kit-h4">The six clauses that cost creators money</p>
        <dl class="clause">
          <div class="clause-row">
            <dt>Usage rights</dt>
            <dd><span>They write</span> “perpetual, worldwide, all media”</dd>
            <dd><span>You counter with</span> A fixed term: 30 or 90 days, paid media only, named channels, renewal at a stated fee</dd>
          </div>
          <div class="clause-row">
            <dt>Exclusivity</dt>
            <dd><span>They write</span> “no competing brands during the term”</dd>
            <dd><span>You counter with</span> Named competitor list, 30 days, windows around the post, priced as a line item</dd>
          </div>
          <div class="clause-row">
            <dt>Kill fee</dt>
            <dd><span>They write</span> nothing, or “Client may cancel”</dd>
            <dd><span>You counter with</span> 50% once the script is approved, 100% after filming, cancellation window stated</dd>
          </div>
        </dl>
        <p class="kit-cap">Three of the six. The page also has the disclosure rule that makes a brand's compliance team relax,
          and the eight fields an invoice needs before anyone pays it.</p>
      </article>"""


def _objection_card():
    return """
      <article class="kit-card">
        <div class="kit-card-head">
          <span class="kit-file">03 · Brand-Pitch-Playbook.pdf</span>
          <span class="kit-tab">pages 11–12</span>
        </div>
        <p class="kit-h4">Eight sentences you will hear, and the answer</p>
        <div class="reply">
          <p class="reply-q">“That is above our budget.”</p>
          <p class="reply-bad"><span>The reply most people send</span>“No problem — I can do 20% off for a first deal.”</p>
          <p class="reply-good"><span>The reply in the kit</span>“Understood — what is the number you can sign this month? I can build the scope to fit it: at $X I would do the 60-second integration without the story set or paid usage.”</p>
        </div>
        <div class="reply">
          <p class="reply-q">“We need it in three days.”</p>
          <p class="reply-bad"><span>The reply most people send</span>“Sure, I'll make it work.”</p>
          <p class="reply-good"><span>The reply in the kit</span>“I can do [date] at the standard rate, or three days at +25% rush — it displaces a scheduled piece and I have to pay for that.”</p>
        </div>
        <div class="reply">
          <p class="reply-q">“We want exclusivity for the category.”</p>
          <p class="reply-bad"><span>The reply most people send</span>“Of course, happy to keep it exclusive.”</p>
          <p class="reply-good"><span>The reply in the kit</span>“Happy to. Category exclusivity for 30 days is +$X, because it takes two other deals off my calendar. Longer, or the whole category, costs proportionally more.”</p>
        </div>
        <p class="kit-cap">Same objection, same length, three different outcomes — the difference is scope, not discount.</p>
      </article>"""


def _ladder_card():
    return """
      <article class="kit-card">
        <div class="kit-card-head">
          <span class="kit-file">02 · Sponsorship-Rate-Workbook.xlsx</span>
          <span class="kit-tab">tab 3_Packages</span>
        </div>
        <p class="kit-h4">Three prices, one anchor</p>
        <div class="ladder">
          <div class="ladder-col">
            <p class="ladder-name">Starter</p>
            <p class="ladder-price">$710</p>
            <p class="ladder-what">60-second integration in one video, organic only, one revision round.</p>
          </div>
          <div class="ladder-col mid">
            <p class="ladder-name">Standard</p>
            <p class="ladder-price">$1,580</p>
            <p class="ladder-what">Dedicated 90-second segment, pinned comment, one story set, 30-day paid usage.</p>
          </div>
          <div class="ladder-col">
            <p class="ladder-name">Flagship</p>
            <p class="ladder-price">$3,790</p>
            <p class="ladder-what">Dedicated video, three cutdowns, 90-day paid usage, whitelisting, one slot held.</p>
          </div>
        </div>
        <p class="kit-cap">The middle is the one you want sold. When it is “too expensive”, the ladder answers with scope:
          <em>“I can do the integration alone at the Starter rate — it just does not include usage or the story set.”</em></p>
      </article>"""


def _buy_bar(compact=False):
    if compact:
        return f"""
      <div class="kit-buy">
        <div class="kit-buy-main">
          <p class="kit-price">$12 <span>one-off</span></p>
          <p class="kit-what">The whole kit: 7 files, a 17-page playbook, 42 prompts, the rate workbook, the media kit and rate card templates, the deal-terms checklist.</p>
        </div>
        <div class="kit-buy-act">
          <a class="btn" href="{KIT_URL}" target="_blank" rel="sponsored noopener">Get the kit →</a>
          <a class="btn ghost" href="{KIT_FREE_URL}">Free templates</a>
        </div>
      </div>"""
    return f"""
      <div class="kit-buy">
        <div class="kit-buy-main">
          <p class="kit-price">$12 <span>one-off · instant download</span></p>
          <p class="kit-what">7 files: rate workbook with live formulas · 17-page pitch playbook · 42 AI prompts ·
            media kit and rate card templates · deal-terms checklist · start-here guide. Excel, Google Sheets and Numbers; HTML printed to PDF.
            30-day refund if it does not get a pitch out of you.</p>
        </div>
        <div class="kit-buy-act">
          <a class="btn" href="{KIT_URL}" target="_blank" rel="sponsored noopener">Get the kit — $12 →</a>
          <a class="btn ghost" href="{KIT_FREE_URL}">Try the free templates first</a>
        </div>
      </div>"""


def kit_preview(compact=False):
    """The $12 kit shown rather than described. `compact` is for tool pages."""
    if compact:
        return f"""
      <section class="kit-sec compact" id="kit" aria-labelledby="kit-title">
        <div class="wrap">
          <div class="kit-head">
            <p class="eyebrow">From the studio · $12</p>
            <h2 id="kit-title" class="kit-title">The kit behind these numbers</h2>
            <p class="kit-lede">Two pages of it, unedited: the workbook tab that holds nine placements at once, and the paragraph
              that keeps a rate where you set it after the brand says “that is above our budget”.</p>
          </div>
          <div class="kit-grid">
            {_sheet_card()}
            {_objection_card()}
          </div>
          {_buy_bar(compact=True)}
        </div>
      </section>"""
    return f"""
      <section class="kit-sec" id="kit" aria-labelledby="kit-title">
        <div class="wrap">
          <div class="kit-head">
            <p class="eyebrow">The paid part, opened up</p>
            <h2 id="kit-title" class="kit-title">What $12 actually buys</h2>
            <p class="kit-lede">The calculators are free and stay free. The kit is the same arithmetic plus the paperwork around it:
              the workbook that holds every placement at once, the contract clauses that decide whether you get paid, and the
              sentences that keep a rate where you set it. Four pages of it, exactly as they ship — no mock-ups.</p>
          </div>
          <div class="kit-grid">
            {_sheet_card()}
            {_ladder_card()}
            {_clause_card()}
            {_objection_card()}
          </div>
          {_buy_bar()}
        </div>
      </section>"""


NAV = [
    ("/", "All tools"),
    ("/sponsorship-rate", "Sponsor rate"),
    ("/youtube-rpm", "YouTube RPM"),
    ("/freelance-rate", "Freelance rate"),
    ("/guides", "Guides"),
    ("/about", "About"),
]

DELIVERABLE = {"/engagement-rate", "/sponsorship-rate", "/newsletter-rate", "/freelance-rate"}

from content_guides import GUIDES

EXISTING = [
    ("/engagement-rate", "01", "Engagement rate &amp; sponsorship price",
     "Turn followers, likes and comments into an engagement rate with a tier benchmark, then into a defensible rate range for a sponsored post, story set or short video."),
    ("/ai-api-cost", "02", "AI token &amp; API cost estimator",
     "Compare 16 current models on your own token mix and monthly volume. List prices, verified against vendor pages, with a comparison table."),
    ("/youtube-rpm", "03", "YouTube &amp; Shorts RPM estimator",
     "Monthly ad revenue from views and RPM, split between long-form and Shorts, with niche RPM defaults and the views needed to hit a target."),
    ("/freelance-rate", "04", "Freelance rate &amp; take-home",
     "Start from the income you want to keep. Get an hourly, day and project rate that survives tax, platform fees, admin time and time off."),
    ("/utm-builder", "05", "UTM campaign link builder",
     "Five fields, one clean URL, correct parameter order, lower-case values and a warning before the link that quietly splits your report."),
]

# position, slug, short description for the new tools as hub cards
NEW_CARDS = {
    "sponsorship-rate": ("06", "Sponsored video rate",
        "Median views, niche, audience country and rights in; a floor, target and stretch rate out — with the paid-usage and whitelisting uplifts priced separately."),
    "newsletter-rate": ("07", "Newsletter slot rate",
        "Price a sponsor slot from opens rather than subscribers, with primary, secondary and classified placements priced apart."),
    "campaign-roi": ("08", "Campaign ROI &amp; ROAS",
        "ROI, ROAS, profit and break-even cost per acquisition from spend, revenue, margin and orders."),
    "break-even": ("09", "Digital product break-even",
        "How many copies before a product pays for itself, plus the effective hourly rate the sales actually earn."),
    "payout-fees": ("10", "Fees &amp; net payout",
        "What reaches your bank from a $12 sale across Gumroad, Stripe, PayPal and Lemon Squeezy, currency conversion included."),
}


def esc(s):
    return s


def chrome(*, slug, title, desc, body, scripts=(), extra_head="", ld=None, page_class=""):
    if not isinstance(scripts, str):
        scripts = "".join(scripts)
    nav = "".join(
        f'<a href="{href}">{label}</a>' for href, label in NAV
    )
    ld_json = ""
    if ld:
        ld_json = (
            '<script type="application/ld+json">\n'
            + json.dumps(ld, ensure_ascii=False, indent=2)
            + "\n    </script>"
        )
    canonical = f"{ORIGIN}{slug if slug != '/' else '/'}"
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="google-site-verification" content="XMh4a9mSH_ScJj0icTegVUNID3DnPBm8YnWfv6VaetM" />
    <meta name="google-adsense-account" content="ca-pub-3460345178700798" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3460345178700798" crossorigin="anonymous"></script>
    <title>{title}</title>
    <meta name="description" content="{desc}" />
    <link rel="canonical" href="{canonical}" />
    <meta name="theme-color" content="#f5f2ea" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="preload" href="/fonts/instrument-serif-400.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/src/styles.css" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Studio Yeodan Tools" />
    <meta property="og:title" content="{title}" />
    <meta property="og:description" content="{desc}" />
    <meta property="og:url" content="{canonical}" />
    <meta property="og:image" content="{ORIGIN}/og.png" />
    <meta name="twitter:card" content="summary_large_image" />
    {extra_head}
    {ld_json}
  </head>
  <body class="{page_class}">
    <a class="skip" href="#main">Skip to content</a>

    <header class="topbar">
      <div class="wrap topbar-in">
        <a class="brand" href="/"><span class="mark" aria-hidden="true"></span>Studio Yeodan <small>Tools</small></a>
        <nav class="nav" aria-label="Tools">{nav}</nav>
      </div>
    </header>

    <main id="main">
{body}
    </main>

    <footer class="site">
      <div class="wrap">
        <div class="foot-grid">
          <div>
            <div class="foot-brand">Studio Yeodan</div>
            <div>Small tools for people who make things.</div>
          </div>
          <div class="foot-links">
            <a href="/sponsorship-rate">Sponsor rate</a>
            <a href="/newsletter-rate">Newsletter rate</a>
            <a href="/campaign-roi">Campaign ROI</a>
            <a href="/payout-fees">Fees</a>
            <a href="/youtube-rpm">YouTube RPM</a>
            <a href="/freelance-rate">Freelance rate</a>
            <a href="/guides">Guides</a>
            <a href="/about">About</a>
            <a href="/privacy">Privacy</a>
          </div>
        </div>
        <p class="legal">
          © <span data-year>2026</span> Studio Yeodan. Results are estimates for planning, not financial, tax or
          legal advice. Benchmarks are published industry ranges, not measurements of your account. Not
          affiliated with, endorsed by, or sponsored by any platform named here; product names identify only what
          is being priced.
        </p>
      </div>
    </footer>

{scripts}
  </body>
</html>
"""


def tool_page(t):
    deliverable = ""
    if f"/{t['slug']}" in DELIVERABLE:
        deliverable = (
            '<div class="wrap"><section class="deliverable" id="deliverable-'
            + t["slug"]
            + '" aria-label="Quote and pitch email"></section></div>'
        )
    faq_html = "".join(
        f"<details{' open' if i == 0 else ''}><summary>{q}</summary><p>{a}</p></details>"
        for i, (q, a) in enumerate(t["faq"])
    )
    related_html = "".join(
        f'<a href="{href}"><span>{label}</span><span>→</span></a>' for href, label in t["related"]
    )
    body = f"""
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="/">Tools</a><span aria-hidden="true">/</span><span>{t['nav']}</span>
        </nav>

        <header class="tool-head">
          <h1>{t['h1']}</h1>
          <p>{t['intro']}</p>
        </header>
      </div>

      <div class="wrap">
        <div class="workspace">
          <section class="panel form" aria-labelledby="inputs-heading">
            <h2 id="inputs-heading" style="position: absolute; left: -9999px">Inputs</h2>
            <form id="{t['slug']}-form" novalidate>{t['form']}</form>
          </section>

          <section class="panel result" aria-label="Results">
            <div id="{t['slug']}-result" aria-live="polite"></div>
          </section>
        </div>
      </div>

      {deliverable}

      <div class="wrap prose-wrap">
        <div class="prose">
{t['prose']}

          <h2>Frequently asked</h2>
          <div class="faq">{faq_html}</div>

          <div class="ad-slot" data-slot="bottom" style="margin-top: 32px"></div>
        </div>

        <aside class="aside" aria-label="Related">
          <div class="aside-block related">
            <h3>Next</h3>
            {related_html}
          </div>
          {kit_cta()}
        </aside>
      </div>

      {kit_preview(compact=True)}
"""
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebApplication",
                "name": t["title"].split(" — ")[0],
                "url": f"{ORIGIN}/{t['slug']}",
                "applicationCategory": "BusinessApplication",
                "operatingSystem": "Any",
                "browserRequirements": "JavaScript",
                "description": t["desc"],
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                "publisher": {"@type": "Organization", "name": "Studio Yeodan"},
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Tools", "item": f"{ORIGIN}/"},
                    {"@type": "ListItem", "position": 2, "name": t["nav"], "item": f"{ORIGIN}/{t['slug']}"},
                ],
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                    for q, a in t["faq"]
                ],
            },
        ],
    }
    return chrome(
        slug=f"/{t['slug']}",
        title=t["title"],
        desc=t["desc"],
        body=body,
        scripts=f'    <script type="module" src="/src/pages/{t["module"]}.ts"></script>',
        ld=ld,
    )


def guide_page(g):
    faq_html = "".join(
        f"<details{' open' if i == 0 else ''}><summary>{q}</summary><p>{a}</p></details>"
        for i, (q, a) in enumerate(g.get("faq", []))
    )
    related_html = "".join(
        f'<a href="{href}"><span>{label}</span><span>→</span></a>' for href, label in g["related"]
    )
    body = f"""
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="/">Tools</a><span aria-hidden="true">/</span><a href="/guides">Guides</a><span aria-hidden="true">/</span><span>{g['nav']}</span>
        </nav>

        <header class="tool-head">
          <p class="eyebrow" style="margin-bottom: 10px">{g['kicker']}</p>
          <h1>{g['h1']}</h1>
          <p>{g['lede']}</p>
        </header>
      </div>

      <div class="wrap prose-wrap">
        <article class="prose">
{g['body']}

          <h2>Frequently asked</h2>
          <div class="faq">{faq_html}</div>

          <p class="small" style="margin-top: 28px">
            Written {g['date']} · Studio Yeodan. Figures are planning ranges, not measurements of any particular
            account. Nothing here is legal, tax or financial advice.
          </p>

          <div class="ad-slot" data-slot="bottom" style="margin-top: 24px"></div>
        </article>

        <aside class="aside" aria-label="Related">
          <div class="aside-block related">
            <h3>Put a number on it</h3>
            {related_html}
          </div>
          {kit_cta()}
          <div class="aside-block related">
            <h3>More guides</h3>
            {''.join(f'<a href="/guides/{x["slug"]}"><span>{x["nav"]}</span><span>→</span></a>' for x in GUIDES if x["slug"] != g["slug"])}
          </div>
        </aside>
      </div>
"""
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Article",
                "headline": g["h1"],
                "description": g["desc"],
                "datePublished": g["date"],
                "dateModified": g["date"],
                "author": {"@type": "Organization", "name": "Studio Yeodan"},
                "publisher": {"@type": "Organization", "name": "Studio Yeodan"},
                "mainEntityOfPage": f"{ORIGIN}/guides/{g['slug']}",
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Tools", "item": f"{ORIGIN}/"},
                    {"@type": "ListItem", "position": 2, "name": "Guides", "item": f"{ORIGIN}/guides"},
                    {"@type": "ListItem", "position": 3, "name": g["nav"], "item": f"{ORIGIN}/guides/{g['slug']}"},
                ],
            },
        ],
    }
    if g.get("faq"):
        ld["@graph"].append({
            "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in g["faq"]],
        })
    return chrome(slug=f"/guides/{g['slug']}", title=g["title"], desc=g["desc"], body=body, ld=ld)


def guides_index():
    cards = "".join(
        f"""
          <a class="tool-row" href="/guides/{g['slug']}">
            <span class="num">{i:02d}</span>
            <div>
              <h3>{g['nav']}</h3>
              <p>{g['desc']}</p>
            </div>
            <span class="go">Read →</span>
          </a>"""
        for i, g in enumerate(GUIDES, start=1)
    )
    body = f"""
      <section class="wrap hero">
        <p class="eyebrow">Guides · {len(GUIDES)} articles</p>
        <h1 class="display">The reasoning behind the numbers.</h1>
        <p class="lede">
          Each calculator on this site answers a question; these explain why the answer looks the way it does.
          Written from campaign and editorial work, with the ranges labelled as ranges and the trade-offs named
          rather than hidden.
        </p>
      </section>

      <section class="wrap" aria-labelledby="guide-index">
        <div class="section-label">
          <h2 id="guide-index">All guides</h2>
          <span>01—{len(GUIDES):02d}</span>
        </div>
        <div class="tool-list">{cards}
        </div>
      </section>

      <section class="wrap prose-wrap">
        <div class="prose">
          <h2>How these are written</h2>
          <p>
            Every guide starts from the arithmetic a buyer or a creator would actually run, then explains the
            four or five things that move the result. Where a figure is an industry planning range we say so and
            keep it wide, because the spread inside one platform is wider than the spread between platforms.
            Where an answer is “it depends”, the guide says what it depends on.
          </p>
          <p>
            No affiliate link changes a number on this site, and no guide recommends a paid tool it has not
            used. If a page ever carries a sponsored placement, it will say so at the top.
          </p>
        </div>
        <aside class="aside">
          <div class="aside-block related">
            <h3>Start with a number</h3>
            <a href="/sponsorship-rate"><span>Sponsored video rate</span><span>→</span></a>
            <a href="/youtube-rpm"><span>YouTube RPM</span><span>→</span></a>
            <a href="/freelance-rate"><span>Freelance rate</span><span>→</span></a>
          </div>
        </aside>
      </section>
"""
    ld = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": "Guides",
        "url": f"{ORIGIN}/guides",
        "description": "Guides to the economics of creator work: sponsorship pricing, YouTube earnings, engagement benchmarks and campaign measurement.",
    }
    return chrome(
        slug="/guides",
        title="Guides — the economics behind the calculators | Studio Yeodan",
        desc="How creator money actually works: sponsorship pricing, YouTube RPM, engagement benchmarks, newsletter rates, AI API costs and campaign measurement.",
        body=body,
        ld=ld,
    )


def home_page():
    rows = "".join(
        f"""
          <a class="tool-row" href="{href}">
            <span class="num">{num}</span>
            <div>
              <h3>{name}{'<span class="tag">quote + email</span>' if href in DELIVERABLE else ''}</h3>
              <p>{blurb}</p>
            </div>
            <span class="go">Open →</span>
          </a>"""
        for href, num, name, blurb in (
            [(h, n, t, d) for h, n, t, d in EXISTING]
            + [(f"/{s}", NEW_CARDS[s][0], NEW_CARDS[s][1], NEW_CARDS[s][2]) for s in [t["slug"] for t in TOOLS]]
        )
    )
    n_tools = len(EXISTING) + len(TOOLS)
    guide_rows = "".join(
        f'<a href="/guides/{g["slug"]}"><span>{g["nav"]}</span><span>→</span></a>' for g in GUIDES
    )
    body = f"""
      <section class="wrap hero">
        <div class="hero-grid">
          <div>
            <p class="eyebrow">Free tools · no account</p>
            <h1 class="display">Do the math <em>before</em> you quote.</h1>
            <p class="lede">
              {n_tools} calculators for the money side of creative work. Each one ends the same way: a one-page
              quote and the pitch email, filled with your own numbers, ready to copy or print. Free, no sign-up,
              nothing uploaded.
            </p>
            <div class="hero-actions">
              <a class="btn large" href="/sponsorship-rate">Price a sponsored video →</a>
              <a class="btn ghost large" href="#kit">What the $12 kit adds</a>
            </div>
          </div>

          <aside class="hero-demo" aria-label="Example of the quote sheet a calculator produces">
            <div class="hero-demo-top"><span>Example output</span><span>Quote sheet</span></div>
            <div class="hero-demo-body">
              <p class="hd-firm">Your name · @yourchannel</p>
              <p class="hd-row"><span>One 60-second integration</span><b>$1,010</b></p>
              <p class="hd-row"><span>+ 30 days paid usage</span><b>$310</b></p>
              <p class="hd-row total"><span>Quote total</span><b>$1,320</b></p>
              <p class="hd-row floor"><span>Floor — below this, say no</span><b>$1,050</b></p>
            </div>
            <p class="hero-demo-foot">→ plus the pitch email, written around the same numbers</p>
          </aside>
        </div>

        <div class="factstrip" role="list">
          <div role="listitem"><b>{n_tools}</b> calculators</div>
          <div role="listitem"><b>4</b> end in a quote + pitch email</div>
          <div role="listitem"><b>0</b> sign-ups, emails or uploads</div>
          <div role="listitem"><b>{TODAY}</b> prices and bands checked</div>
        </div>
      </section>

      <section class="wrap" aria-labelledby="tool-index">
        <div class="section-label">
          <h2 id="tool-index">Pick the number you need</h2>
          <span>01—{n_tools:02d}</span>
        </div>
        <div class="tool-list">{rows}
        </div>
      </section>

      {kit_preview()}

      <section class="wrap prose-wrap">
        <div class="prose">
          <h2>Why these, and why they are free</h2>
          <p>
            Every tool here answers a question that has a number at the end of it and can be answered with
            arithmetic rather than an account. That last part matters: the moment a calculator wants your email
            to show the result, it is not a calculator, it is a lead form.
          </p>
          <p>
            The quote and the email are the part most calculators leave out. A rate is not the deliverable — a
            brand does not reply to a number, it replies to a document it can send to its finance team. So the
            four rate tools end with both, written in the same order a media buyer reads them, and printable as
            one clean page.
          </p>

          <h3>How the site pays for itself</h3>
          <p>
            Advertising, the paid kit above, and, where marked, affiliate links. There is no subscription and no
            email list. Your inputs and the documents built from them stay in your browser and are remembered on
            your own device; nothing is uploaded and nothing is emailed on your behalf.
          </p>

          <h3>What is deliberately missing</h3>
          <p>
            Logins, dashboards, “AI-powered” suggestions and a chat bubble. If you want a model to explain a
            result, copy the document into whichever assistant you already pay for. These pages do one small
            thing and get out of the way.
          </p>
        </div>

        <aside class="aside" aria-label="About this site">
          <div class="aside-block">
            <h3>Built by</h3>
            <p style="font-size: 13.5px; color: var(--ink-2); margin: 0">
              Studio Yeodan, an independent studio. The defaults come from campaign and editorial work, not from
              a dataset scraped off the internet. No client data is anywhere near them.
            </p>
          </div>
          {kit_cta()}
          <div class="aside-block related">
            <h3>Guides</h3>
            {guide_rows}
          </div>
        </aside>
      </section>
"""
    return chrome(
        slug="/",
        title=f"Studio Yeodan Tools — {n_tools} free calculators for creators, marketers and freelancers",
        desc=f"{n_tools} free calculators for the money side of creative work — sponsorship and newsletter rates, campaign ROI, AI API cost, YouTube RPM, freelance rates — each ending in a copy-ready quote and pitch email. No sign-up.",
        body=body,
        scripts='    <script type="module" src="/src/pages/home.ts"></script>',
        ld=None,
    )


def sitemap():
    urls = [("/", "1.0", "weekly")]
    for href, _n, _t, _d in EXISTING:
        urls.append((href, "0.9", "monthly"))
    for t in TOOLS:
        urls.append((f"/{t['slug']}", "0.9", "monthly"))
    urls.append(("/guides", "0.8", "monthly"))
    for g in GUIDES:
        urls.append((f"/guides/{g['slug']}", "0.7", "monthly"))
    urls.append(("/free-templates", "0.8", "monthly"))
    urls += [("/about", "0.4", "yearly"), ("/privacy", "0.3", "yearly"), ("/terms", "0.3", "yearly"), ("/contact", "0.3", "yearly")]
    items = "\n".join(
        f"""  <url>
    <loc>{ORIGIN}{p}</loc>
    <lastmod>{TODAY}</lastmod>
    <changefreq>{ch}</changefreq>
    <priority>{pr}</priority>
  </url>"""
        for p, pr, ch in urls
    )
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{items}\n</urlset>\n'


def vite_config():
    entries = [
        ("index", "index.html"),
    ]
    for href, _n, _t, _d in EXISTING:
        entries.append((href.strip("/").replace("-", ""), href.strip("/") + ".html"))
    for t in TOOLS:
        entries.append((t["slug"].replace("-", ""), t["slug"] + ".html"))
    for g in GUIDES:
        entries.append((g["slug"].replace("-", ""), f"guides/{g['slug']}.html"))
    entries += [("guides", "guides.html"), ("freetemplates", "free-templates.html"), ("about", "about.html"), ("privacy", "privacy.html"),
                ("terms", "terms.html"), ("contact", "contact.html"), ("notFound", "404.html")]
    lines = "\n".join(
        f"        {key}: resolve(__dirname, '{file}')," for key, file in entries
    )
    return f"""import {{ defineConfig }} from 'vite';
import {{ resolve }} from 'node:path';

/** Multi-page static build: one HTML entry per tool so each is indexed on its own URL. */
export default defineConfig({{
  build: {{
    target: 'es2020',

    rollupOptions: {{
      input: {{
{lines}
      }},
    }},
  }},
}});
"""


OLD_NAV_RE = re.compile(r'<nav class="nav" aria-label="Tools">.*?</nav>', re.S)


def sync_blocks(text, slug):
    """Fill the marker blocks the hand-written pages share with generated ones."""
    if f"/{slug}" in DELIVERABLE:
        mount = (
            '\n      <!-- deliverable:start -->\n'
            f'      <div class="wrap"><section class="deliverable" id="deliverable-{slug}" '
            'aria-label="Quote and pitch email"></section></div>\n'
            "      <!-- deliverable:end -->\n"
        )
    else:
        mount = "\n      <!-- deliverable:start -->\n      <!-- deliverable:end -->\n"
    kit = "\n      <!-- kit:start -->\n" + kit_preview(compact=True) + "\n      <!-- kit:end -->\n"
    text = re.sub(r"\n      <!-- deliverable:start -->.*?<!-- deliverable:end -->\n", mount, text, flags=re.S)
    text = re.sub(r"\n      <!-- kit:start -->.*?<!-- kit:end -->\n", kit, text, flags=re.S)
    return text


def sync_chrome():
    """Rewrite the nav and footer link row on the hand-written pages to match NAV."""
    nav = '<nav class="nav" aria-label="Tools">' + "".join(f'<a href="{h}">{l}</a>' for h, l in NAV) + "</nav>"
    foot = (
        '          <div class="foot-links">\n'
        + "".join(f'            <a href="{h}">{l}</a>\n' for h, l in NAV if h != "/")
        + '          </div>'
    )
    targets = [ROOT / f"{h.strip('/')}.html" for h, _n, _t, _d in EXISTING] + [
        ROOT / "about.html", ROOT / "privacy.html"]
    for path in targets:
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8")
        new = OLD_NAV_RE.sub(nav, text, count=1)
        new = re.sub(r'[ \t]*<div class="foot-links">.*?</div>', foot, new, count=1, flags=re.S)
        new = sync_blocks(new, path.stem)
        if new != text:
            path.write_text(new, encoding="utf-8")
            print("synced chrome:", path.name)


def free_templates_page():
    body = f"""
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="/">Tools</a><span aria-hidden="true">/</span><span>Free templates</span>
        </nav>

        <header class="tool-head">
          <p class="eyebrow" style="margin-bottom:10px">Free download · no email</p>
          <h1>The media kit and rate card, free</h1>
          <p>
            Two designed templates you can fill in and print to PDF in ten minutes. No sign-up, no email wall,
            no watermark — the same files that ship inside the paid kit.
          </p>
        </header>
      </div>

      <div class="wrap" style="margin-top:26px">
        <a class="btn" href="/downloads/free-media-kit-templates.zip" download>Download both templates (.zip, 7 KB) →</a>
        <p class="small" style="margin-top:10px">Three files: media kit, rate card, five starter prompts.</p>
      </div>

      <div class="wrap prose-wrap">
        <article class="prose">
          <h2>Why a media kit, and why now</h2>
          <p>
            A brand does not ask for your follower count; it asks what a placement costs. If the answer is
            "contact me for rates", most buyers move on — a price on the page filters for the people who have a
            budget and a deadline. The media kit is the page that lets them decide without a meeting.
          </p>

          <h2>The ten-minute method</h2>
          <ol>
            <li>Open the template in Chrome, Safari, Edge or Firefox — double-clicking the file is enough.</li>
            <li>Replace the highlighted fields with real analytics: median views over your last 20 posts (not
              your best video), engagement rate, the share of your audience in the US, UK, Canada and Australia,
              and your subscriber or list size.</li>
            <li>Delete any proof row you cannot fill honestly. One real result beats four logos.</li>
            <li>Print → Save as PDF, and name it <span class="mono">YourName-Media-Kit-2027.pdf</span>.</li>
            <li>Attach it to the next pitch, with the price visible.</li>
          </ol>

          <h2>What the templates contain</h2>
          <table>
            <thead><tr><th>File</th><th>What is in it</th></tr></thead>
            <tbody>
              <tr><td><strong>Media kit</strong></td><td>Six blocks in the order a buyer reads them: who this reaches, four numbers, proof, formats, three packages with prices, and how to start.</td></tr>
              <tr><td><strong>Rate card</strong></td><td>Formats, prices, add-ons (paid usage, whitelisting, exclusivity, rush, raw footage) and terms, on one page.</td></tr>
              <tr><td><strong>Starter prompts</strong></td><td>Five prompts from the 42-prompt pack: research a prospect, write the kit copy, write the first email, answer "that's too expensive", raise your rate.</td></tr>
            </tbody>
          </table>

          <h2>What is not in the free download</h2>
          <p>
            The templates are the easy half. The hard half is the arithmetic behind the prices and the emails
            that get a reply — that is the paid kit: a rate workbook with live formulas (median views and
            audience country in, floor/target/stretch rates out, plus a deal tracker and payment log), the
            17-page pitch playbook with the five-email sequence and eight objection replies, and the full
            42-prompt pack.
          </p>
          {kit_cta(show_free=False)}

          <p class="small" style="margin-top:26px">
            The templates are free to use in your own business. Please do not resell or redistribute them.
          </p>
        </article>

        <aside class="aside" aria-label="Related">
          <div class="aside-block related">
            <h3>Put a number on it</h3>
            <a href="/sponsorship-rate"><span>Sponsored video rate</span><span>→</span></a>
            <a href="/newsletter-rate"><span>Newsletter slot rate</span><span>→</span></a>
            <a href="/guides/brand-deal-contract-terms"><span>Contract clauses</span><span>→</span></a>
          </div>
        </aside>
      </div>
"""
    ld = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Free media kit and rate card templates",
        "url": f"{ORIGIN}/free-templates",
        "description": "Download a designed media kit template and rate card, fill them in and print to PDF. Free, no email required.",
    }
    return chrome(
        slug="/free-templates",
        title="Free Media Kit & Rate Card Templates (edit and print to PDF) | Studio Yeodan",
        desc="Download a designed one-page media kit and rate card template. Fill in the highlighted fields, print to PDF, attach to your next pitch. Free, no email required.",
        body=body,
        ld=ld,
    )


def main():
    # tool pages
    for t in TOOLS:
        (ROOT / f"{t['slug']}.html").write_text(tool_page(t), encoding="utf-8")
        print("wrote", t["slug"] + ".html")
    # guides
    gdir = ROOT / "guides"
    gdir.mkdir(exist_ok=True)
    for g in GUIDES:
        (gdir / f"{g['slug']}.html").write_text(guide_page(g), encoding="utf-8")
        print("wrote guides/" + g["slug"] + ".html")
    (ROOT / "guides.html").write_text(guides_index(), encoding="utf-8")
    print("wrote guides.html")
    (ROOT / "free-templates.html").write_text(free_templates_page(), encoding="utf-8")
    print("wrote free-templates.html")
    # home, sitemap, vite config
    (ROOT / "index.html").write_text(home_page(), encoding="utf-8")
    print("wrote index.html")
    (ROOT / "public" / "sitemap.xml").write_text(sitemap(), encoding="utf-8")
    print("wrote public/sitemap.xml")
    (ROOT / "vite.config.ts").write_text(vite_config(), encoding="utf-8")
    print("wrote vite.config.ts")
    sync_chrome()


if __name__ == "__main__":
    main()
