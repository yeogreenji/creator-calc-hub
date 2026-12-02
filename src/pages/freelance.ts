import '../styles.css';
import {
  $,
  barRow,
  bindCopyButtons,
  bindNumberFormat,
  clamp,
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
import { renderAffiliates } from '../lib/affiliates';
import { renderDeliverable, type QuoteSpec } from '../lib/quote';

const form = $<HTMLFormElement>('#fl-form');
const output = $('#fl-result');

function compute() {
  const f = readForm(form);
  const currency = (f.currency || 'USD') as string;
  const takeHome = Math.max(toNum(f.takehome), 0);
  const hours = Math.max(toNum(f.hours, 24), 1);
  const weeks = clamp(toNum(f.weeks, 46), 1, 52);
  const expenses = Math.max(toNum(f.expenses), 0);
  const taxPct = clamp(toNum(f.tax, 28), 0, 70);
  const feePct = clamp(toNum(f.fee, 0), 0, 50);
  const projectHours = Math.max(toNum(f.project, 20), 1);

  const tax = taxPct / 100;
  const fee = feePct / 100;
  const grossRevenue = (takeHome + expenses) / ((1 - tax) * (1 - fee || 1));
  const billableTotal = hours * weeks;
  const rate = grossRevenue / billableTotal;
  const dayRate = rate * 8;
  const projectPrice = rate * projectHours;
  const projectPriceBuffered = projectPrice * 1.2;

  const feeAmount = grossRevenue * fee;
  const afterFee = grossRevenue - feeAmount;
  const taxAmount = afterFee * tax;
  const netAfterTax = afterFee - taxAmount;
  const check = netAfterTax - expenses;

  return {
    currency, takeHome, hours, weeks, expenses, taxPct, feePct, projectHours,
    tax, fee, grossRevenue, billableTotal, rate, dayRate, projectPrice, projectPriceBuffered,
    feeAmount, taxAmount, check,
  };
}


function buildSpec(r: ReturnType<typeof compute>): QuoteSpec {
  const c = r.currency;
  const m = (n: number, d?: number) => fmtMoney(n, c, d);
  const project = Math.round(r.projectPrice);
  const buffer = Math.round(r.projectPrice * 0.2);

  return {
    tool: 'freelance',
    title: `${r.projectHours}-hour project — fixed price`,
    subtitle: `Priced at ${m(r.rate, r.rate >= 100 ? 0 : 2)} an hour, from ${r.hours} billable hours a week across ${r.weeks} weeks`,
    groups: [
      {
        label: '',
        lines: [
          {
            name: r.projectHours + ' hours of [project name]',
            detail: '[What is delivered, and what is explicitly not in scope]',
            amount: m(project, 0),
          },
          {
            name: 'Scope buffer',
            detail: 'The extra rounds and small changes every real project grows; unused, it is not invoiced',
            amount: m(buffer, 0),
          },
        ],
      },
    ],
    total: {
      label: 'Quote total',
      amount: m(project + buffer, 0),
      note: `If the work lands inside ${r.projectHours} hours the invoice is ${m(project, 0)} — the buffer is only charged when the scope uses it.`,
    },
    includes: [
      'Kick-off call and a written brief within three business days',
      'One revision round on the delivered work',
      'Working files handed over on final payment',
      'A short handover note so someone else can pick it up',
    ],
    terms: [
      'Payment: 50% deposit to start, balance on delivery',
      'Net 15 from the invoice date; late fee 1.5% a month after that',
      'Hours past the agreed scope are billed at ' + m(r.rate, r.rate >= 100 ? 0 : 2) + ' an hour, agreed before they are worked',
      'Cancellation after the brief is billed at the hours worked',
      'Quote valid 14 days from the date above',
    ],
    emailSubject: '[Project] — proposal and price',
    emailBody: [
      'Thanks for the brief — here is the number up front: **' + m(project + buffer, 0) + '** for ' + r.projectHours + ' hours of [project], including one revision round.',
      'That works out at ' + m(r.rate, r.rate >= 100 ? 0 : 2) + ' an hour. It covers [what the work includes], the files, and the handover note.',
      'To hold that price I need a kick-off call, a written brief, and feedback in one round. Anything past that is billed at the hourly rate, agreed before I start.',
      'I can start [month]. Say the word and I will send the schedule and the deposit invoice.',
    ],
    footnote: 'The rate above comes from the income you want to keep, the hours you can actually bill, and the weeks you work — not from a market average.',
  };
}

function render(): void {
  const r = compute();
  const c = r.currency;
  const m = (n: number, d?: number) => fmtMoney(n, c, d);

  // Keep each currency's own rounding: whole units for big numbers.
  const sens = [18, 24, 30, 35].map((h) => {
    const rateAt = r.grossRevenue / (h * r.weeks);
    return `<tr class="${h === Math.round(r.hours) ? 'best' : ''}">
      <td>${h} billable h/week</td>
      <td class="n">${m(rateAt, rateAt >= 100 ? 0 : 2)}</td>
      <td class="n">${m(rateAt * 8, 0)}</td>
    </tr>`;
  }).join('');

  const summary = [
    `Freelance rate — target ${m(r.takeHome, 0)} take-home`,
    `Hourly: ${m(r.rate, r.rate >= 100 ? 0 : 2)}`,
    `Day (8h): ${m(r.dayRate, 0)}`,
    `${r.projectHours}h project: ${m(r.projectPrice, 0)} (quote ${m(r.projectPriceBuffered, 0)} with a 20% scope buffer)`,
    `Must invoice: ${m(r.grossRevenue, 0)}/year over ${fmtNum(r.billableTotal)} billable hours`,
    `Tax ${r.taxPct}%: ${m(r.taxAmount, 0)} · fees ${r.feePct}%: ${m(r.feeAmount, 0)} · expenses ${m(r.expenses, 0)}`,
    `— calculated at creator-calc-hub.vercel.app`,
  ].join('\n');

  output.innerHTML = `
    <p class="result-title"><span>Your hourly rate</span><span>${r.hours} h/week · ${r.weeks} weeks</span></p>
    <div class="big-num"><span id="fl-big">0</span></div>
    <p class="big-label">${m(r.dayRate, 0)} per day · ${m(r.projectPrice, 0)} for a ${r.projectHours}-hour project</p>

    <div class="kv">
      ${kvRow('Quote this project at', m(r.projectPriceBuffered, 0) + ' <span style="color:var(--muted);font-size:11px">+20% buffer</span>')}
      ${kvRow('Invoice per year', m(r.grossRevenue, 0))}
      ${kvRow('Billable hours per year', fmtNum(r.billableTotal))}
      ${kvRow('Income tax + social', m(r.taxAmount, 0))}
      ${kvRow('Platform / agency fee', m(r.feeAmount, 0))}
      ${kvRow('Business expenses', m(r.expenses, 0))}
      ${kvRow('Take-home check', m(r.check, 0), 'total')}
    </div>

    <p class="result-title" style="margin-top:26px"><span>Where every ${m(100, 0)} invoiced goes</span><span>take-home ${fmtNum(r.takeHome / Math.max(r.grossRevenue, 1) * 100, 0)}%</span></p>
    <div class="bars" aria-hidden="true">
      ${barRow('Take-home', `${fmtNum(r.takeHome / Math.max(r.grossRevenue, 1) * 100, 0)}%`, r.takeHome / Math.max(r.grossRevenue, 1), 'var(--good)')}
      ${barRow('Tax', `${fmtNum(r.taxAmount / Math.max(r.grossRevenue, 1) * 100, 0)}%`, r.taxAmount / Math.max(r.grossRevenue, 1), 'var(--accent)')}
      ${barRow('Fees', `${fmtNum(r.feeAmount / Math.max(r.grossRevenue, 1) * 100, 0)}%`, r.feeAmount / Math.max(r.grossRevenue, 1), 'var(--ink-2)')}
      ${barRow('Expenses', `${fmtNum(r.expenses / Math.max(r.grossRevenue, 1) * 100, 0)}%`, r.expenses / Math.max(r.grossRevenue, 1), 'var(--muted)')}
    </div>

    <p class="result-title" style="margin-top:22px"><span>If you bill more hours</span><span>rate falls</span></p>
    <table class="cmp">
      <thead><tr><th>Scenario</th><th class="n">Hourly</th><th class="n">Day</th></tr></thead>
      <tbody>${sens}</tbody>
    </table>
    <p class="aff-disc" style="margin-top:10px">More billable hours only help if the work is actually there. Use the row you can sustain in a bad month, not a good one.</p>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="fl-summary">Copy summary</button>
      <span id="fl-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#fl-big'), r.rate, (n) => fmtMoney(n, c, r.rate >= 100 ? 0 : 2));
  bindCopyButtons(output);
  renderDeliverable(document.getElementById('deliverable-freelance-rate'), buildSpec(r));
}

function init(): void {
  initChrome();
  restoreForm(form, 'freelance');
  bindNumberFormat(form);
  renderAffiliates('freelance-rate', 'aff-fl', ['wave', 'wise']);

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  $('#fl-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLSelectElement>('#currency').value = 'USD';
    $<HTMLInputElement>('#takehome').value = '72,000';
    $<HTMLInputElement>('#hours').value = '24';
    $<HTMLInputElement>('#weeks').value = '46';
    $<HTMLInputElement>('#expenses').value = '9,000';
    $<HTMLInputElement>('#tax').value = '28';
    $<HTMLInputElement>('#fee').value = '0';
    $<HTMLInputElement>('#project').value = '20';
    render();
  });

  persistForm(form, 'freelance');
  render();
}

init();
