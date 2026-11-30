import '../styles.css';
import {
  $,
  bindCopyButtons,
  bindNumberFormat,
  countUp,
  fmtMoney,
  fmtNum,
  fmtPct,
  initChrome,
  kvRow,
  persistForm,
  restoreForm,
  readForm,
  toNum,
} from '../lib/ui';
import { ENGAGEMENT_MEDIAN, NICHE_CPM, REACH_RATE, tierFor, type Platform } from '../config/benchmarks';
import { renderAffiliates } from '../lib/affiliates';

const FALLBACK_CPM = Object.fromEntries(NICHE_CPM.map((n) => [n.id, n.cpm])) as Record<string, number>;
const TIER_MULT: Record<string, number> = { nano: 0.8, micro: 1, mid: 1.15, macro: 1.3, mega: 1.5 };

const form = $<HTMLFormElement>('#er-form');
const output = $('#er-result');

function compute() {
  const f = readForm(form);
  const platform = (f.platform || 'instagram') as Platform;
  const followers = Math.max(toNum(f.followers), 0);
  const likes = Math.max(toNum(f.likes), 0);
  const comments = Math.max(toNum(f.comments), 0);
  const shares = Math.max(toNum(f.shares), 0);
  const saves = Math.max(toNum(f.saves), 0);
  const format = (f.format || 'post') as 'post' | 'reel' | 'story';
  const niche = f.niche || 'beauty';
  const cpm = toNum(f.cpm, FALLBACK_CPM[niche] ?? 16);

  const interactions = likes + comments + shares + saves;
  const tier = tierFor(followers);
  const median = ENGAGEMENT_MEDIAN[platform][tier.id];
  const rate = followers > 0 ? (interactions / followers) * 100 : 0;
  const reachRate = REACH_RATE[platform][format];
  const reach = followers * reachRate;
  const mult = TIER_MULT[tier.id];
  const base = (reach / 1000) * Math.max(cpm, 0) * mult;
  const low = base * 0.7;
  const high = base * 1.35;

  return { platform, followers, interactions, tier, median, rate, reach, reachRate, cpm, mult, base, low, high, niche, format };
}

