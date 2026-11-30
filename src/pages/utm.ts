import '../styles.css';
import {
  $,
  bindCopyButtons,
  initChrome,
  persistForm,
  readForm,
  restoreForm,
} from '../lib/ui';
import { renderAffiliates } from '../lib/affiliates';

const form = $<HTMLFormElement>('#utm-form');
const output = $('#utm-result');

const PRESETS: Record<string, Record<string, string>> = {
  meta: { source: 'instagram', medium: 'paid_social', campaign: 'spring_launch_2026', content: 'carousel_v2' },
  google: { source: 'google', medium: 'cpc', campaign: 'spring_launch_2026', term: 'project management tool', content: 'text_ad_1' },
  tiktok: { source: 'tiktok', medium: 'organic_social', campaign: 'spring_launch_2026', content: 'video_15s' },
  email: { source: 'newsletter', medium: 'email', campaign: 'spring_launch_2026', content: 'header_cta' },
  linkedin: { source: 'linkedin', medium: 'paid_social', campaign: 'b2b_leadgen_2026', content: 'single_image' },
};

function normaliseValue(raw: string, on: boolean): { value: string; changed: boolean } {
  let v = raw.trim();
  const before = v;
  if (on) {
    v = v.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9._~-]/g, '');
  } else {
    v = v.replace(/\s+/g, '-');
  }
  return { value: v, changed: v !== before };
}

function build() {
  const f = readForm(form);
  const normaliseOn = $<HTMLInputElement>('#normalise').checked;
  const warnings: { level: 'error' | 'warn'; text: string }[] = [];

  let base = (f.base || '').trim();
  if (!base) {
    return { error: 'Add a landing page URL to build the link.' } as const;
  }
  if (!/^https?:\/\//i.test(base)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(base)) {
      base = `https://${base}`;
      warnings.push({ level: 'warn', text: 'No scheme in the URL, so https:// was added. Check that the site really serves HTTPS.' });
    } else {
      warnings.push({ level: 'error', text: 'That does not look like a web address. It should start with https:// and include a domain.' });
    }
  }

  let url: URL | null = null;
  try {
    url = new URL(base);
  } catch {
    url = null;
  }
  if (!url) {
    return { error: 'The URL could not be read. Check for a missing dot or a stray space.' } as const;
  }

  const hadUtm = Array.from(url.searchParams.keys()).some((k) => k.toLowerCase().startsWith('utm_'));
  if (hadUtm) {
    Array.from(url.searchParams.keys())
      .filter((k) => k.toLowerCase().startsWith('utm_'))
      .forEach((k) => url!.searchParams.delete(k));
    warnings.push({ level: 'warn', text: 'The landing page already had UTM parameters. They were replaced so the link cannot carry two values for one key.' });
  }
  if (url.searchParams.toString()) {
    warnings.push({ level: 'warn', text: 'The landing page has other query parameters. They are kept, but make sure they do not already carry campaign data.' });
  }

  const fields: [string, string][] = [
    ['utm_source', f.source || ''],
    ['utm_medium', f.medium || ''],
    ['utm_campaign', f.campaign || ''],
    ['utm_term', f.term || ''],
    ['utm_content', f.content || ''],
  ];

  const out = new URL(url.toString());
  const used: { key: string; value: string; raw: string }[] = [];

  for (const [key, raw] of fields) {
    const { value } = normaliseValue(raw, normaliseOn);
    if (!value) continue;
    if (raw.trim() !== value) {
      warnings.push({
        level: 'warn',
        text: `${key}: "${raw.trim()}" was normalised to "${value}". Keep this spelling everywhere or the report will split.`,
      });
    }
    if (!normaliseOn && /[A-Z]/.test(value)) {
      warnings.push({ level: 'warn', text: `${key} contains capitals. Analytics tools treat "Instagram" and "instagram" as different sources.` });
    }
    if (raw.includes('&')) {
      warnings.push({ level: 'warn', text: `${key} contained an ampersand, which splits a query string. It was encoded or removed.` });
    }
    out.searchParams.set(key, value);
    used.push({ key, value, raw });
  }

  if (!f.source?.trim()) warnings.push({ level: 'error', text: 'utm_source is empty. Without it, the visit cannot be attributed to a platform.' });
  if (!f.medium?.trim()) warnings.push({ level: 'error', text: 'utm_medium is empty. Visits with a source but no medium land in an unassigned bucket.' });
  if (!f.campaign?.trim()) warnings.push({ level: 'warn', text: 'utm_campaign is empty. The campaign report will show "(not set)" for every click.' });
  if (used.length < 2) warnings.push({ level: 'warn', text: 'Fill at least source, medium and campaign for a usable report.' });

  return { url: out.toString(), warnings, used, normaliseOn } as const;
}

