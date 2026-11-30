/**
 * LLM price table — list prices per 1,000,000 tokens, USD.
 *
 * Source: vendor pricing pages, read on 2026-11-30.
 *   OpenAI   https://platform.openai.com/docs/pricing
 *   Anthropic https://platform.claude.com/docs/en/about-claude/pricing
 *   Google   https://ai.google.dev/gemini-api/docs/pricing
 *
 * Vendors do not move on the same day, so PRICES_VERIFIED is shown next to the
 * table. Re-check the three links before changing a number; keep the source
 * line with any edit so a reader can audit it.
 */

export const PRICES_VERIFIED = '2026-11-30';

export interface ModelPrice {
  id: string;
  name: string;
  vendor: 'OpenAI' | 'Anthropic' | 'Google';
  input: number; // $ per 1M input tokens
  output: number; // $ per 1M output tokens
  cachedInput?: number; // $ per 1M cached input tokens
  note?: string;
  /** Cheapest tier the vendor offers for free-tier users. */
  freeTier?: boolean;
}

export const MODELS: ModelPrice[] = [
  // OpenAI
  { id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', vendor: 'OpenAI', input: 2, output: 10, cachedInput: 0.1 },
  { id: 'gpt-6.2-astra', name: 'GPT-6.2 Astra', vendor: 'OpenAI', input: 8, output: 40, cachedInput: 0.4 },
  { id: 'gpt-6-luna', name: 'GPT-6 Luna', vendor: 'OpenAI', input: 0.1, output: 0.5, cachedInput: 0.01 },
  { id: 'gpt-5.6-terra', name: 'GPT-5.6 Terra', vendor: 'OpenAI', input: 2, output: 12, cachedInput: 0.2 },
  { id: 'gpt-5.4-mini', name: 'GPT-5.4 mini', vendor: 'OpenAI', input: 0.75, output: 4.5, cachedInput: 0.075 },
  { id: 'gpt-5.4-nano', name: 'GPT-5.4 nano', vendor: 'OpenAI', input: 0.2, output: 1.25, cachedInput: 0.02 },

  // Anthropic
  { id: 'claude-fable-5.2', name: 'Claude Fable 5.2', vendor: 'Anthropic', input: 8, output: 40, cachedInput: 0.2 },
  { id: 'claude-opus-5.5', name: 'Claude Opus 5.5', vendor: 'Anthropic', input: 4, output: 20, cachedInput: 0.2 },
  { id: 'claude-sonnet-5.5', name: 'Claude Sonnet 5.5', vendor: 'Anthropic', input: 2, output: 10, cachedInput: 0.1 },
  { id: 'claude-sonnet-4.6', name: 'Claude Sonnet 4.6', vendor: 'Anthropic', input: 3, output: 15, cachedInput: 0.3 },
  { id: 'claude-haiku-5.5', name: 'Claude Haiku 5.5', vendor: 'Anthropic', input: 0.1, output: 0.5, cachedInput: 0.01, note: 'Prompts up to 100K tokens' },
  { id: 'claude-haiku-4.5', name: 'Claude Haiku 4.5', vendor: 'Anthropic', input: 1, output: 5, cachedInput: 0.1 },

  // Google
  { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', vendor: 'Google', input: 2, output: 10, cachedInput: 0.1, note: 'Rises to $4 / $20 on Dec 1, 2026' },
  { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', vendor: 'Google', input: 1.5, output: 7.5, cachedInput: 0.075, freeTier: true },
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', vendor: 'Google', input: 0.75, output: 3.75, cachedInput: 0.075, note: '$1.50 / $7.50 from Jan 1, 2027', freeTier: true },
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', vendor: 'Google', input: 0.3, output: 2.5, cachedInput: 0.03, freeTier: true },
];

export function modelById(id: string): ModelPrice {
  return MODELS.find((m) => m.id === id) ?? MODELS[0];
}

/** Cost of one call in USD for a given token mix. */
export function costPerCall(m: ModelPrice, inputTokens: number, outputTokens: number, cachedShare = 0): number {
  const cached = Math.min(Math.max(cachedShare, 0), 1);
  const fresh = inputTokens * (1 - cached);
  const cachedTokens = inputTokens * cached;
  const cachedRate = m.cachedInput ?? m.input;
  return (fresh * m.input + cachedTokens * cachedRate + outputTokens * m.output) / 1_000_000;
}
