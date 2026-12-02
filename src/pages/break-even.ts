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

const form = $<HTMLFormElement>('#break-even-form');
const output = $('#break-even-result');

function compute() {
  const f = readForm(form);
  const price = Math.max(toNum(f.price), 0);
  const fee = Math.min(Math.max(toNum(f.fee), 0), 90) / 100;
  const fixed = Math.max(toNum(f.fixed), 0);
  const unit = Math.max(toNum(f.unit), 0);
  const sales = Math.max(toNum(f.sales), 0);
  const hours = Math.max(toNum(f.hours), 0);

  const net = price * (1 - fee) - unit;
  const units = net > 0 ? fixed / net : Infinity;
  const months = sales > 0 && Number.isFinite(units) ? units / sales : Infinity;
  const monthlyContribution = net * sales;
  const monthlyProfit = monthlyContribution - (months > 0 && months <= 1 ? fixed : 0);
  const annualProfit = Number.isFinite(months)
    ? Math.max(0, (sales * 12 - units)) * net
    : 0;
  const hourly = hours > 0 ? annualProfit / (hours || 1) : 0;

  return { price, fee, fixed, unit, sales, hours, net, units, months, monthlyContribution, monthlyProfit, annualProfit, hourly };
}

function render(): void {
  const r = compute();
  if (r.price <= 0) {
    output.innerHTML = `<p class="result-title">Waiting for a number</p>
      <p class="big-label">Add a price to see what one sale contributes.</p>`;
    return;
  }
  if (r.net <= 0) {
    output.innerHTML = `<p class="result-title">Every sale loses money</p>
      <p class="big-label">Fees and per-unit cost eat the whole price. Raise the price or cut the fee.</p>`;
    return;
  }

  const units = Math.ceil(r.units);
  const months = Number.isFinite(r.months) ? Math.ceil(r.months * 10) / 10 : null;

  const summary = [
    `Price ${fmtMoney(r.price)} · fee ${Math.round(r.fee * 100)}% · per sale ${fmtMoney(r.net)}`,
    `Break-even at ${fmtNum(units)} sales${months ? ` (~${months} months at ${fmtNum(r.sales)}/month)` : ''}`,
    `Effective hourly in year one: ${fmtMoney(r.hourly)}`,
    '— calculated at creator-calc-hub.vercel.app',
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Break-even</span><span>copies</span></p>
    <div class="big-num"><span id="be-big">0</span></div>
    <p class="big-label">${months ? `about ${months} months at ${fmtNum(r.sales)} sales a month` : 'no sales figure given'}</p>
    <div class="kv">
      ${kvRow('Per sale after fees', fmtMoney(r.net))}
      ${kvRow('Fixed costs', fmtMoney(r.fixed, 'USD', 0))}
      ${kvRow('Sales to break even', fmtNum(units))}
      ${months ? kvRow('Months to break even', fmtNum(months, 1)) : ''}
      ${kvRow('Effective hourly (year 1)', fmtMoney(r.hourly))}
    </div>

    <table class="cmp">
      <thead><tr><th>Monthly sales</th><th class="n">Year-one profit</th></tr></thead>
      <tbody>
        ${[0.5, 1, 2, 4].map((mult) => {
          const s = Math.max(1, Math.round(r.sales * mult));
          const yearOne = Math.max(0, s * 12 - r.units) * r.net;
          return `<tr><td>${fmtNum(s)} / month</td><td class="n">${fmtMoney(yearOne, 'USD', 0)}</td></tr>`;
        }).join('')}
        <tr class="best"><td>Effective hourly at ${fmtNum(r.sales)} / month</td><td class="n">${fmtMoney(r.hourly)}</td></tr>
      </tbody>
    </table>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="be-summary">Copy summary</button>
      <span id="be-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#be-big'), units, (n) => fmtNum(Math.round(n)));
  bindCopyButtons(output);
}

function init(): void {
  initChrome();
  restoreForm(form, 'break-even');
  bindNumberFormat(form);
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  $('#be-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLInputElement>('#price').value = '12';
    $<HTMLInputElement>('#fee').value = '13';
    $<HTMLInputElement>('#fixed').value = '600';
    $<HTMLInputElement>('#unit').value = '0.6';
    $<HTMLInputElement>('#sales').value = '25';
    $<HTMLInputElement>('#hours').value = '40';
    render();
  });
  persistForm(form, 'break-even');
  render();
}

init();