function render(): void {
  const r = build();

  if ('error' in r) {
    output.innerHTML = `<p class="result-title">Your link</p>
      <p class="big-label" style="font-size:15px; color:var(--accent)">${r.error}</p>`;
    return;
  }

  const problems = r.warnings.filter((w) => w.level === 'error');
  const notes = r.warnings.filter((w) => w.level === 'warn');

  const rows = r.used
    .map(
      ({ key, value }) => `<tr><td style="font-family:var(--mono);font-size:12px;color:var(--muted)">${key}</td><td style="word-break:break-all">${value}</td></tr>`,
    )
    .join('');

  output.innerHTML = `
    <p class="result-title"><span>Your link</span><span>${r.used.length} parameters</span></p>
    <textarea id="utm-url" readonly rows="4" aria-label="Generated campaign URL" style="font-family:var(--mono);font-size:12.5px;line-height:1.55;resize:vertical;background:#fffdf8">${r.url}</textarea>
    <div class="actions">
      <button class="btn" type="button" data-copy-target="utm-url">Copy link</button>
      <a class="btn ghost" href="${r.url}" target="_blank" rel="noopener noreferrer">Test it ↗</a>
    </div>

    ${
      problems.length
        ? `<div style="margin-top:20px">${problems
            .map((p) => `<p style="font-size:13px;color:var(--accent);margin:0 0 6px;display:flex;gap:7px"><span aria-hidden="true">!</span><span>${p.text}</span></p>`)
            .join('')}</div>`
        : notes.length
          ? `<div style="margin-top:20px">${notes
              .slice(0, 4)
              .map((p) => `<p style="font-size:12.5px;color:var(--warn);margin:0 0 6px;display:flex;gap:7px"><span aria-hidden="true">•</span><span>${p.text}</span></p>`)
              .join('')}</div>`
          : `<p style="font-size:12.5px;color:var(--good);margin:20px 0 0">Clean: lower-case, no spaces, all three core parameters present.</p>`
    }

    <table class="cmp" style="margin-top:24px">
      <thead><tr><th>Parameter</th><th>Value</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="2" style="color:var(--muted)">No parameters yet</td></tr>'}</tbody>
    </table>
    <p class="aff-disc" style="margin-top:12px">The link is built in your browser and never sent anywhere.</p>
  `;

  bindCopyButtons(output);
}

function init(): void {
  initChrome();
  restoreForm(form, 'utm');
  renderAffiliates('utm-builder', 'aff-utm', ['plausible', 'bitly']);

  form.addEventListener('input', render);
  form.addEventListener('change', render);

  document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = PRESETS[btn.dataset.preset ?? 'meta'];
      Object.entries(preset).forEach(([name, value]) => {
        const input = form.querySelector<HTMLInputElement>(`[name="${name}"]`);
        if (input) input.value = value;
      });
      const term = form.querySelector<HTMLInputElement>('[name="term"]');
      if (term && !preset.term) term.value = '';
      render();
    });
  });

  persistForm(form, 'utm');
  render();
}

init();
