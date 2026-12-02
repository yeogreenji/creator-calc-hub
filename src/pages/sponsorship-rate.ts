import '../styles.css';
import {
  $,
  bindCopyButtons,
  bindNumberFormat,
  countUp,
  fmtMoney,
  fmtNum,
  initChrome,
  kvRow,
  persistForm,
  readForm,
  restoreForm,
  toNum,
} from '../lib/ui';
import { renderDeliverable, type QuoteSpec } from '../lib/quote';

/** Planning bands per placement, per 1,000 views (or opens). See /guides for the caveats. */
const PRICE_CPM: Record<string, number> = {
  'yt-dedicated': 25,
  'yt-integration': 16,
  shorts: 7,
  tiktok: 10,
  newsletter: 35,
  podcast: 28,
};

const LABEL: Record<string, string> = {
  'yt-dedicated': 'dedicated video',
  'yt-integration': '60-second integration',
  shorts: 'Short / Reel',
  tiktok: 'TikTok video',
  newsletter: 'newsletter slot',
  podcast: 'podcast host-read',
};

const form = $<HTMLFormElement>('#sponsorship-rate-form');
const output = $('#sponsorship-rate-result');

function compute() {
  const f = readForm(form);
  const platform = f.platform || 'yt-integration';
  const reach = Math.max(toNum(f.reach), 0);
  const cpm = Math.max(toNum(f.cpm), 0);
  const niche = toNum(f.niche, 1);
  const us = Math.max(toNum(f.us), 0);
  const rights = toNum(f.rights, 1);
  const days = Math.max(toNum(f.exclusive), 0);

  const country = 0.7 + (Math.min(us, 100) / 100) * 1.1;
  const base = (reach / 1000) * cpm * niche * country;
  const rightsValue = base * rights;
  const exclusivity = rightsValue * (days > 0 ? 0.35 : 0);
  const rate = rightsValue + exclusivity;

  return { platform, reach, cpm, niche, us, rights, days, country, base, rightsValue, exclusivity, rate };
}


function buildSpec(r: ReturnType<typeof compute>, label: string, nicheLabel: string): QuoteSpec {
  const money = (n: number) => fmtMoney(n, 'USD', 0);
  const floor = Math.round((r.rate * 0.8) / 10) * 10;
  const stretch = Math.round((r.rate * 1.25) / 10) * 10;
  // Round once, on the headline: the line items must add up to the number the
  // result panel shows, or the quote looks like it was assembled by two people.
  const headline = Math.round(r.rate / 10) * 10;
  const organic = Math.round(r.base / 10) * 10;
  const exclusivity = r.days > 0 ? Math.round(r.exclusivity / 10) * 10 : 0;
  const usage = r.rights > 1 ? Math.max(headline - organic - exclusivity, 0) : 0;
  const rightsLabel = r.rights === 1 ? 'organic only' : r.rights === 1.3 ? '30 days paid usage' : r.rights === 1.6 ? '90 days paid usage' : '90 days paid usage + whitelisting';

  const lines = [
    { name: `1 × ${label}`, detail: `Median reach ${fmtNum(r.reach)} · CPM $${fmtNum(r.cpm)} · ${nicheLabel} · ${r.us}% US/UK/CA`, amount: money(organic) },
  ];
  if (usage > 0) {
    lines.push({ name: 'Paid usage rights', detail: `${rightsLabel} · paid media on named channels only, fixed term from first publication`, amount: money(usage) });
  }
  if (exclusivity > 0) {
    lines.push({ name: `Category exclusivity — ${r.days} days`, detail: 'Named competitors listed in the contract; the definition cannot grow later', amount: money(exclusivity) });
  }
  const total = organic + usage + exclusivity || headline;

  return {
    tool: 'sponsorship',
    title: `One ${label} — sponsored`,
    subtitle: `${fmtNum(r.reach)} median views · ${rightsLabel}${r.days > 0 ? ` · ${r.days}-day category exclusivity` : ''}`,
    groups: [{ label: '', lines }],
    total: {
      label: 'Quote total',
      amount: money(total),
      note: `Open at this number; accept down to ${money(floor)}; ask ${money(stretch)} if the brief is fixed and the rights cannot move.`,
    },
    includes: [
      'Script approval before filming — one round, factual corrections only',
      'Pinned comment with the brand link for 30 days',
      'Screenshot report at day 7 and day 30',
      'Paid-partnership disclosure in the video and the caption',
    ],
    terms: [
      'Payment: 50% on signature, 50% net 15 after publication',
      `Rights: ${rightsLabel}, named channels, fixed term`,
      r.days > 0 ? `Exclusivity: ${r.days} days, named competitor list` : 'No category exclusivity included',
      `Floor: below ${money(floor)} I decline, or remove scope instead`,
      'Quote valid 14 days from the date above',
    ],
    emailSubject: `[Product] on my ${label} — ${fmtNum(r.reach)} median views, ${money(total)}`,
    emailBody: [
      `I make [one-line show description] for [audience]. My **median view count on a ${label} is ${fmtNum(r.reach)}**, ${r.us}% of the audience in the US/UK/CA, and my rate is built on that median rather than on my best video.`,
      `I would like to make one ${label} about [product]. The angle: [one sentence — why it is interesting this month] and the comment section on my [topic] videos is already asking the question [product] answers.`,
      `The package is **${money(total)}**: one ${label}, ${rightsLabel}${r.days > 0 ? `, ${r.days}-day category exclusivity` : ''}, script approved before filming. Media kit attached — one page.`,
      'Worth a 15-minute call, or shall I send the concept in full?',
    ],
    footnote: `Rate = (${fmtNum(r.reach)} ÷ 1,000) × $${fmtNum(r.cpm)} × ${r.niche.toFixed(2)} niche × ${r.country.toFixed(2)} country. Change any input above and the documents follow.`,
  };
}

