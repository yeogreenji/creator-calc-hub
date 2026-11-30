/**
 * Planning benchmarks.
 *
 * These are starting points, not facts about any one account. They are the
 * midpoints of ranges that creator-industry benchmark reports publish each year
 * (Influencer Marketing Hub, HypeAuditor, Later) and that ad-buyers quote in
 * rate cards. Every tool lets the reader replace them with their own numbers,
 * which is the only number that is actually true for them.
 */

export type Platform = 'instagram' | 'tiktok' | 'youtube';

export const PLATFORMS: { id: Platform; label: string; short: string }[] = [
  { id: 'instagram', label: 'Instagram', short: 'IG' },
  { id: 'tiktok', label: 'TikTok', short: 'TT' },
  { id: 'youtube', label: 'YouTube', short: 'YT' },
];

export interface Tier {
  id: string;
  label: string;
  max: number; // upper follower bound, exclusive
}

export const TIERS: Tier[] = [
  { id: 'nano', label: 'Nano (1K–10K)', max: 10_000 },
  { id: 'micro', label: 'Micro (10K–50K)', max: 50_000 },
  { id: 'mid', label: 'Mid (50K–250K)', max: 250_000 },
  { id: 'macro', label: 'Macro (250K–1M)', max: 1_000_000 },
  { id: 'mega', label: 'Mega (1M+)', max: Infinity },
];

export function tierFor(followers: number): Tier {
  return TIERS.find((t) => followers < t.max) ?? TIERS[TIERS.length - 1];
}

/** Median engagement rate (%) by platform and creator tier. */
export const ENGAGEMENT_MEDIAN: Record<Platform, Record<string, number>> = {
  instagram: { nano: 4.6, micro: 3.2, mid: 2.1, macro: 1.4, mega: 1.0 },
  tiktok: { nano: 9.0, micro: 6.5, mid: 4.5, macro: 3.0, mega: 2.2 },
  youtube: { nano: 5.5, micro: 4.0, mid: 3.0, macro: 2.2, mega: 1.6 },
};

/** Share of followers who see a single post, used to turn followers into reach. */
export const REACH_RATE: Record<Platform, Record<string, number>> = {
  instagram: { post: 0.3, reel: 0.4, story: 0.12 },
  tiktok: { post: 0.55, reel: 0.55, story: 0.55 },
  youtube: { post: 0.25, reel: 0.3, story: 0.25 },
};

/** Price per 1,000 reached viewers for a sponsored slot, in USD. */
export const NICHE_CPM: { id: string; label: string; cpm: number }[] = [
  { id: 'b2b', label: 'B2B / SaaS', cpm: 38 },
  { id: 'finance', label: 'Finance & investing', cpm: 34 },
  { id: 'tech', label: 'Tech & software', cpm: 27 },
  { id: 'education', label: 'Education & careers', cpm: 21 },
  { id: 'fitness', label: 'Fitness & health', cpm: 19 },
  { id: 'travel', label: 'Travel', cpm: 17 },
  { id: 'beauty', label: 'Beauty & skincare', cpm: 16 },
  { id: 'fashion', label: 'Fashion', cpm: 15 },
  { id: 'food', label: 'Food & drink', cpm: 15 },
  { id: 'parenting', label: 'Parenting & family', cpm: 15 },
  { id: 'lifestyle', label: 'Lifestyle & home', cpm: 14 },
  { id: 'gaming', label: 'Gaming', cpm: 11 },
];

/** YouTube RPM per 1,000 views, long-form, English-speaking audience. */
export const NICHE_RPM: { id: string; label: string; rpm: number }[] = [
  { id: 'finance', label: 'Personal finance & investing', rpm: 12.5 },
  { id: 'b2b', label: 'B2B, software reviews, business', rpm: 9.5 },
  { id: 'tech', label: 'Tech & gadgets', rpm: 7.0 },
  { id: 'health', label: 'Health & medical explainers', rpm: 5.5 },
  { id: 'education', label: 'Education & how-to', rpm: 5.0 },
  { id: 'travel', label: 'Travel', rpm: 3.4 },
  { id: 'beauty', label: 'Beauty & fashion', rpm: 3.2 },
  { id: 'food', label: 'Food & cooking', rpm: 3.0 },
  { id: 'gaming', label: 'Gaming', rpm: 2.2 },
  { id: 'vlog', label: 'Vlogs, lifestyle, family', rpm: 1.8 },
  { id: 'kids', label: 'Kids & animation', rpm: 1.1 },
];

/** Shorts revenue per 1,000 views (the Shorts feed pays far less than long-form). */
export const SHORTS_RPM_DEFAULT = 0.05;
