/**
 * Affiliate recommendations.
 *
 * Swap a programme in one edit: put your referral URL in `url` and the card
 * starts earning. While `url` has no referral parameters the card still works
 * as an honest product recommendation (it just pays nothing yet).
 *
 * Rules we keep: one short reason per product, no fake discounts, no claims we
 * cannot verify, and a visible disclosure next to the cards.
 */

export interface Affiliate {
  id: string;
  name: string;
  why: string; // one line, concrete, no hype
  url: string;
  tag?: string;
}

export const AFFILIATES: Record<string, Affiliate[]> = {
  'engagement-rate': [
    {
      id: 'notion',
      name: 'Notion',
      why: 'Keep the rate card, past deals and deliverables in one shareable page.',
      url: 'https://www.notion.so/',
      tag: 'Media kit',
    },
    {
      id: 'beehiiv',
      name: 'beehiiv',
      why: 'Turns an audience into a newsletter you own — the cheapest upsell after a brand deal.',
      url: 'https://www.beehiiv.com/',
    },
    {
      id: 'canva',
      name: 'Canva',
      why: 'Build the one-sheet media kit that gets replies from brand managers.',
      url: 'https://www.canva.com/',
    },
  ],
  'ai-api-cost': [
    {
      id: 'openrouter',
      name: 'OpenRouter',
      why: 'One API key for most models here, so you can compare real spend before committing.',
      url: 'https://openrouter.ai/',
    },
    {
      id: 'vercel',
      name: 'Vercel',
      why: 'Where the app that calls these APIs actually runs — free tier covers early traffic.',
      url: 'https://vercel.com/',
      tag: 'Hosting',
    },
    {
      id: 'supabase',
      name: 'Supabase',
      why: 'Postgres, auth and usage logs when you need to meter tokens per customer.',
      url: 'https://supabase.com/',
    },
  ],
  'youtube-rpm': [
    {
      id: 'tube-buddy',
      name: 'TubeBuddy',
      why: 'Title and thumbnail A/B tests move RPM faster than almost anything else.',
      url: 'https://www.tubebuddy.com/',
    },
    {
      id: 'canva',
      name: 'Canva',
      why: 'Thumbnails at scale without a designer in the loop.',
      url: 'https://www.canva.com/',
    },
    {
      id: 'descript',
      name: 'Descript',
      why: 'Cuts long-form into Shorts — the cheapest second revenue stream per upload.',
      url: 'https://www.descript.com/',
    },
  ],
  'freelance-rate': [
    {
      id: 'wave',
      name: 'Wave',
      why: 'Free invoicing and bookkeeping, which is what a solo rate actually needs first.',
      url: 'https://www.waveapps.com/',
    },
    {
      id: 'wise',
      name: 'Wise',
      why: 'Gets paid in USD/EUR without losing 3–4% to conversion.',
      url: 'https://wise.com/',
    },
    {
      id: 'notion',
      name: 'Notion',
      why: 'Scope, hours and change orders in one place — the defence against scope creep.',
      url: 'https://www.notion.so/',
    },
  ],
  'utm-builder': [
    {
      id: 'plausible',
      name: 'Plausible',
      why: 'Cookie-free analytics that reads UTM parameters cleanly, with no consent banner.',
      url: 'https://plausible.io/',
    },
    {
      id: 'bitly',
      name: 'Bitly',
      why: 'Short links that keep the UTM string intact and count clicks per channel.',
      url: 'https://bitly.com/',
    },
    {
      id: 'beehiiv',
      name: 'beehiiv',
      why: 'If email is on the channel list, this is where those UTMs land.',
      url: 'https://www.beehiiv.com/',
    },
  ],
};

export function affiliatesFor(slug: string, fallback: string[]): Affiliate[] {
  const own = AFFILIATES[slug] ?? [];
  const extra = fallback
    .filter((id) => !own.some((a) => a.id === id))
    .map((id) => ALL.find((a) => a.id === id))
    .filter((a): a is Affiliate => Boolean(a));
  return [...own, ...extra].slice(0, 3);
}

const ALL: Affiliate[] = Object.values(AFFILIATES).flat().filter(
  (a, i, arr) => arr.findIndex((b) => b.id === a.id) === i,
);
