import { AFFILIATES, affiliatesFor, type Affiliate } from '../config/affiliates';
import { $ } from './ui';

function card(a: Affiliate): string {
  return `<a class="aff" href="${a.url}" target="_blank" rel="sponsored noopener">
      <span class="name">${a.name}</span>
      <span class="why">${a.why}</span>
    </a>`;
}

export function renderAffiliates(slug: string, targetId: string, fallback: string[] = []): void {
  const host = document.getElementById(targetId);
  if (!host) return;
  const list = slug in AFFILIATES ? affiliatesFor(slug, fallback) : affiliatesFor('', fallback);
  host.innerHTML = list.map(card).join('');
}

/** Used by the hub page: renders a small aside once, if a slot exists. */
export function renderGlobal(targetId: string, ids: string[]): void {
  const host = $(`#${targetId}`);
  if (!host) return;
  const all = Object.values(AFFILIATES).flat();
  const picked = ids
    .map((id) => all.find((a) => a.id === id))
    .filter((a): a is Affiliate => Boolean(a))
    .filter((a, i, arr) => arr.findIndex((b) => b.id === a.id) === i);
  host.innerHTML = picked.map(card).join('');
}
