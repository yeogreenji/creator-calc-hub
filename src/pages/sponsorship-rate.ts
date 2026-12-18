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
import { rateRound, sponsorshipRate } from '../lib/rate';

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
  const r = sponsorshipRate({
    reach: Math.max(toNum(f.reach), 0),
    cpm: Math.max(toNum(f.cpm), 0),
    niche: toNum(f.niche, 1),
    us: Math.max(toNum(f.us), 0),
    rights: toNum(f.rights, 1),
    exclusiveDays: Math.max(toNum(f.exclusive), 0),
  });

  return { platform, ...r };
}


function buildSpec(r: ReturnType<typeof compute>, label: string, nicheLabel: string): QuoteSpec {
  const money = (n: number) => fmtMoney(n, 'USD', 0);
  const floor = rateRound(r.rate * 0.8);
  const stretch = rateRound(r.rate * 1.25);
  // Round once, on the headline: the line items must add up to the number the
  // result panel shows, or the quote looks like it was assembled by two people.
  const headline = rateRound(r.rate);
  const organic = rateRound(r.base);
  const exclusivity = r.days > 0 ? rateRound(r.exclusivity) : 0;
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

  const floor = rateRound(r.rate * 0.8);
  const target = rateRound(r.rate);
  const headline = target;
  const stretch = rateRound(r.rate * 1.25);
  const label = LABEL[r.platform];
  const organic = rateRound(r.base);

  const summary = [
    `Rate for one ${label}: ${fmtMoney(floor, 'USD', 0)} – ${fmtMoney(stretch, 'USD', 0)} (open at ${fmtMoney(target, 'USD', 0)})`,
    `Median reach: ${fmtNum(r.reach)} · CPM $${fmtNum(r.cpm)} · niche ×${r.niche.toFixed(2)} · country ×${r.country.toFixed(2)}`,
    `Organic only: ${fmtMoney(organic, 'USD', 0)} · with requested rights: ${fmtMoney(rateRound(r.rightsValue), 'USD', 0)}`,
    r.days > 0 ? `Category exclusivity ${r.days} days: +${fmtMoney(rateRound(r.exclusivity), 'USD', 0)}` : 'No exclusivity priced',
    '— calculated at creator-calc-hub.vercel.app',
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Rate for one ${label}</span><span>USD</span></p>
    <div class="big-num"><span id="sr-big">0</span></div>
    <p class="big-label">Open at this, accept down to ${fmtMoney(floor, 'USD', 0)} · stretch ${fmtMoney(stretch, 'USD', 0)}</p>
    <div class="kv">
      ${kvRow('Median reach', fmtNum(r.reach))}
      ${kvRow('Organic placement', fmtMoney(organic, 'USD', 0))}
      ${kvRow('With requested rights', fmtMoney(rateRound(r.rightsValue), 'USD', 0))}
      ${r.days > 0 ? kvRow(`Exclusivity ${r.days} days`, '+' + fmtMoney(rateRound(r.exclusivity), 'USD', 0)) : ''}
      ${kvRow('Niche ×', r.niche.toFixed(2))}
      ${kvRow('Country ×', r.country.toFixed(2), 'sub')}
    </div>

    <table class="cmp" style="margin-top:22px">
      <thead><tr><th>Version of the deal</th><th class="n">Rate</th></tr></thead>
      <tbody>
        <tr><td>Organic only</td><td class="n">${fmtMoney(organic, 'USD', 0)}</td></tr>
        <tr><td>+ paid usage as selected</td><td class="n">${fmtMoney(rateRound(r.rightsValue), 'USD', 0)}</td></tr>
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

/** A quote can arrive as a link: the desk and the sponsor rate page share p/v/c/n/u/r/x. */
function applyUrlState(): void {
  const q = new URLSearchParams(window.location.search);
  const set = (name: string, value: string | null) => {
    if (value === null) return;
    const el = form.querySelector(`[name="${name}"]`) as HTMLInputElement | HTMLSelectElement | null;
    if (!el) return;
    const n = toNum(value, NaN);
    if (el.tagName === 'SELECT') {
      const option = [...(el as HTMLSelectElement).options].find((o) => o.value === value || o.value === n.toFixed(2));
      if (option) el.value = option.value;
      return;
    }
    // 0 is a real value for us (0% US/UK/CA/AU) and exclusive (0 days), so it must win over a saved form.
    if (Number.isFinite(n) && n >= 0) el.value = el.dataset.format === 'comma' ? fmtNum(n) : String(n);
  };
  set('platform', q.get('p'));
  set('reach', q.get('v'));
  set('cpm', q.get('c'));
  set('niche', q.get('n'));
  set('us', q.get('u'));
  set('rights', q.get('r'));
  set('exclusive', q.get('x'));
}

function writeUrlState(): void {
  const f = readForm(form);
  const q = new URLSearchParams();
  if (f.platform) q.set('p', f.platform);
  if (f.reach) q.set('v', String(toNum(f.reach)));
  if (f.cpm) q.set('c', String(toNum(f.cpm)));
  if (f.niche) q.set('n', toNum(f.niche, 1).toFixed(2));
  if (f.us) q.set('u', String(toNum(f.us)));
  if (f.rights) q.set('r', String(toNum(f.rights, 1)));
  if (f.exclusive) q.set('x', String(toNum(f.exclusive)));
  history.replaceState(null, '', `${window.location.pathname}?${q.toString()}`);
}

function init(): void {
  initChrome();
  restoreForm(form, 'sponsorship-rate');
  applyUrlState();
  bindNumberFormat(form);
  form.addEventListener('input', () => {
    render();
    writeUrlState();
  });
  form.addEventListener('change', (e) => {
    const target = e.target as HTMLElement;
    if (target.id === 'platform') syncCpm();
    render();
    writeUrlState();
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
    history.replaceState(null, '', window.location.pathname);
  });
  persistForm(form, 'sponsorship-rate');
  render();
}

init();
