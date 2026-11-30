/**
 * Site identity and monetisation switches.
 * Everything here is intentionally a single place to edit — nothing else in
 * the codebase hard-codes a URL or a publisher ID.
 */

export const SITE = {
  name: 'Studio Yeodan',
  product: 'Tools',
  /** Absolute origin, used for canonical URLs, sitemap and Open Graph. */
  origin: 'https://creator-calc-hub.vercel.app',
  tagline: 'Free calculators for creators, marketers and freelancers.',
  email: 'hello@studioyeodan.com',
  twitter: '',
} as const;

/**
 * Google AdSense.
 * `publisherId` is empty on purpose: while it is empty no ad script is loaded
 * and every slot renders as a labelled placeholder, so the site stays clean
 * and cookie-free until the account is approved.
 *
 * To go live: put the `ca-pub-…` value below, replace the placeholder line in
 * public/ads.txt, and (once) approve the consent banner text in src/consent.ts.
 */
export const ADS = {
  enabled: false,
  publisherId: '', // e.g. 'ca-pub-1234567890123456'
  slots: {
    top: '', // 728x90 / responsive, below the tool header
    inline: '', // in-article, after the result panel on mobile
    bottom: '', // above the FAQ
  },
} as const;

export type Currency = 'USD' | 'EUR' | 'GBP' | 'AUD' | 'CAD';

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  AUD: 'A$',
  CAD: 'C$',
};
