import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';
import { rateRound, sponsorshipRate } from './src/lib/rate';

/**
 * The home page's "Deal value by reach" table is written at build time from the
 * same function the calculators run, so a table cell can never drift from the
 * number the calculator shows for the same input.
 */
function rateTableRows(): string {
  const views = [5000, 10000, 25000, 50000, 100000, 250000, 1000000];
  const money = (n: number) => '$' + n.toLocaleString('en-US');
  const cell = (reach: number, us: number) => {
    const lo = rateRound(sponsorshipRate({ reach, cpm: 12, niche: 1, us, rights: 1 }).rate);
    const hi = rateRound(sponsorshipRate({ reach, cpm: 22, niche: 1, us, rights: 1 }).rate);
    return `${money(lo)} – ${money(hi)}`;
  };
  return views
    .map(
      (v) =>
        `<tr><td>${v.toLocaleString('en-US')}</td><td>${cell(v, 20)}</td><td class="us">${cell(v, 70)}</td></tr>`,
    )
    .join('\n                ');
}

function rateTablePlugin(): Plugin {
  return {
    name: 'creator-calc-hub-rate-table',
    transformIndexHtml(html) {
      if (!html.includes('<!--rate-table-rows-->')) return html;
      return html.replace('<!--rate-table-rows-->', rateTableRows());
    },
  };
}

/** Multi-page static build: one HTML entry per tool so each is indexed on its own URL. */
export default defineConfig({
  plugins: [rateTablePlugin()],
  build: {
    target: 'es2020',

    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        engagementrate: resolve(__dirname, 'engagement-rate.html'),
        aiapicost: resolve(__dirname, 'ai-api-cost.html'),
        youtuberpm: resolve(__dirname, 'youtube-rpm.html'),
        freelancerate: resolve(__dirname, 'freelance-rate.html'),
        utmbuilder: resolve(__dirname, 'utm-builder.html'),
        sponsorshiprate: resolve(__dirname, 'sponsorship-rate.html'),
        newsletterrate: resolve(__dirname, 'newsletter-rate.html'),
        campaignroi: resolve(__dirname, 'campaign-roi.html'),
        breakeven: resolve(__dirname, 'break-even.html'),
        payoutfees: resolve(__dirname, 'payout-fees.html'),
        howmuchdoyoutubersmake: resolve(__dirname, 'guides/how-much-do-youtubers-make.html'),
        branddealcontractterms: resolve(__dirname, 'guides/brand-deal-contract-terms.html'),
        goodengagementrate: resolve(__dirname, 'guides/good-engagement-rate.html'),
        newslettersponsorshippricing: resolve(__dirname, 'guides/newsletter-sponsorship-pricing.html'),
        aiapicostguide: resolve(__dirname, 'guides/ai-api-cost-guide.html'),
        utmparametersguide: resolve(__dirname, 'guides/utm-parameters-guide.html'),
        guides: resolve(__dirname, 'guides.html'),
        freetemplates: resolve(__dirname, 'free-templates.html'),
        about: resolve(__dirname, 'about.html'),
        privacy: resolve(__dirname, 'privacy.html'),
        terms: resolve(__dirname, 'terms.html'),
        contact: resolve(__dirname, 'contact.html'),
        notFound: resolve(__dirname, '404.html'),
      },
    },
  },
});
