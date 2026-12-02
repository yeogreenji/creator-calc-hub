# -*- coding: utf-8 -*-
"""Guide articles for creator-calc-hub. Prose only; the chrome is in gen.py."""

GUIDES = [
    dict(
        slug="how-much-do-youtubers-make",
        nav="YouTube earnings",
        title="How much do YouTubers actually make? The RPM maths, not the rumours",
        desc="What 1,000 views pays by niche, why the number in screenshots is usually CPM, and why one sponsorship beats a month of ads for most channels.",
        h1="How much do YouTubers actually make?",
        kicker="Creator money · 7 min read",
        date="2026-12-02",
        lede="Every viral screenshot of a creator's earnings is missing the same three things: the difference between CPM and RPM, the share of views that carried no ad, and the fact that most of the money usually came from somewhere other than ads.",
        body="""
          <h2>CPM is what an advertiser pays. RPM is what you keep.</h2>
          <p>
            A CPM is the price of a thousand <em>ad impressions</em>, paid by an advertiser, before the platform
            takes its share. An RPM is revenue per thousand <em>total views</em>, after that share and counting
            every view — including the ones that never saw an ad. The second number is always smaller, often by
            half, and it is the only one that belongs in a plan.
          </p>
          <div class="formula">monthly ad revenue = views ÷ 1,000 × RPM</div>
          <p>
            So a channel with 500,000 monthly views at a $6 RPM earns about $3,000 a month before tax. A
            channel with the same views in personal finance might see $12–14, and a gaming channel might see
            $2. The topic is not a detail; it is most of the answer.
          </p>

          <h3>The bands, roughly</h3>
          <p>
            For English-speaking audiences, these planning bands are estimates, not measurements: $8–15 in
            personal finance, $6–10 in business and software, $3–7 in tech and education, and $1.50–4 in
            lifestyle, gaming and entertainment. Geography matters as much as topic — the same video earns
            several times more from a US audience than from many others — and the fourth quarter lifts
            everything as advertisers spend what is left of their budgets.
          </p>
          <p>
            Two structural details explain most of the variance you see between channels of the same size.
            First, videos over eight minutes can carry mid-roll ads, which typically lifts revenue per view well
            above a pre-roll-only video; that is why explainer channels settle at nine to twelve minutes.
            Second, Shorts earn a few cents per thousand views rather than a few dollars, because the feed shows
            dozens of videos a minute. A million Shorts views paying $30 is normal, not a failure.
          </p>

          <h2>Why the screenshots are misleading</h2>
          <ul>
            <li><strong>They show a good month.</strong> Seasonality is real: October to December can be double January.</li>
            <li><strong>They mix in sponsorships.</strong> A “YouTube earnings” post often includes brand deals, affiliate income and memberships.</li>
            <li><strong>They use CPM.</strong> A $20 CPM screenshot is not $20 per thousand views in your pocket.</li>
            <li><strong>They are top-percentile.</strong> The channels that post earnings are the ones with something to show.</li>
          </ul>

          <h3>The other income lines, in order of size for most channels</h3>
          <ol>
            <li><strong>Sponsorships.</strong> For most channels above a few tens of thousands of subscribers, one brand deal is worth more than a month of ads. The pricing logic is a different calculation — reach, format and rights, not RPM.</li>
            <li><strong>Affiliate links.</strong> Small per click, but compounding: a video that keeps recommending a product keeps earning.</li>
            <li><strong>Products.</strong> Templates, courses, presets. The margin is high and the audience already trusts you, but only if the product is real.</li>
            <li><strong>Memberships and donations.</strong> Reliable, small, and worth having because they do not depend on the algorithm.</li>
          </ol>

          <h2>The number to actually watch</h2>
          <p>
            Revenue per thousand views across <em>all</em> income, not just ads. If a channel makes $9,000 a
            month on 600,000 views, that is $15 per thousand — a far more useful figure than the RPM, because it
            tells you what an extra 100,000 views is worth to the business you are actually running.
          </p>

          <h2>Where these numbers come from</h2>
          <p>
            The ad-revenue RPM bands above are our own planning estimates. The sponsorship CPM figures on
            this site are placed against the published ranges below, which were opened on 3 December 2026.
          </p>
          <ol>
            <li><a href="https://sponsorradar.com/state-of-youtube-sponsorships" rel="nofollow noopener" target="_blank">SponsorRadar, “The State of YouTube Sponsorships 2026”</a>
              (6 Aug 2026) — niche sponsorship CPM ranges: Finance &amp; Business $40–$80,
              Technology $30–$60, Education $20–$40, Travel $20–$40, Lifestyle $15–$30, Gaming $10–$25
              per 1,000 views.</li>
            <li><a href="https://getcreatorcomps.com/tools/sponsorship-rates/youtube" rel="nofollow noopener" target="_blank">ThoughtLeaders data via GetCreatorComps, “YouTube sponsorship rates (2026)”</a>
              — 9,002 booked integrations; median $36 per 1,000 views under 100K subscribers, $17 over 5M.</li>
            <li><a href="https://pitchkinetic.com/blog/youtuber-sponsorship-rates" rel="nofollow noopener" target="_blank">Pitchkinetic, “YouTuber Sponsorship Rates 2026”</a>
              (21 Nov 2026) — integrations commonly quoted at $15–$40 CPM; dedicated videos at two to three
              times an integration.</li>
            <li><a href="https://www.podderapp.com/post/podcast-advertising-cpm" rel="nofollow noopener" target="_blank">Podder, “Podcast advertising CPM: the 2026 benchmarks”</a>
              (10 Aug 2026) — Libsyn Ads host reads $24–$26 CPM; Acast host reads $25–$40.</li>
            <li><a href="https://gaugius.com/newsletter-sponsorship-industry-statistics/" rel="nofollow noopener" target="_blank">Gaugius, “Newsletter Sponsorship Industry Statistics”</a>
              (updated 2 Dec 2026) — median listed newsletter sponsorship CPM $22.58.</li>
          </ol>
          <p>
            The CPM presets, niche factors, country factor, usage multipliers and margins in the calculators
            are estimates made by this tool, not figures from those sources; the rate page lists them one by one.
          </p>
        """,
        faq=[
            ("How much does YouTube pay per 1,000 views?", "Between roughly $1 and $15 depending on topic and audience country, with most English-language channels landing between $2 and $8. The number that applies to you is in YouTube Studio under Revenue."),
            ("Do YouTubers get paid for Shorts?", "Yes, but at a fraction of long-form rates — often a few cents per thousand views, because the Shorts feed shows dozens of videos a minute."),
            ("Is 100,000 subscribers enough to earn a living?", "It depends on the niche and on whether you sell sponsorships. A finance channel at 100k can earn more from ads than a gaming channel at 500k, and either can double it with two brand deals a month."),
            ("What is a realistic first-year income?", "For most channels, ad revenue in the first year is small — often under $1,000 total — because the monetisation threshold and the audience size arrive late. Plan the first year around building the audience, not the income."),
        ],
        related=[("/youtube-rpm", "YouTube RPM calculator"), ("/sponsorship-rate", "Sponsorship rate"), ("/guides/good-engagement-rate", "Good engagement rate")],
    ),
    dict(
        slug="brand-deal-contract-terms",
        nav="Brand deal terms",
        title="Six clauses in a brand deal that quietly cost creators money",
        desc="Usage rights, whitelisting, exclusivity, revisions, payment terms and kill fees — what each one costs, and the sentence to send back.",
        h1="The six clauses that cost you money",
        kicker="Contracts · 8 min read",
        date="2026-12-02",
        lede="The fee is agreed in an email and lost in a clause. These six terms decide whether the number you negotiated is the number you end up with.",
        body="""
          <h2>1 · Usage rights</h2>
          <p>
            “Perpetual, worldwide, all media” means the brand can run your face in paid advertising, on
            billboards, in a trade show booth, forever, for the fee you agreed for one video. It is usually the
            most valuable thing in the deal and it is usually given away because nobody prices it.
          </p>
          <p>
            <strong>Counter:</strong> a fixed term — 30 or 90 days, named channels, paid media only, with a
            stated renewal fee. Thirty days of paid usage typically adds 25–40%; ninety days adds 50–80%.
          </p>

          <h2>2 · Whitelisting</h2>
          <p>
            Whitelisting runs ads from <em>your</em> handle, so the creative appears to come from you. It
            converts well, which is exactly why it should be priced, bounded by a spend cap, and limited to
            variants you approve. It also creates a conflict the contract must handle: your name on a
            competitor's creative while you are negotiating with them.
          </p>

          <h2>3 · Exclusivity</h2>
          <p>
            An open definition of “competing brand” can take your whole category off the calendar for a
            quarter. <strong>Counter:</strong> a named list of competitors, 30 days, windows around the post,
            and a line item with its own price — typically 30–40% of the fee.
          </p>

          <h2>4 · Revisions</h2>
          <p>
            “Subject to client approval” plus no cap equals unlimited re-edits and, sometimes, a video that
            never goes live. <strong>Counter:</strong> two rounds of <em>factual</em> corrections within 48
            hours each, with extra rounds at a day rate. Editorial control stays with you; that is the reason
            your audience believes the placement in the first place.
          </p>

          <h2>5 · Payment terms</h2>
          <p>
            Net 60 from publication is three months of float, and small brands pay late as a matter of habit.
            <strong>Counter:</strong> 50% on signature, 50% net 15 after publication, a late fee of 1.5% a
            month, and payment before the link goes live on a first deal with an unknown brand.
          </p>

          <h2>6 · Kill fee</h2>
          <p>
            A campaign cancelled after you have scripted and filmed is unpaid work unless the contract says
            otherwise. <strong>Counter:</strong> 50% once the script is approved, 100% once filming has
            happened, and a named cancellation window in days rather than “at client's discretion”.
          </p>

          <h3>Disclosure is not negotiable</h3>
          <p>
            Paid placements have to be disclosed. In the US the FTC expects a clear, hard-to-miss disclosure —
            “Ad”, “Sponsored”, or a spoken line — not a hashtag after the caption; the UK's ASA and EU rules
            are similar in spirit, and many countries require the platform's own paid-partnership label as
            well. A brand that asks you to remove it is asking you to take a regulator's fine in your name.
            Decline in writing, and point at their own compliance team.
          </p>

          <h3>The three sentences that should make you stop</h3>
          <p>
            “Perpetual, worldwide, all media.” · “Subject to final client approval of all creative.” · “Payment
            within 90 days of campaign completion.” Any one is negotiable. All three together is a deal that
            will cost you more than it pays.
          </p>
        """,
        faq=[
            ("Can I sign a brand's standard contract?", "You can, but read the six terms above first. Most brand templates are written for agencies and are negotiable on all six."),
            ("What is a fair fee for perpetual rights?", "About three times the organic fee, if you agree at all. A fixed term is usually the better trade for both sides."),
            ("Do I need a lawyer?", "For a deal above a few thousand dollars, or any contract longer than two pages, a professional read is worth the cost. The clause list here is a conversation guide, not legal advice."),
            ("How do I handle a brand that wants final cut approval?", "Offer script and fact-check approval instead, with editorial control staying with you. If they insist, price the loss of control or walk — a placement you do not believe spends your audience."),
        ],
        related=[("/sponsorship-rate", "Price the deal"), ("/campaign-roi", "Did it work"), ("/guides/newsletter-sponsorship-pricing", "Newsletter pricing")],
    ),
    dict(
        slug="good-engagement-rate",
        nav="Engagement rate",
        title="What is a good engagement rate in 2027? Benchmarks by platform and tier",
        desc="Engagement rate ranges for Instagram, TikTok and YouTube by follower tier, why reach rate matters more, and the number brands actually check.",
        h1="What counts as a good engagement rate",
        kicker="Benchmarks · 6 min read",
        date="2026-12-02",
        lede="Engagement rate is the most quoted and least comparable metric in creator marketing. The number that matters depends on the platform, the format and what you are using it for.",
        body="""
          <h2>Three definitions, three different numbers</h2>
          <p>
            <strong>Engagement rate by follower count</strong> divides interactions by followers. It is the
            number in every media kit, and it punishes accounts whose reach exceeds their followers — which is
            most good accounts.
          </p>
          <p>
            <strong>Engagement rate by reach</strong> divides interactions by accounts reached. It is the honest
            measure of whether the content worked, and it is the one a performance marketer will compute if you
            do not.
          </p>
          <p>
            <strong>Engagement rate by impressions</strong> divides interactions by views. On short-form video
            this is the closest thing to a quality signal, because the feed can show a video to anyone.
          </p>
          <div class="formula">
            by followers = (likes + comments + saves + shares) ÷ followers × 100<br />
            by reach = the same interactions ÷ accounts reached × 100
          </div>

          <h2>Rough bands by platform</h2>
          <p>
            Treat these as planning ranges, not facts about your account. They are compiled from published
            benchmark reports and agency rate cards, and they are wide because the spread inside one platform
            is wider than the spread between platforms.
          </p>
          <table>
            <thead><tr><th>Platform</th><th class="n">Nano &lt;10k</th><th class="n">Micro 10–100k</th><th class="n">Mid 100k–1M</th></tr></thead>
            <tbody>
              <tr><td>Instagram</td><td class="n">3–6%</td><td class="n">1.5–3.5%</td><td class="n">1–2%</td></tr>
              <tr><td>TikTok</td><td class="n">8–15%</td><td class="n">4–9%</td><td class="n">2–5%</td></tr>
              <tr><td>YouTube (long-form)</td><td class="n">5–12%</td><td class="n">3–7%</td><td class="n">1.5–4%</td></tr>
              <tr><td>YouTube Shorts</td><td class="n">6–12%</td><td class="n">3–8%</td><td class="n">2–5%</td></tr>
              <tr><td>Newsletter</td><td class="n">—</td><td class="n">3–8% click</td><td class="n">2–5% click</td></tr>
            </tbody>
          </table>

          <h3>Why small accounts look better</h3>
          <p>
            A 500-follower account with 25 likes has a 5% engagement rate and no reach worth buying. A 500,000
            follower account at 1.4% has 7,000 interactions and an audience. Engagement rate falls as accounts
            grow, which is why a brand comparing a nano and a mid-tier creator on rate alone is comparing
            nothing.
          </p>

          <h2>The number brands check after the first campaign</h2>
          <p>
            Click-through rate. It is the closest proxy for whether an audience acts, and it is the number that
            turns a second campaign into a bigger package. Put it in the media kit next to the engagement rate;
            a creator who reports clicks gets treated as a partner rather than a placement.
          </p>

          <h3>How to raise it honestly</h3>
          <ul>
            <li>Ask a question in the first two lines of the caption or the first ten seconds of the video.</li>
            <li>Reply to the first twenty comments; early replies pull the comment section up in the feed.</li>
            <li>Post the format that earns saves — lists, comparisons, checklists — not the one that earns likes.</li>
            <li>Cut the first three seconds until the hook is the first thing said.</li>
          </ul>
          <p class="small">
            Do not buy engagement. It shows in the ratio between interactions and clicks, it is the fastest way
            to lose a brand relationship, and platforms now remove it anyway.
          </p>
        """,
        faq=[
            ("What is a good engagement rate on Instagram?", "Roughly 1.5–3.5% for micro accounts and 1–2% above 100k followers, measured by followers. By reach, 5–8% is healthy on a Reel."),
            ("Is 1% engagement bad?", "Not on a large account. A 500k account at 1.4% produces more interactions than a 20k account at 6%. Compare within a tier, not across one."),
            ("Does engagement rate affect sponsorship price?", "It affects whether you get the second deal more than the first price. Reach sets the rate; engagement and clicks are what keep it."),
            ("Should I report engagement by followers or by reach?", "Both, labelled. By-followers is the industry's shared language; by-reach is the honest number. Sending both signals that you understand the difference."),
        ],
        related=[("/engagement-rate", "Engagement calculator"), ("/sponsorship-rate", "Sponsorship rate"), ("/guides/how-much-do-youtubers-make", "YouTube earnings")],
    ),
    dict(
        slug="newsletter-sponsorship-pricing",
        nav="Newsletter pricing",
        title="How to price a newsletter sponsorship (and what to do when a brand asks for CPM)",
        desc="Open rate, list size, placement and audience value — the four inputs, the CPM bands, and the reply to send when a buyer quotes a rate you cannot match.",
        h1="How to price a newsletter sponsorship",
        kicker="Newsletter money · 7 min read",
        date="2026-12-02",
        lede="Newsletter sponsorship is the most underpriced channel in creator media, because most writers price by subscriber count while sponsors buy opens, clicks and intent.",
        body="""
          <h2>Start from opens, not subscribers</h2>
          <p>
            A sponsor is buying a moment inside an inbox. The reach of a slot is <em>list size × open rate</em>.
            A 9,400-person list at 48% open reaches about 4,500 people — a real audience, and a number you can
            put in front of a buyer without exaggerating.
          </p>
          <div class="formula">
            slot reach = list × open rate<br />
            rate = (reach ÷ 1,000) × CPM × placement factor
          </div>

          <h3>The bands</h3>
          <p>
            Per thousand <em>opens</em>, a primary slot in a business or creator-focused newsletter typically
            sells for $30–70; general-interest lists sit lower, at $15–30; and a consumer lifestyle list with
            weak click behaviour can be below $15. Placement matters as much as audience: a secondary section
            is worth roughly 45% of the primary, a classified text line 20–30%.
          </p>

          <h2>What makes a buyer say yes twice</h2>
          <p>
            Clicks. Report click-through rate and total clicks per issue for every campaign, at seven days.
            A 4% click rate on 4,500 opens is 180 visits — a sentence a media buyer can take to their manager.
            Most newsletters never report it, which is why most newsletters do not raise their rates.
          </p>

          <h3>Three ways to raise the rate without losing the sponsor</h3>
          <ol>
            <li><strong>Bundle.</strong> A four-issue package at a small discount, paid upfront, is easier to
                sell than a single slot at a higher price — and it fixes your revenue for a month.</li>
            <li><strong>Add a section.</strong> A named section (“Tools we use”) is a product, not a favour;
                price it as a placement, not an add-on.</li>
            <li><strong>Raise on renewal.</strong> The second campaign is where a 25–30% increase is normal and
                almost never refused, because the buyer already has a result to defend internally.</li>
          </ol>

          <h2>When a brand quotes a CPM you cannot match</h2>
          <p>
            They are comparing you to a programmatic buy. The reply is not a discount; it is a distinction:
            “Programmatic reaches an impression. This reaches an inbox someone chose to open, from a sender
            they trust, with a click rate of X%. If the budget is fixed at $Y, I can do a secondary slot in two
            issues instead of a primary in one.” You have kept the rate, changed the scope, and given them a
            decision they can make.
          </p>

          <h3>The paperwork nobody mentions</h3>
          <p>
            A newsletter sponsorship needs a send date, a copy deadline, a link (with UTM tags), a click report,
            and terms — usually 50% up front for a first campaign. Put all five in one email before the first
            send; it is the difference between a professional relationship and a favour.
          </p>
        """,
        faq=[
            ("What CPM should I charge?", "$30–70 per 1,000 opens for a business or creator audience, $15–30 for general interest. Use the calculator with your own open rate."),
            ("Do I need a minimum list size?", "No, but below about 2,000 opens a month the money is small and the effort of selling is not worth it. Bundle issues or sell a package instead of a single slot."),
            ("How many sponsors per issue?", "One primary, at most two placements total. Three links in a short issue reads as a coupon sheet and costs you the next sponsor."),
            ("Apple Mail privacy inflates opens — what then?", "Quote clicks alongside opens, and tell the buyer which figure is which. Honesty about the inflation is a selling point, not a weakness."),
        ],
        related=[("/newsletter-rate", "Newsletter rate calculator"), ("/sponsorship-rate", "Video rate"), ("/guides/brand-deal-contract-terms", "Contract terms")],
    ),
    dict(
        slug="ai-api-cost-guide",
        nav="AI API costs",
        title="How to estimate an AI API bill before you build",
        desc="Token maths, the four multipliers that decide the bill, and why the price per million tokens is the least important number on the page.",
        h1="How to estimate an AI bill before you build",
        kicker="Costs · 6 min read",
        date="2026-12-02",
        lede="Almost every AI project that runs out of budget did so because someone multiplied a price per million tokens by a guess about usage. Four multipliers decide the real bill.",
        body="""
          <h2>The arithmetic</h2>
          <p>
            Cost = input tokens × input price + output tokens × output price, per request, times requests.
            Output tokens cost several times more than input tokens on every major provider, which is why a
            feature that generates long answers is not the same cost as one that classifies short ones.
          </p>
          <div class="formula">
            monthly = requests × (in × p_in + out × p_out) ÷ 1,000,000
          </div>

          <h3>Four multipliers people leave out</h3>
          <ol>
            <li><strong>Prompt overhead.</strong> A system prompt, examples and retrieved context add up. A
                200-token question sent with 3,000 tokens of instructions costs fifteen times what the question
                alone would.</li>
            <li><strong>Retries and agents.</strong> One user action can become five model calls: a router, a
                retrieval step, a draft, a critic, a formatter. Multiply by the number of calls, not the number
                of users.</li>
            <li><strong>Context windows that grow.</strong> Chat features resend the whole conversation each
                turn. The tenth message costs ten times the first.</li>
            <li><strong>Cached input.</strong> Most providers discount repeated prompt prefixes heavily (often
                50–90%). Using it is a bigger saving than switching models in many cases.</li>
          </ol>

          <h2>Why the headline price is the least useful number</h2>
          <p>
            A model at half the price per token that needs two attempts to get it right costs the same as the
            expensive one. A cheaper model that needs a longer prompt costs the same. The number to compare is
            cost per <em>successful task</em>, which is price × attempts × tokens per attempt — and the middle
            term is where the quality difference shows up.
          </p>

          <h3>A worked check</h3>
          <p>
            Suppose a feature runs 20,000 times a month, sends 1,500 input tokens and receives 300 output
            tokens. At $3 per million input and $15 per million output that is $90 of input and $90 of output —
            $180 a month, before retries. Add a 1.3 retry factor and a 3,000-token system prompt and the bill
            roughly triples. That is the entire reason to model it before you ship.
          </p>

          <h2>What to do about it</h2>
          <ul>
            <li>Cache the system prompt and the static examples; it is usually the single largest saving.</li>
            <li>Route: a small model for classification, a larger one only for generation.</li>
            <li>Cap output length. Every token you do not generate is a token you do not pay for.</li>
            <li>Set a per-user or per-day spend limit before launch, not after the first surprise invoice.</li>
          </ul>
        """,
        faq=[
            ("Are token prices likely to fall?", "They have fallen consistently for two years, and you should not build a business that only works if they fall further. Model for today's price and treat the drop as margin."),
            ("What is the difference between input and output tokens?", "Input is what you send; output is what the model writes. Output is usually 3–5× the price because generating is more expensive than reading."),
            ("Do cached tokens really save money?", "Yes, where the provider supports prompt caching — often 50–90% off the cached portion. It only helps if the same prefix is reused, which is exactly what a system prompt is."),
            ("How accurate is an estimate like this?", "Within a few tens of percent if your request volume is known, and wildly wrong if it is a guess. Estimate, then measure the first week."),
        ],
        related=[("/ai-api-cost", "AI cost estimator"), ("/break-even", "Break-even"), ("/campaign-roi", "Campaign ROI")],
    ),
    dict(
        slug="utm-parameters-guide",
        nav="UTM guide",
        title="UTM parameters that don't lie: a naming system for creator campaigns",
        desc="The five parameters, the order that survives analytics tools, the naming rules that stop one campaign appearing as four, and the mistakes that split your reports.",
        h1="UTM parameters that don't lie",
        kicker="Analytics · 6 min read",
        date="2026-12-02",
        lede="A UTM link is the only reason you will ever know which post paid. Most creator campaigns are measured with links that break the report in a way nobody notices for a month.",
        body="""
          <h2>The five parameters</h2>
          <table>
            <thead><tr><th>Parameter</th><th>What it answers</th><th>Example</th></tr></thead>
            <tbody>
              <tr><td><strong>utm_source</strong></td><td>Where the traffic came from</td><td class="mono">youtube</td></tr>
              <tr><td><strong>utm_medium</strong></td><td>What kind of thing it was</td><td class="mono">video</td></tr>
              <tr><td><strong>utm_campaign</strong></td><td>Which campaign</td><td class="mono">spring-launch</td></tr>
              <tr><td><strong>utm_content</strong></td><td>Which creative or placement</td><td class="mono">integration-60s</td></tr>
              <tr><td><strong>utm_term</strong></td><td>Paid keyword (rarely used outside search)</td><td class="mono">running-shoes</td></tr>
            </tbody>
          </table>

          <h3>The naming rules that matter</h3>
          <ul>
            <li><strong>Lower case only.</strong> <span class="mono">YouTube</span> and <span class="mono">youtube</span> are two different sources in every analytics tool.</li>
            <li><strong>Hyphens, not spaces or underscores.</strong> Spaces become %20 and underscores are read as different characters.</li>
            <li><strong>No dates or versions in the source.</strong> Put the month in the campaign, not the source, or your channel report splits into twelve rows.</li>
            <li><strong>One spelling of each concept.</strong> Pick <span class="mono">ig</span> or <span class="mono">instagram</span> and never use the other.</li>
            <li><strong>Give the brand the exact string.</strong> If they build the link, they will capitalise something.</li>
          </ul>

          <h2>What breaks a report</h2>
          <p>
            Three things, in order of frequency. First, a link that already has a query string: adding
            <span class="mono">?utm_source=</span> to a URL that ends in <span class="mono">?ref=abc</span>
            produces a broken or duplicated parameter, so the traffic lands as direct. Second, redirects that
            strip parameters — a shortener or a link-in-bio tool that does not forward the query string. Third,
            the same campaign tagged two ways by two people.
          </p>

          <h3>A system that survives a year</h3>
          <p>
            Write the taxonomy down before the first campaign: the allowed sources, the mediums, the campaign
            pattern (<span class="mono">[year]-[month]-[product]</span>), and who is allowed to create links.
            Keep the list in one document, and build links only from it. This is the unglamorous half of
            attribution, and it is the half that makes the other half true.
          </p>

          <h3>When not to use UTMs</h3>
          <p>
            On some platforms an external link in the bio is followed by a redirect that strips the query
            string; on others, adding parameters breaks the platform's own click counting. Test one link before
            a campaign begins, and if the platform strips parameters, use its own click report and a discount
            code instead — two imperfect measures beat one broken one.
          </p>
        """,
        faq=[
            ("Are UTMs case sensitive?", "Analytics tools treat them as case sensitive strings, so yes in practice. Always lower case."),
            ("Should I use utm_term?", "Only for paid search keywords. For creator campaigns, utm_content carries the placement."),
            ("Do UTMs affect SEO?", "No. They can create duplicate URLs in some crawlers' eyes, so keep tagged links out of your sitemap and canonical tags."),
            ("What if the platform strips my parameters?", "Use the platform's own click report plus a discount code, and treat the two together as the measurement."),
        ],
        related=[("/utm-builder", "UTM builder"), ("/campaign-roi", "Campaign ROI"), ("/guides/newsletter-sponsorship-pricing", "Newsletter pricing")],
    ),
]
