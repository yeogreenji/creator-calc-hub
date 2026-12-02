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


function buildSpec(r: ReturnType<typeof compute>, placementLabel: string, nicheLabel: string): QuoteSpec {
  const money = (n: number) => fmtMoney(n, 'USD', 0);
  const target = Math.max(Math.round(r.rate / 5) * 5, 5);
  const floor = Math.round((r.rate * 0.75) / 5) * 5;
  const fourPack = Math.round((r.base * 3.6) / 5) * 5;
  const opens = Math.round(r.opens);
  const placementName =
    placementLabel === 'Primary' ? 'Primary slot, above the fold'
      : placementLabel === 'Secondary' ? 'Secondary section'
      : 'Classified text line';
  const placementShort =
    placementLabel === 'Primary' ? 'primary slot'
      : placementLabel === 'Secondary' ? 'secondary section'
      : 'classified line';

  return {
    tool: 'newsletter',
    title: `Newsletter sponsorship — ${placementShort}`,
    subtitle: `${fmtNum(r.list)} subscribers · ${r.open}% open rate · about ${fmtNum(opens)} readers per issue`,
    groups: [
      {
        label: '',
        lines: [
          {
            name: `${placementName} — one send`,
            detail: `${fmtNum(opens)} opens · CPM $${fmtNum(r.cpm)} · ${nicheLabel}`,
            amount: money(target),
          },
        ],
      },
      {
        label: 'Also available',
        lines: [
          {
            name: 'Four issues, same slot',
            detail: 'Four consecutive issues, 10% below four single sends',
            amount: money(fourPack),
            muted: true,
          },
          {
            name: 'Secondary section — one send',
            detail: 'Below the main story, same terms',
            amount: money(Math.round((r.base * 0.45) / 5) * 5),
            muted: true,
          },
        ],
      },
    ],
    total: {
      label: 'Quote total — one send',
      amount: money(target),
      note: `Floor ${money(floor)} — below that the slot costs more in reader trust than it pays.`,
    },
    includes: [
      'One slot in the agreed position, above or below the main story',
      'A 60–90 word blurb written by me, approved by you before send',
      'One tracked link with UTM tags set up for you',
      'Open and click numbers for that issue within 48 hours of sending',
    ],
    terms: [
      'Payment: 100% upfront on a first campaign, net 15 after that',
      'Send date is held once payment clears; one reschedule allowed',
      'No category exclusivity unless it is priced as a separate line',
      'Quote valid 14 days from the date above',
    ],
    emailSubject: `[Product] in front of ${fmtNum(opens)} readers — ${money(target)} a send`,
    emailBody: [
      `I write [newsletter name] for [who reads it]. ${fmtNum(r.list)} subscribers at a ${r.open}% open rate — about **${fmtNum(opens)} people read each issue**, and that is the number I price on rather than the list size.`,
      `I would like to put [product] in the ${placementName.toLowerCase()} of one issue. The angle: [one sentence on why your readers would act on it this month].`,
      `One send is **${money(target)}**; four consecutive issues are ${money(fourPack)}. The last sponsor link clicked through at [X]% among ${fmtNum(opens)} readers.`,
      'Shall I hold [month] for you?',
    ],
    footnote: `${fmtNum(opens)} opens × CPM $${fmtNum(r.cpm)} × ${r.niche.toFixed(2)} audience factor — every figure here moves when the inputs above do.`,
  };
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

    <table class="cmp" style="margin-top:22px">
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

  const placementSelect = $<HTMLSelectElement>('#placement');
  const placementLabel = placementSelect.options[placementSelect.selectedIndex]?.textContent?.split(' — ')[0] ?? 'Primary slot';
  const nicheSelect = $<HTMLSelectElement>('#niche');
  const nicheLabel = nicheSelect.options[nicheSelect.selectedIndex]?.textContent ?? '';
  renderDeliverable(document.getElementById('deliverable-newsletter-rate'), buildSpec(r, placementLabel, nicheLabel));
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
