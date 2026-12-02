/**
 * One model for every sponsorship rate on the site.
 *
 * The calculator, the hero panel on the home page and the "Deal value by
 * reach" table all call `sponsorshipRate()`. If the formula changes, the
 * table changes with it: no cell is typed by hand.
 */

export type RateInput = {
  /** Median reach in views (or opens for a newsletter). */
  reach: number;
  /** Base CPM in USD per 1,000. */
  cpm: number;
  /** Niche factor, 0.80–1.40. Default 1.00. */
  niche?: number;
  /** Share of the audience in the US / UK / CA / AU, 0–100. */
  us?: number;
  /** Usage-rights multiplier: 1 organic, 1.3 +30d, 1.6 +90d, 1.75 whitelisting. */
  rights?: number;
  /** Days of category exclusivity. */
  exclusiveDays?: number;
};

export type RateResult = {
  reach: number;
  cpm: number;
  niche: number;
  us: number;
  rights: number;
  days: number;
  country: number;
  base: number;
  rightsValue: number;
  exclusivity: number;
  rate: number;
};

/** Planning assumption: 0.70 at 0% US/UK/CA/AU, 1.80 at 100%. */
export const COUNTRY_FLOOR = 0.7;
export const COUNTRY_SPAN = 1.1;

/** Share of the fee charged per 30 days of category exclusivity. */
export const EXCLUSIVITY_SHARE = 0.35;

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(Math.max(n, lo), hi);
}

export function countryFactor(usPct: number): number {
  return COUNTRY_FLOOR + (clamp(usPct, 0, 100) / 100) * COUNTRY_SPAN;
}

/**
 * The number a creator would say out loud: nearest $5 under $200, nearest $10
 * above it. Used for the headline, the floor and the table, so the same input
 * always produces the same figure everywhere.
 */
export function rateRound(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return n >= 200 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5;
}

export function sponsorshipRate(input: RateInput): RateResult {
  const reach = Math.max(input.reach || 0, 0);
  const cpm = Math.max(input.cpm || 0, 0);
  const niche = input.niche ?? 1;
  const us = Math.max(input.us ?? 0, 0);
  const rights = input.rights ?? 1;
  const days = Math.max(input.exclusiveDays ?? 0, 0);

  const country = countryFactor(us);
  const base = (reach / 1000) * cpm * niche * country;
  const rightsValue = base * rights;
  const exclusivity = rightsValue * (days > 0 ? EXCLUSIVITY_SHARE : 0);
  const rate = rightsValue + exclusivity;

  return { reach, cpm, niche, us, rights, days, country, base, rightsValue, exclusivity, rate };
}