function render(): void {
  const r = compute();

  if (r.reach <= 0) {
    output.innerHTML = `<p class="result-title">Waiting for a number</p>
      <p class="big-label">Add your median reach to see a rate.</p>`;
    return;
  }

  const floor = Math.round((r.rate * 0.8) / 10) * 10;
  const target = Math.round(r.rate / 10) * 10;
  const headline = target;
  const stretch = Math.round((r.rate * 1.25) / 10) * 10;
  const label = LABEL[r.platform];
  const organic = Math.round(r.base / 10) * 10;

  const summary = [
    `Rate for one ${label}: ${fmtMoney(floor, 'USD', 0)} – ${fmtMoney(stretch, 'USD', 0)} (open at ${fmtMoney(target, 'USD', 0)})`,
    `Median reach: ${fmtNum(r.reach)} · CPM $${fmtNum(r.cpm)} · niche ×${r.niche.toFixed(2)} · country ×${r.country.toFixed(2)}`,
    `Organic only: ${fmtMoney(organic, 'USD', 0)} · with requested rights: ${fmtMoney(r.rightsValue, 'USD', 0)}`,
    r.days > 0 ? `Category exclusivity ${r.days} days: +${fmtMoney(r.exclusivity, 'USD', 0)}` : 'No exclusivity priced',
    '— calculated at creator-calc-hub.vercel.app',
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Rate for one ${label}</span><span>USD</span></p>
    <div class="big-num"><span id="sr-big">0</span></div>
    <p class="big-label">Open at this, accept down to ${fmtMoney(floor, 'USD', 0)} · stretch ${fmtMoney(stretch, 'USD', 0)}</p>
    <div class="kv">
      ${kvRow('Median reach', fmtNum(r.reach))}
      ${kvRow('Organic placement', fmtMoney(organic, 'USD', 0))}
      ${kvRow('With requested rights', fmtMoney(r.rightsValue, 'USD', 0))}
      ${r.days > 0 ? kvRow(`Exclusivity ${r.days} days`, '+' + fmtMoney(r.exclusivity, 'USD', 0)) : ''}
      ${kvRow('Niche ×', r.niche.toFixed(2))}
      ${kvRow('Country ×', r.country.toFixed(2), 'sub')}
    </div>

    <table class="cmp" style="margin-top:22px">
      <thead><tr><th>Version of the deal</th><th class="n">Rate</th></tr></thead>
      <tbody>
        <tr><td>Organic only</td><td class="n">${fmtMoney(organic, 'USD', 0)}</td></tr>
        <tr><td>+ paid usage as selected</td><td class="n">${fmtMoney(r.rightsValue, 'USD', 0)}</td></tr>
        <tr class="best"><td>${r.days > 0 ? '+ category exclusivity ' + r.days + ' days' : 'Total with the terms above'}</td><td class="n">${fmtMoney(headline, 'USD', 0)}</td></tr>
        <tr><td>Floor — below this, say no</td><td class="n">${fmtMoney(floor, 'USD', 0)}</td></tr>
      </tbody>
    </table>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="sr-summary">Copy summary</button>
      <span id="sr-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#sr-big'), target, (n) => fmtMoney(n, 'USD', 0));
  bindCopyButtons(output);

  const nicheSelect = $<HTMLSelectElement>('#niche');
  const nicheLabel = nicheSelect.options[nicheSelect.selectedIndex]?.textContent ?? '';
  renderDeliverable(document.getElementById('deliverable-sponsorship-rate'), buildSpec(r, label, nicheLabel));
}

function syncCpm(): void {
  const placement = $<HTMLSelectElement>('#platform').value || 'yt-integration';
  $<HTMLInputElement>('#cpm').value = String(PRICE_CPM[placement] ?? 16);
}

function init(): void {
  initChrome();
  restoreForm(form, 'sponsorship-rate');
  bindNumberFormat(form);
  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    const target = e.target as HTMLElement;
    if (target.id === 'platform') syncCpm();
    render();
  });
  $('#sr-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLSelectElement>('#platform').value = 'yt-integration';
    $<HTMLInputElement>('#reach').value = '42,000';
    syncCpm();
    $<HTMLInputElement>('#us').value = '61';
    $<HTMLInputElement>('#exclusive').value = '0';
    $<HTMLSelectElement>('#rights').value = '1.3';
    render();
  });
  persistForm(form, 'sponsorship-rate');
  render();
}

init();
