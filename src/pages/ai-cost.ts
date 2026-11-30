import '../styles.css';
import {
  $,
  bindCopyButtons,
  bindNumberFormat,
  countUp,
  fmtCompact,
  fmtMoney,
  fmtNum,
  initChrome,
  kvRow,
  persistForm,
  readForm,
  restoreForm,
  toNum,
  clamp,
} from '../lib/ui';
import { MODELS, PRICES_VERIFIED, costPerCall, modelById } from '../config/models';
import { renderAffiliates } from '../lib/affiliates';

const form = $<HTMLFormElement>('#ai-form');
const output = $('#ai-result');
const note = $('#model-note');

function workload() {
  const f = readForm(form);
  const model = modelById(f.model || 'gpt-6.2-sol');
  const tokensIn = Math.max(toNum(f.tokensIn), 0);
  const tokensOut = Math.max(toNum(f.tokensOut), 0);
  const calls = Math.max(toNum(f.calls), 0);
  const cached = clamp(toNum(f.cached), 0, 100) / 100;
  return { model, tokensIn, tokensOut, calls, cached };
}

function priceTable(tokensIn: number, tokensOut: number, calls: number, cached: number) {
  return MODELS.map((m) => {
    const per = costPerCall(m, tokensIn, tokensOut, cached);
    return { m, per, month: per * calls };
  }).sort((a, b) => a.month - b.month);
}

function render(): void {
  const { model, tokensIn, tokensOut, calls, cached } = workload();
  const perCall = costPerCall(model, tokensIn, tokensOut, cached);
  const monthly = perCall * calls;
  const table = priceTable(tokensIn, tokensOut, calls, cached);
  const rank = table.findIndex((r) => r.m.id === model.id) + 1;
  const cheapest = table[0];
  const dearest = table[table.length - 1];

  note.textContent = model.note
    ? `${model.note}.`
    : model.cachedInput
      ? `Cached input at $${fmtNum(model.cachedInput, 3)} per 1M tokens.`
      : '';

  const rows = table
    .map((r, i) => {
      const isSelected = r.m.id === model.id;
      return `<tr class="${i === 0 ? 'best' : ''}">
        <td><span class="model">${isSelected ? '<span aria-hidden="true">▸ </span>' : ''}${r.m.name}</span><span class="prov">${r.m.vendor}${i === 0 ? ' · cheapest' : ''}</span></td>
        <td class="n">${fmtMoney(r.per, 'USD', r.per < 0.01 ? 5 : 3)}</td>
        <td class="n">${fmtMoney(r.month, 'USD', r.month >= 100 ? 0 : 2)}</td>
      </tr>`;
    })
    .join('');

  const saving = monthly - cheapest.month;
  const summary = [
    `AI API estimate — ${model.name} (${model.vendor})`,
    `Workload: ${fmtNum(tokensIn)} input + ${fmtNum(tokensOut)} output tokens per call, ${fmtNum(calls)} calls/month, ${Math.round(cached * 100)}% cached input`,
    `Per call: ${fmtMoney(perCall, 'USD', perCall < 0.01 ? 5 : 4)}`,
    `Per 1,000 calls: ${fmtMoney(perCall * 1000)}`,
    `Per month: ${fmtMoney(monthly)}`,
    `Per year: ${fmtMoney(monthly * 12)}`,
    `Rank: ${rank} of ${table.length} on price for this workload`,
    `— prices verified ${PRICES_VERIFIED} at creator-calc-hub.vercel.app`,
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Monthly cost</span><span>${model.vendor}</span></p>
    <div class="big-num">$<span id="ai-big">0</span></div>
    <p class="big-label">${model.name} · ${fmtNum(calls)} calls · ${fmtNum(tokensIn)} in / ${fmtNum(tokensOut)} out tokens</p>

    <div class="kv">
      ${kvRow('Per call', fmtMoney(perCall, 'USD', perCall < 0.01 ? 5 : 4))}
      ${kvRow('Per 1,000 calls', fmtMoney(perCall * 1000, 'USD', 2))}
      ${kvRow('Per year', fmtMoney(monthly * 12, 'USD', 0))}
      ${kvRow('Input / output split', `${Math.round((tokensIn / Math.max(tokensIn + tokensOut, 1)) * 100)} / ${Math.round((tokensOut / Math.max(tokensIn + tokensOut, 1)) * 100)}%`)}
      ${kvRow('Price rank', `#${rank} of ${table.length}`)}
      ${kvRow('Cheapest here', `${cheapest.m.name} · ${fmtMoney(cheapest.month, 'USD', 2)}/mo`, 'total')}
    </div>

    ${
      saving > 0.5
        ? `<p class="aff-disc" style="margin:12px 0 0">Switching this workload to ${cheapest.m.name} would save ${fmtMoney(saving, 'USD', 0)} a month — check quality on real inputs before you do.</p>`
        : `<p class="aff-disc" style="margin:12px 0 0">You are already on the cheapest model in the table for this workload.</p>`
    }

    <p class="result-title" style="margin-top:26px"><span>All models, same workload</span><span>USD</span></p>
    <table class="cmp">
      <thead><tr><th>Model</th><th class="n">/call</th><th class="n">/month</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="aff-disc" style="margin-top:10px">List prices per 1M tokens, verified ${PRICES_VERIFIED}. Batch tiers, long-context tiers and reasoning tokens are not included. Spread: ${fmtCompact(dearest.month, 'USD')} at the top of the table.</p>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="ai-summary">Copy summary</button>
      <span id="ai-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#ai-big'), monthly, (n) => (monthly >= 100 ? fmtNum(n, 0) : fmtNum(n, 2)));
  bindCopyButtons(output);
}

function init(): void {
  initChrome();
  restoreForm(form, 'ai-cost');
  bindNumberFormat(form);
  renderAffiliates('ai-api-cost', 'aff-ai', ['openrouter', 'vercel']);

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  $('#ai-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLSelectElement>('#model').value = 'gpt-6.2-sol';
    $<HTMLInputElement>('#tokens-in').value = '1,200';
    $<HTMLInputElement>('#tokens-out').value = '400';
    $<HTMLInputElement>('#calls').value = '5,000';
    $<HTMLInputElement>('#cached').value = '0';
    render();
  });

  persistForm(form, 'ai-cost');
  render();
}

init();
