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

/** What each checkout takes, as of December 2026. Percentages exclude processing unless noted. */
const CHANNELS: Record<string, { pct: number; flat: number; label: string }> = {
  gumroad: { pct: 13, flat: 0.3, label: 'Gumroad' },
  stripe: { pct: 2.9, flat: 0.3, label: 'Stripe' },
  paypal: { pct: 3.49, flat: 0.49, label: 'PayPal' },
  lemonsqueezy: { pct: 5, flat: 0.5, label: 'Lemon Squeezy' },
  custom: { pct: 13, flat: 0.3, label: 'Custom' },
};

const form = $<HTMLFormElement>('#payout-fees-form');
const output = $('#payout-fees-result');

function compute() {
  const f = readForm(form);
  const price = Math.max(toNum(f.price), 0);
  const pct = Math.min(Math.max(toNum(f.pct), 0), 90) / 100;
  const flat = Math.max(toNum(f.flat), 0);
  const sales = Math.max(toNum(f.sales), 0);
  const fx = Math.min(Math.max(toNum(f.fx), 0), 20) / 100;
  const channel = f.channel || 'gumroad';

  const fees = price * pct + flat;
  const afterFees = Math.max(price - fees, 0);
  const net = afterFees * (1 - fx);
  const feeShare = price > 0 ? (fees + (afterFees - net)) / price : 0;
  const monthlyGross = price * sales;
  const monthlyNet = net * sales;

  return { price, pct, flat, sales, fx, channel, fees, afterFees, net, feeShare, monthlyGross, monthlyNet };
}

function render(): void {
  const r = compute();
  if (r.price <= 0) {
    output.innerHTML = `<p class="result-title">Waiting for a number</p>
      <p class="big-label">Add a sale price.</p>`;
    return;
  }

  const label = CHANNELS[r.channel]?.label ?? 'Custom';
  const summary = [
    `${label}: ${fmtMoney(r.price)} sale → ${fmtMoney(r.net)} net (${Math.round(r.feeShare * 100)}% in fees and conversion)`,
    `${fmtNum(r.sales)} sales a month → ${fmtMoney(r.monthlyGross, 'USD', 0)} gross, ${fmtMoney(r.monthlyNet, 'USD', 0)} net`,
    '— calculated at creator-calc-hub.vercel.app',
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Net per sale</span><span>${label}</span></p>
    <div class="big-num"><span id="pf-big">0</span></div>
    <p class="big-label">${fmtMoney(r.fees)} in platform fees · ${Math.round(r.feeShare * 100)}% of the price gone</p>
    <div class="kv">
      ${kvRow('Price', fmtMoney(r.price))}
      ${kvRow('Platform + processing', fmtMoney(r.fees))}
      ${kvRow('After conversion', fmtMoney(r.net), 'total')}
      ${kvRow('Monthly gross', fmtMoney(r.monthlyGross, 'USD', 0))}
      ${kvRow('Monthly net', fmtMoney(r.monthlyNet, 'USD', 0))}
    </div>

    <table class="cmp">
      <thead><tr><th>Price</th><th class="n">Net per sale</th></tr></thead>
      <tbody>
        ${[0.75, 1, 1.25, 1.5].map((mult) => {
          const p = r.price * mult;
          const net = Math.max(p - (p * r.pct + r.flat), 0) * (1 - r.fx);
          return `<tr${mult === 1 ? ' class="best"' : ''}><td>${fmtMoney(p)}</td><td class="n">${fmtMoney(net)}</td></tr>`;
        }).join('')}
      </tbody>
    </table>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="pf-summary">Copy summary</button>
      <span id="pf-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#pf-big'), r.net, (n) => fmtMoney(n));
  bindCopyButtons(output);
}

function syncChannel(): void {
  const channel = $<HTMLSelectElement>('#channel').value || 'gumroad';
  const preset = CHANNELS[channel];
  if (!preset) return;
  $<HTMLInputElement>('#pct').value = String(preset.pct);
  $<HTMLInputElement>('#flat').value = String(preset.flat);
}

function init(): void {
  initChrome();
  restoreForm(form, 'payout-fees');
  bindNumberFormat(form);
  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    const target = e.target as HTMLElement;
    if (target.id === 'channel') syncChannel();
    render();
  });
  $('#pf-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLInputElement>('#price').value = '12';
    $<HTMLSelectElement>('#channel').value = 'gumroad';
    syncChannel();
    $<HTMLInputElement>('#sales').value = '40';
    $<HTMLInputElement>('#fx').value = '1.5';
    render();
  });
  persistForm(form, 'payout-fees');
  render();
}

init();
