import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/** Multi-page static build: one HTML entry per tool so each is indexed on its own URL. */
export default defineConfig({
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
