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

const form = $<HTMLFormElement>('#newsletter-rate-form');
const output = $('#newsletter-rate-result');

function compute() {
  const f = readForm(form);
  const list = Math.max(toNum(f.list), 0);
  const open = Math.max(toNum(f.open), 0);
  const placement = toNum(f.placement, 1);
  const click = Math.max(toNum(f.click), 0);
  const cpm = Math.max(toNum(f.cpm), 0);
  const niche = toNum(f.niche, 1);

  const opens = list * (open / 100);
  const base = (opens / 1000) * cpm * niche;
  const rate = base * placement;
  const clicks = opens * (click / 100);
  const costPerClick = clicks > 0 ? rate / clicks : 0;

  return { list, open, opens, placement, click, cpm, niche, base, rate, clicks, costPerClick };
}

function render(): void {
  const r = compute();
  if (r.list <= 0 || r.open <= 0) {
    output.innerHTML = `<p class="result-title">Waiting for a number</p>
      <p class="big-label">Add your list size and open rate.</p>`;
    return;
  }

  const floor = Math.round((r.rate * 0.75) / 5) * 5;
  const target = Math.max(Math.round(r.rate / 5) * 5, 5);

  const summary = [
    `Newsletter slot: ${fmtMoney(target, 'USD', 0)} (floor ${fmtMoney(floor, 'USD', 0)})`,
    `Reach: ${fmtNum(Math.round(r.opens))} opens from ${fmtNum(r.list)} subscribers at ${r.open}%`,
    `Cost per click to the sponsor at ${r.click}% CTR: ${fmtMoney(r.costPerClick)}`,
    '— calculated at creator-calc-hub.vercel.app',
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Primary slot</span><span>per send</span></p>
    <div class="big-num"><span id="nr-big">0</span></div>
    <p class="big-label">${fmtNum(Math.round(r.opens))} opens per issue · floor ${fmtMoney(floor, 'USD', 0)}</p>
    <div class="kv">
      ${kvRow('Subscribers', fmtNum(r.list))}
      ${kvRow('Opens per issue', fmtNum(Math.round(r.opens)))}
      ${kvRow('CPM (per 1,000 opens)', fmtMoney(r.cpm, 'USD', 0))}
      ${kvRow('Clicks per issue', fmtNum(Math.round(r.clicks), 1))}
      ${kvRow('Cost per click', fmtMoney(r.costPerClick))}
    </div>

    <p class="result-title" style="margin-top:26px"><span>Placements</span><span>per issue</span></p>
    <table class="cmp">
      <thead><tr><th>Placement</th><th class="n">Rate</th></tr></thead>
      <tbody>
        <tr><td>Primary, above the fold</td><td class="n">${fmtMoney(r.base, 'USD', 0)}</td></tr>
        <tr><td>Secondary section</td><td class="n">${fmtMoney(r.base * 0.45, 'USD', 0)}</td></tr>
        <tr><td>Classified / text line</td><td class="n">${fmtMoney(r.base * 0.25, 'USD', 0)}</td></tr>
        <tr class="best"><td>Four-issue package (primary)</td><td class="n">${fmtMoney(r.base * 3.6, 'USD', 0)}</td></tr>
      </tbody>
    </table>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="nr-summary">Copy summary</button>
      <span id="nr-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#nr-big'), target, (n) => fmtMoney(n, 'USD', 0));
  bindCopyButtons(output);
}

function init(): void {
  initChrome();
  restoreForm(form, 'newsletter-rate');
  bindNumberFormat(form);
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  $('#nr-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLInputElement>('#list').value = '9,400';
    $<HTMLInputElement>('#open').value = '48';
    $<HTMLInputElement>('#click').value = '4.2';
    $<HTMLInputElement>('#cpm').value = '35';
    render();
  });
  persistForm(form, 'newsletter-rate');
  render();
}

init();