function render(): void {
  const r = compute();

  if (r.followers <= 0) {
    output.innerHTML = `<p class="result-title">Waiting for a number</p>
      <p class="big-label">Add your follower count to see the rate and the price range.</p>`;
    return;
  }

  const ratio = r.median > 0 ? r.rate / r.median : 0;
  let verdict = { label: 'In line with your tier', kind: 'mid' as 'good' | 'mid' | 'low' };
  if (ratio >= 1.25) verdict = { label: `Above your tier median (${fmtPct(r.median, 1)})`, kind: 'good' };
  else if (ratio < 0.75) verdict = { label: `Below your tier median (${fmtPct(r.median, 1)})`, kind: 'low' };

  const gaugePos = Math.min(ratio / 2, 1) * 100;
  const formatLabel = r.format === 'reel' ? (r.platform === 'youtube' ? 'Short' : 'Reel') : r.format === 'story' ? 'Story set' : r.platform === 'youtube' ? 'Video' : 'Post';

  const storyBase = r.base * 0.35;
  const usageUplift = r.base * 0.25;

  const summary = [
    `Engagement rate: ${fmtPct(r.rate)} (${r.platform}, ${r.tier.label}, tier median ${fmtPct(r.median, 1)})`,
    `Interactions per post: ${fmtNum(r.interactions)} on ${fmtNum(r.followers)} followers`,
    `Estimated reach per ${formatLabel.toLowerCase()}: ${fmtNum(Math.round(r.reach))} (${Math.round(r.reachRate * 100)}%)`,
    `Suggested rate, 1 ${formatLabel.toLowerCase()}: ${fmtMoney(r.low)} – ${fmtMoney(r.high)} (CPM $${fmtNum(r.cpm, 0)})`,
    `With 30-day usage rights: ${fmtMoney(r.low + usageUplift)} – ${fmtMoney(r.high + usageUplift)}`,
    `— calculated at creator-calc-hub.vercel.app`,
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Engagement rate</span><span>${r.tier.label.split(' ')[0]}</span></p>
    <div class="big-num"><span id="er-big">0</span><span class="unit">%</span></div>
    <p class="big-label">${fmtNum(r.interactions)} interactions on ${fmtNum(r.followers)} followers</p>
    <span class="verdict ${verdict.kind === 'low' ? '' : verdict.kind}">${verdict.label}</span>
    <div class="gauge" aria-hidden="true">
      <div class="gauge-track"><div class="gauge-fill ${verdict.kind === 'good' ? 'good' : ''}" style="width:${gaugePos}%"></div></div>
      <div class="gauge-scale"><span>0%</span><span>tier median ${fmtPct(r.median, 1)}</span><span>${fmtPct(r.median * 2, 1)}</span></div>
    </div>
    <div class="kv">
      ${kvRow('Tier', r.tier.label.replace(' (', ' · ').replace(')', ''))}
      ${kvRow('Tier median', fmtPct(r.median, 1))}
      ${kvRow('Interactions / post', fmtNum(r.interactions))}
      ${kvRow('Est. reach per ' + formatLabel.toLowerCase(), fmtNum(Math.round(r.reach)))}
    </div>

    <p class="result-title" style="margin-top:26px"><span>Suggested rate</span><span>1 ${formatLabel.toLowerCase()}</span></p>
    <div class="big-num" style="font-size:clamp(30px,4.4vw,40px)">${fmtMoney(r.low, 'USD', 0)}<span class="unit">– ${fmtMoney(r.high, 'USD', 0)}</span></div>
    <p class="big-label">${fmtMoney(r.low)} to ${fmtMoney(r.high)} · CPM $${fmtNum(r.cpm, 0)} · tier ×${r.mult}</p>

    <table class="cmp">
      <thead><tr><th>Deliverable</th><th class="n">Rate</th></tr></thead>
      <tbody>
        <tr><td>1 × ${formatLabel.toLowerCase()}</td><td class="n">${fmtMoney(r.base, 'USD', 0)}</td></tr>
        <tr><td>3-frame story set</td><td class="n">${fmtMoney(storyBase, 'USD', 0)}</td></tr>
        <tr><td>Add 30-day usage rights</td><td class="n">+${fmtMoney(usageUplift, 'USD', 0)}</td></tr>
        <tr class="best"><td>Bundle: ${formatLabel.toLowerCase()} + stories + usage</td><td class="n">${fmtMoney(r.base + storyBase + usageUplift, 'USD', 0)}</td></tr>
      </tbody>
    </table>

    <div class="actions">
      <button class="btn small" type="button" id="er-copy" data-copy-target="er-summary">Copy summary</button>
      <span id="er-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#er-big'), r.rate, (n) => fmtNum(n, 2));

  bindCopyButtons(output);
}

function syncCpm(): void {
  const niche = ($<HTMLSelectElement>('#niche').value || 'beauty') as string;
  const cpmInput = $<HTMLInputElement>('#cpm');
  cpmInput.value = String(FALLBACK_CPM[niche] ?? 16);
}

function init(): void {
  initChrome();
  restoreForm(form, 'engagement');
  bindNumberFormat(form);
  renderAffiliates('engagement-rate', 'aff-engagement', ['notion', 'beehiiv']);

  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    const target = e.target as HTMLElement;
    if (target.id === 'niche') syncCpm();
    render();
  });
  $('#er-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLInputElement>('#followers').value = '18,400';
    ['likes=820', 'comments=46', 'shares=31', 'saves=95'].forEach((pair) => {
      const [id, v] = pair.split('=');
      $<HTMLInputElement>(`#${id}`).value = v;
    });
    $<HTMLSelectElement>('#niche').value = 'beauty';
    $<HTMLSelectElement>('#format').value = 'post';
    syncCpm();
    render();
  });

  persistForm(form, 'engagement');
  render();
}

init();
