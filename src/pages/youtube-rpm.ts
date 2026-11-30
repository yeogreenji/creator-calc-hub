import '../styles.css';
import {
  $,
  barRow,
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
  toNum,
} from '../lib/ui';
import { NICHE_RPM, SHORTS_RPM_DEFAULT } from '../config/benchmarks';
import { renderAffiliates } from '../lib/affiliates';

const RPM_DEFAULT = Object.fromEntries(NICHE_RPM.map((n) => [n.id, n.rpm])) as Record<string, number>;

const form = $<HTMLFormElement>('#yt-form');
const output = $('#yt-result');

function compute() {
  const f = readForm(form);
  const niche = f.niche || 'tech';
  const views = Math.max(toNum(f.views), 0);
  const rpm = Math.max(toNum(f.rpm), 0);
  const shorts = Math.max(toNum(f.shorts), 0);
  const shortsRpm = Math.max(toNum(f.shortsRpm), 0);
  const uploads = Math.max(toNum(f.uploads, 1), 1);
  const target = Math.max(toNum(f.target), 0);

  const longRev = (views / 1000) * rpm;
  const shortRev = (shorts / 1000) * shortsRpm;
  const total = longRev + shortRev;
  const allViews = views + shorts;
  const blended = allViews > 0 ? (total / allViews) * 1000 : 0;

  // Views needed at the current RPM mix (in the same long-form/Shorts ratio) to hit the target.
  const longShare = allViews > 0 ? views / allViews : 1;
  const revPerView = allViews > 0 ? total / allViews : 0;
  const viewsForTarget = revPerView > 0 ? target / revPerView : 0;
  const longViewsForTarget = viewsForTarget * longShare;

  // Alternative: target purely on long-form at this RPM.
  const longOnlyViews = rpm > 0 ? (target / rpm) * 1000 : 0;

  return {
    niche, views, rpm, shorts, shortsRpm, uploads, target,
    longRev, shortRev, total, blended, allViews,
    perVideo: longRev / uploads,
    viewsForTarget, longViewsForTarget, longOnlyViews,
  };
}

function render(): void {
  const r = compute();
  const median = RPM_DEFAULT[r.niche] ?? 7;

  const summary = [
    `YouTube ad revenue estimate`,
    `Long-form: ${fmtNum(r.views)} views × $${fmtNum(r.rpm, 2)} RPM = ${fmtMoney(r.longRev)}/month`,
    `Shorts: ${fmtNum(r.shorts)} views × $${fmtNum(r.shortsRpm, 2)} RPM = ${fmtMoney(r.shortRev)}/month`,
    `Total: ${fmtMoney(r.total)}/month · ${fmtMoney(r.total * 12)}/year`,
    `Blended RPM: $${fmtNum(r.blended, 2)} per 1,000 views across both formats`,
    `Views needed for ${fmtMoney(r.target, 'USD', 0)}/month: ${fmtNum(Math.round(r.viewsForTarget))} total`,
    `— calculated at creator-calc-hub.vercel.app`,
  ].join('\n');

  const maxBar = Math.max(r.longRev, r.shortRev, 0.01);

  const sens = [-0.2, -0.1, 0, 0.1, 0.2]
    .map((d) => {
      const rev = (r.views / 1000) * r.rpm * (1 + d);
      return `<tr class="${d === 0 ? 'best' : ''}">
        <td>${d === 0 ? 'Current RPM' : `${d > 0 ? '+' : ''}${Math.round(d * 100)}% RPM`}</td>
        <td class="n">$${fmtNum(r.rpm * (1 + d), 2)}</td>
        <td class="n">${fmtMoney(rev + r.shortRev, 'USD', 0)}</td>
      </tr>`;
    })
    .join('');

  output.innerHTML = `
    <p class="result-title"><span>Monthly ad revenue</span><span>${fmtNum(r.allViews)} views</span></p>
    <div class="big-num" id="yt-big">$0</div>
    <p class="big-label">${fmtMoney(r.total * 12, 'USD', 0)} a year · blended $${fmtNum(r.blended, 2)} RPM</p>

    <div class="bars" aria-hidden="true">
      ${barRow('Long-form', fmtMoney(r.longRev, 'USD', 0), r.longRev / maxBar, 'var(--accent)')}
      ${barRow('Shorts', fmtMoney(r.shortRev, 'USD', 0), r.shortRev / maxBar, 'var(--ink-2)')}
    </div>

    <div class="kv" style="margin-top:20px">
      ${kvRow('Long-form', `${fmtNum(r.views)} views · $${fmtNum(r.rpm, 2)} RPM`)}
      ${kvRow('Shorts', `${fmtNum(r.shorts)} views · $${fmtNum(r.shortsRpm, 2)} RPM`)}
      ${kvRow('Per upload', fmtMoney(r.perVideo, 'USD', 0) + ` (${r.uploads}/mo)`)}
      ${kvRow('Shorts share of revenue', fmtPct(r.total > 0 ? (r.shortRev / r.total) * 100 : 0, 0))}
      ${kvRow('Niche default RPM', `$${fmtNum(median, 2)}`)}
      ${kvRow('Yearly', fmtMoney(r.total * 12, 'USD', 0), 'total')}
    </div>

    <p class="result-title" style="margin-top:26px"><span>To earn ${fmtMoney(r.target, 'USD', 0)}/month</span><span>views</span></p>
    <div class="big-num" style="font-size:clamp(30px,4.4vw,40px)">${fmtNum(Math.round(r.viewsForTarget))}</div>
    <p class="big-label">total monthly views at this mix · or ${fmtNum(Math.round(r.longOnlyViews))} long-form views at your current RPM alone</p>

    <p class="result-title" style="margin-top:22px"><span>If RPM moves</span><span>long-form only</span></p>
    <table class="cmp">
      <thead><tr><th>Scenario</th><th class="n">RPM</th><th class="n">Total /mo</th></tr></thead>
      <tbody>${sens}</tbody>
    </table>

    <div class="actions">
      <button class="btn small" type="button" data-copy-target="yt-summary">Copy summary</button>
      <span id="yt-summary" hidden>${summary}</span>
    </div>
  `;

  countUp($('#yt-big'), r.total, (n) => fmtMoney(n, 'USD', 0));
  bindCopyButtons(output);
}

function init(): void {
  initChrome();
  restoreForm(form, 'youtube');
  bindNumberFormat(form);
  renderAffiliates('youtube-rpm', 'aff-yt', ['tube-buddy', 'canva']);

  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    if ((e.target as HTMLElement).id === 'niche') {
      const niche = $<HTMLSelectElement>('#niche').value;
      $<HTMLInputElement>('#rpm').value = String(RPM_DEFAULT[niche] ?? 7);
    }
    render();
  });
  $('#yt-reset').addEventListener('click', () => {
    form.reset();
    $<HTMLSelectElement>('#niche').value = 'tech';
    $<HTMLInputElement>('#views').value = '120,000';
    $<HTMLInputElement>('#rpm').value = '7.0';
    $<HTMLInputElement>('#shorts').value = '400,000';
    $<HTMLInputElement>('#shorts-rpm').value = String(SHORTS_RPM_DEFAULT);
    $<HTMLInputElement>('#uploads').value = '4';
    $<HTMLInputElement>('#target').value = '1,000';
    render();
  });

  persistForm(form, 'youtube');
  render();
}

init();
