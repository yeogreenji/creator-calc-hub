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

function render(): void {
  const r = compute();

  if (r.reach <= 0) {
    output.innerHTML = `<p class="result-title">Waiting for a number</p>
      <p class="big-label">Add your median reach to see a rate.</p>`;
    return;
  }

  const floor = Math.round((r.rate * 0.8) / 10) * 10;
  const target = Math.round(r.rate / 10) * 10;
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

    <p class="result-title" style="margin-top:26px"><span>Version of the deal</span><span>What moves it</span></p>
    <table class="cmp">
      <thead><tr><th>Version of the deal</th><th class="n">Rate</th></tr></thead>
      <tbody>
        <tr><td>Organic only</td><td class="n">${fmtMoney(organic, 'USD', 0)}</td></tr>
        <tr><td>+ paid usage as selected</td><td class="n">${fmtMoney(r.rightsValue, 'USD', 0)}</td></tr>
        <tr class="best"><td>+ category exclusivity ${r.days > 0 ? r.days + ' days' : '—'}</td><td class="n">${fmtMoney(r.rate, 'USD', 0)}</td></tr>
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
