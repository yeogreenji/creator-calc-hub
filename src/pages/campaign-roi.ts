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
  readForm,
  restoreForm,
  setVerdict,
  toNum,
} from '../lib/ui';

const form = $<HTMLFormElement>('#campaign-roi-form');
const output = $('#campaign-roi-result');

function compute() {
  const f = readForm(form);
  const spend = Math.max(toNum(f.spend), 0);
  const revenue = Math.max(toNum(f.revenue), 0);
  const margin = Math.min(Math.max(toNum(f.margin), 0), 100) / 100;
  const orders = Math.max(toNum(f.orders), 0);

  const profit = revenue * margin - spend;
  const roi = spend > 0 ? (profit / spend) * 100 : 0;
  const roas = spend > 0 ? revenue / spend : 0;
  const cpa = orders > 0 ? spend / orders : 0;
  const revenuePerOrder = orders > 0 ? revenue / orders : 0;
  const breakEvenCpa = revenuePerOrder * margin;

  return { spend, revenue, margin, orders, profit, roi, roas, cpa, revenuePerOrder, breakEvenCpa };
}

function render(): void {
  const r = compute();
  if (r.spend <= 0) {
    output.innerHTML = `<p class="result-title">Waiting for a number</p>
      <p class="big-label">Add campaign spend to see whether it paid.</p>`;
    return;
  }

  const verdict = r.profit > 0 ? { label: 'Profitable after margin', kind: 'good' as const }
    : r.profit > -0.1 * r.spend ? { label: 'Break-even', kind: 'mid' as const }
    : { label: 'Lost money on margin', kind: 'low' as const };

  const summary = [
    `Spend ${fmtMoney(r.spend, 'USD', 0)} · revenue ${fmtMoney(r.revenue, 'USD', 0)} · margin ${Math.round(r.margin * 100)}%`,
    `ROAS ${fmtNum(r.roas, 2)}× · ROI ${fmtPct(r.roi, 0)} · profit ${fmtMoney(r.profit, 'USD', 0)}`,
    r.orders > 0 ? `CPA ${fmtMoney(r.cpa)} vs break-even CPA ${fmtMoney(r.breakEvenCpa)}` : 'No order count given',
    '— calculated at creator-calc-hub.vercel.app',
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Profit after margin</span><span>${fmtNum(r.roas, 2)}× ROAS</span></p>
    <div class="big-num"><span id="roi-big">0</span></div>
    <p class="big-label">${fmtMoney(r.revenue, 'USD', 0)} revenue · ${fmtMoney(r.spend, 'USD', 0)} spend · ${Math.round(r.margin * 100)}% margin</p>
    <span class="verdict ${verdict.kind === 'low' ? '' : verdict.kind}" id="roi-verdict"></span>
    <div class="kv">
      ${kvRow('Revenue', fmtMoney(r.revenue, 'USD', 0))}
      ${kvRow('Spend', fmtMoney(r.spend, 'USD', 0))}
      ${kvRow('ROAS', fmtNum(r.roas, 2) + '×')}
      ${kvRow('ROI', fmtPct(r.roi, 0))}
      ${r.orders > 0 ? kvRow('Cost per order', fmtMoney(r.cpa)) : ''}
      ${r.orders > 0 ? kvRow('Break-even CPA', fmtMoney(r.breakEvenCpa), 'total') : ''}
    </div>

    <table class="cmp">
      <thead><tr><th>Scenario</th><th class="n">Profit</th></tr></thead>
      <tbody>
        <tr><td>As entered</td><td class="n">${fmtMoney(r.profit, 'USD', 0)}</td></tr>
        <tr><td>Revenue −20%</td><td class="n">${fmtMoney(r.revenue * 0.8 * r.margin - r.spend, 'USD', 0)}</td></tr>
        <tr><td>Spend +20%</td><td class="n">${fmtMoney(r.revenue * r.margin - r.spend * 1.2, 'USD', 0)}</td></tr>
        <tr class="best"><td>Revenue +20%</td><td class="n">${fmtMoney(r.revenue * 1.2 * r.margin - r.spend, 'USD', 0)}</td></tr>
      </tbody>
    </table>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="roi-summary">Copy summary</button>
      <span id="roi-summary" hidden>${summary}</span>
    </div>
  `;

  setVerdict($('#roi-verdict'), verdict.label, verdict.kind);
  countUp($('#roi-big'), r.profit, (n) => fmtMoney(n, 'USD', 0));
  bindCopyButtons(output);
}

function init(): void {
  initChrome();
  restoreForm(form, 'campaign-roi');
  bindNumberFormat(form);
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  $('#roi-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLInputElement>('#spend').value = '1,450';
    $<HTMLInputElement>('#revenue').value = '4,200';
    $<HTMLInputElement>('#margin').value = '65';
    $<HTMLInputElement>('#orders').value = '60';
    render();
  });
  persistForm(form, 'campaign-roi');
  render();
}

init();
