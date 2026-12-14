import '../styles.css';
import { $, $$, fmtMoney, fmtNum, initChrome, toNum } from '../lib/ui';
import { rateRound, sponsorshipRate } from '../lib/rate';

/* --------------------------------------------------------------- the model */

const PRICE_CPM: Record<string, number> = {
  'yt-dedicated': 25,
  'yt-integration': 16,
  shorts: 7,
  newsletter: 35,
};

const BANDS: Record<string, [number, number, number]> = {
  '1.40': [24, 44, 34],
  '1.30': [28, 48, 38],
  '1.10': [18, 36, 27],
  '1.05': [10, 22, 16],
  '1.00': [14, 28, 21],
  '0.95': [11, 23, 17],
  '0.90': [9, 21, 15],
  '0.85': [6, 16, 11],
  '0.80': [6, 16, 11],
};

const LABEL: Record<string, string> = {
  'yt-dedicated': 'dedicated video',
  'yt-integration': '60-second integration',
  shorts: 'Short / Reel',
  newsletter: 'newsletter slot',
};

type State = {
  placement: string;
  reach: number;
  cpm: number;
  /** the select's own value string ('1.10'), which keys the band table */
  nicheKey: string;
  niche: number;
  us: number;
  rights: number;
  days: number;
};

const state: State = {
  placement: 'yt-integration',
  reach: 42000,
  cpm: 16,
  nicheKey: '1.10',
  niche: 1.1,
  us: 61,
  rights: 1.3,
  days: 0,
};

function compute() {
  // The same function the rate table and /sponsorship-rate call.
  const r = sponsorshipRate({
    reach: state.reach,
    cpm: state.cpm,
    niche: state.niche,
    us: state.us,
    rights: state.rights,
    exclusiveDays: state.days,
  });
  return {
    ...r,
    organic: rateRound(r.base),
    target: rateRound(r.rate),
    floor: rateRound(r.rate * 0.8),
    stretch: rateRound(r.rate * 1.25),
  };
}

/* ----------------------------------------------------------------- render */

const outNum = $<HTMLElement>('#out-num');
const outLabel = $<HTMLElement>('#out-label');
const outNote = $<HTMLElement>('#out-note');
const outKv = $<HTMLElement>('#out-kv');
const rgFill = $<HTMLElement>('#rg-fill');
const rgFloor = $<HTMLElement>('#rg-floor');
const rgStretch = $<HTMLElement>('#rg-stretch');
const rgTarget = $<HTMLElement>('#rg-target');
const rgOpen = $<HTMLElement>('#rg-open');
const deskSub = $<HTMLElement>('#desk-sub');

function render(): void {
  const r = compute();
  const label = LABEL[state.placement] ?? 'placement';

  outLabel.textContent = `Rate for one ${label}`;
  outNum.textContent = fmtMoney(r.target, 'USD', 0);
  outNote.textContent = `Open here · floor ${fmtMoney(r.floor, 'USD', 0)} · stretch ${fmtMoney(r.stretch, 'USD', 0)}`;

  const usage = Math.max(r.target - r.organic - rateRound(r.exclusivity), 0);
  const rows: [string, string, string][] = [
    ['Organic placement', fmtMoney(r.organic, 'USD', 0), ''],
    [state.rights > 1 ? 'Paid usage, as selected' : 'Paid usage', usage > 0 ? fmtMoney(usage, 'USD', 0) : '—', ''],
    ['Niche factor', `×${state.niche.toFixed(2)}`, 'sub'],
    ['Country factor', `×${r.country.toFixed(2)}`, 'sub'],
  ];
  if (state.days > 0) rows.push([`Exclusivity ${state.days} days`, '+' + fmtMoney(r.exclusivity, 'USD', 0), '']);
  outKv.innerHTML = rows
    .map(([k, v, cls]) => `<div class="kv-row"><span class="k">${k}</span><span class="v ${cls}">${v}</span></div>`)
    .join('');

  // The band, not a 0-based axis: floor at the left edge, stretch at the right,
  // and the target sits where it truly falls between them, so the bar reads as
  // a range rather than three unrelated numbers.
  const span = Math.max(r.stretch - r.floor, 1);
  const targetPos = 4 + ((r.target - r.floor) / span) * 92;
  rgFill.style.left = '4%';
  rgFill.style.width = '92%';
  rgFloor.textContent = fmtMoney(r.floor, 'USD', 0);
  rgOpen.textContent = fmtMoney(r.target, 'USD', 0);
  rgStretch.textContent = fmtMoney(r.stretch, 'USD', 0);
  rgTarget.style.left = `${targetPos}%`;
  rgFloor.style.left = '4%';
  rgOpen.style.left = `${targetPos}%`;
  rgStretch.style.left = '96%';
  ($('#rg-mfloor') as HTMLElement).style.left = '4%';
  ($('#rg-mstretch') as HTMLElement).style.left = '96%';
  const mNum = $('#m-out-num');
  if (mNum) mNum.textContent = fmtMoney(r.target, 'USD', 0);

  const nicheText = ($('#niche') as HTMLSelectElement).selectedOptions[0]?.textContent ?? '';
  deskSub.textContent = `${label} · ${nicheText.toLowerCase()} · ${state.us}% US/UK/CA`;

  // Is the CPM you typed inside the published band for this niche?
  const band = BANDS[state.nicheKey] ?? BANDS['1.10'];
  const [lo, hi, mid] = band;
  ($('#band-k') as HTMLElement).textContent = `${nicheText} band`;
  ($('#band-v') as HTMLElement).textContent = `$${lo} – $${hi}`;
  ($('#band-note') as HTMLElement).textContent = `typical $${mid} · yours $${state.cpm}`;
  const chip = $('#band-verdict') as HTMLElement;
  if (state.cpm < lo) {
    chip.className = 'verdict mid';
    chip.textContent = `Your $${state.cpm} is below the band`;
  } else if (state.cpm > hi) {
    chip.className = 'verdict good';
    chip.textContent = `Your $${state.cpm} is above the band`;
  } else {
    chip.className = 'verdict';
    chip.textContent = `Your $${state.cpm} is inside the band`;
  }

  // highlight the matching bar in the benchmark chart
  const map: Record<string, string> = {
    '1.40': 'Personal finance',
    '1.30': 'B2B / SaaS',
    '1.10': 'Tech & software',
    '1.00': 'Education & careers',
  };
  const want = map[state.nicheKey] ?? '';
  $$('#nbars .nbar').forEach((bar) => {
    const k = bar.querySelector('.k')?.textContent?.trim() ?? '';
    const hit = want ? k === want : k.startsWith('Fashion');
    bar.classList.toggle('hi', hit);
  });

  // The quote generator opens with these numbers rather than its own defaults.
  const toQuote = document.querySelector('#to-quote') as HTMLAnchorElement | null;
  if (toQuote) {
    const q = new URLSearchParams({
      [PARAM.place]: state.placement,
      [PARAM.reach]: String(state.reach),
      [PARAM.cpm]: String(state.cpm),
      [PARAM.niche]: state.niche.toFixed(2),
      [PARAM.us]: String(state.us),
      [PARAM.rights]: String(state.rights),
      [PARAM.excl]: String(state.days),
    });
    toQuote.href = `/sponsorship-rate?${q.toString()}`;
  }

  renderCard();
}

/* ------------------------------------------------------- the media kit card */

type Identity = { name: string; handle: string; email: string; eng: string };
const ID_KEY = 'cch-kit-identity';

function loadIdentity(): Identity {
  try {
    const raw = localStorage.getItem(ID_KEY);
    if (raw) return { name: '', handle: '', email: '', eng: '4.1', ...JSON.parse(raw) };
  } catch {
    /* storage is optional */
  }
  return { name: '', handle: '', email: '', eng: '4.1' };
}

let identity: Identity = loadIdentity();

function setText(sel: string, value: string, fallback: string): void {
  const el = $(sel);
  if (el) el.textContent = value.trim() || fallback;
}

function cardData() {
  const r = compute();
  const nicheText = ($('#niche') as HTMLSelectElement).selectedOptions[0]?.textContent ?? 'Tech';
  const eng = toNum(identity.eng, 4.1);
  return {
    name: identity.name.trim() || 'Your name',
    handle: identity.handle.trim() || '@yourchannel',
    email: identity.email.trim() || 'you@yourdomain.com',
    eng: `${eng.toFixed(1)}%`,
    views: fmtNum(state.reach),
    us: `${state.us}%`,
    niche: nicheText,
    r1: fmtMoney(r.organic, 'USD', 0),
    r2: fmtMoney(rateRound(r.target * 1.2), 'USD', 0),
    r3: fmtMoney(rateRound(r.target * 2.9), 'USD', 0),
    target: r.target,
  };
}

function renderCard(): void {
  const d = cardData();
  setText('#mk-name', d.name, 'Your name');
  setText('#mk-handle', `${d.handle} · ${d.email}`, '@yourchannel');
  setText('#mk-views', d.views, '42,000');
  setText('#mk-eng', d.eng, '4.1%');
  setText('#mk-us', d.us, '61%');
  setText('#mk-niche', d.niche, 'Tech');
  setText('#mk-r1', d.r1, '—');
  setText('#mk-r2', d.r2, '—');
  setText('#mk-r3', d.r3, '—');
  setText('#mk-foot-l', d.email, 'you@yourdomain.com');

  const us = Math.min(state.us, 100);
  setText('#mk-geo1', `${Math.round(us * 0.67)}%`, '41%');
  setText('#mk-geo2', `${Math.round(us * 0.2)}%`, '12%');
  setText('#mk-geo3', `${Math.round(us * 0.23)}%`, '14%');
}

/* ------------------------------------------------------------------ canvas */

async function downloadPng(): Promise<void> {
  const d = cardData();
  const W = 1240;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  try {
    await document.fonts.load('700 76px Inter');
    await document.fonts.load('600 30px Inter');
    await document.fonts.load('400 24px Inter');
  } catch {
    /* fall back to the system face */
  }
  const sans = (size: number, weight = 400) => `${weight} ${size}px Inter, Helvetica, Arial, sans-serif`;
  const ink = '#0f172a';
  const ink2 = '#334155';
  const accent = '#1d4ed8';
  const muted = '#64748b';
  const line = '#e2e8f0';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // a cool grey band, one navy rule — the same surface as the site
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, 500);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 8);
  ctx.fillStyle = accent;
  ctx.font = sans(22, 700);
  ctx.fillText('MEDIA KIT · 2027', 84, 104);

  ctx.fillStyle = ink;
  ctx.font = sans(74, 700);
  ctx.fillText(d.name.slice(0, 26), 84, 222);
  ctx.fillStyle = muted;
  ctx.font = sans(28, 400);
  ctx.fillText(d.handle.slice(0, 46), 84, 273);
  ctx.fillStyle = ink2;
  ctx.font = sans(27, 400);
  wrap(ctx, d.niche ? `${d.niche} · ${d.views} median views · ${d.us} US/UK/CA` : '', 84, 330, 1000, 42);

  // stats
  const stats: [string, string][] = [
    [d.views, 'MEDIAN VIEWS'],
    [d.eng, 'ENGAGEMENT'],
    [d.us, 'US / UK / CANADA'],
  ];
  stats.forEach(([value, label], i) => {
    const x = 84 + i * 372;
    ctx.fillStyle = ink;
    ctx.font = sans(58, 600);
    ctx.fillText(value, x, 610);
    ctx.fillStyle = '#94a3b8';
    ctx.font = sans(19, 600);
    ctx.fillText(label, x, 650);
    if (i < 2) {
      ctx.fillStyle = line;
      ctx.fillRect(x + 340, 545, 1.5, 130);
    }
  });
  ctx.fillStyle = line;
  ctx.fillRect(0, 700, W, 1.5);

  // rate card
  let y = 790;
  ctx.fillStyle = '#94a3b8';
  ctx.font = sans(19, 600);
  ctx.fillText('RATE CARD · 2027', 84, y);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(d.niche.toUpperCase().slice(0, 28), 700, y);

  y += 54;
  const rates: [string, string, string][] = [
    ['Integration', '60 seconds inside a video · organic · one revision', d.r1],
    ['Dedicated video', '90-second segment · pinned comment · 30-day usage', d.r2],
    ['Package', 'Dedicated · 3 cutdowns · 90-day usage · whitelisting', d.r3],
  ];
  rates.forEach(([name, what, price]) => {
    ctx.fillStyle = ink;
    ctx.font = sans(30, 600);
    ctx.fillText(name, 84, y);
    ctx.textAlign = 'right';
    ctx.font = sans(34, 700);
    ctx.fillText(price, W - 84, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = muted;
    ctx.font = sans(21, 400);
    ctx.fillText(what, 84, y + 32);
    y += 78;
    ctx.fillStyle = line;
    ctx.fillRect(84, y - 22, W - 168, 1.5);
    y += 24;
  });

  // what every placement includes
  y += 26;
  ctx.fillStyle = '#94a3b8';
  ctx.font = sans(19, 600);
  ctx.fillText('EVERY PLACEMENT INCLUDES', 84, y);
  y += 46;
  const includes = [
    'Script approval before filming, one revision round',
    'Pinned comment with your link for 30 days',
    'Report at day 7 and day 30, paid disclosure',
  ];
  includes.forEach((item) => {
    ctx.fillStyle = '#334155';
    ctx.font = sans(23, 400);
    ctx.fillText(item, 84, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.font = sans(23, 700);
    ctx.fillText('✓', W - 84, y);
    ctx.textAlign = 'left';
    y += 40;
    ctx.fillStyle = line;
    ctx.fillRect(84, y - 26, W - 168, 1.5);
    y += 8;
  });

  // audience + terms
  y += 34;
  ctx.fillStyle = '#94a3b8';
  ctx.font = sans(19, 600);
  ctx.fillText('AUDIENCE', 84, y);
  ctx.fillText('TERMS', 700, y);
  y += 44;
  const geo: [string, string][] = [
    ['United States', `${Math.round(state.us * 0.67)}%`],
    ['United Kingdom', `${Math.round(state.us * 0.2)}%`],
    ['Canada & Australia', `${Math.round(state.us * 0.23)}%`],
    ['Other', `${100 - state.us}%`],
  ];
  geo.forEach(([k, v], i) => {
    ctx.fillStyle = '#334155';
    ctx.font = sans(23, 400);
    ctx.fillText(k, 84, y + i * 36);
    ctx.textAlign = 'right';
    ctx.font = sans(23, 600);
    ctx.fillText(v, 560, y + i * 36);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = muted;
  ctx.font = sans(21, 400);
  wrap(ctx, '50% on signature, balance net 15 after publication. One revision round. Disclosure included. Rates valid to 31 December 2027.', 700, y, 456, 30);

  // footer
  ctx.fillStyle = line;
  ctx.fillRect(0, H - 150, W, 1.5);
  ctx.fillStyle = ink;
  ctx.font = sans(24, 600);
  ctx.fillText(d.email, 84, H - 96);
  ctx.fillStyle = muted;
  ctx.font = sans(20, 400);
  ctx.textAlign = 'right';
  ctx.fillText('Replies within one business day', W - 84, H - 96);
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.fillRect(84, H - 136, 60, 4);

  const link = document.createElement('a');
  const slug = (identity.name || 'media-kit').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  link.download = `${slug || 'media-kit'}-2027.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      line = word;
      row += 1;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y + row * lineHeight);
}

function printCard(): void {
  const card = $('#mk-card');
  if (!card) return;
  const root = document.createElement('div');
  root.id = 'card-print-root';
  root.innerHTML = card.outerHTML;
  document.body.appendChild(root);
  const title = document.title;
  document.title = 'Media kit';
  document.body.classList.add('printing-card');
  const done = () => {
    document.body.classList.remove('printing-card');
    document.title = title;
    window.removeEventListener('afterprint', done);
    window.setTimeout(() => root.remove(), 500);
  };
  window.addEventListener('afterprint', done);
  window.setTimeout(() => window.print(), 60);
  window.setTimeout(done, 4000);
}


/* ------------------------------------------------------- a shareable result */

const PARAM = {
  place: 'p',
  reach: 'v',
  cpm: 'c',
  niche: 'n',
  us: 'u',
  rights: 'r',
  excl: 'x',
} as const;

/** Read a calculation out of the URL, so a link can carry someone else's numbers. */
function readUrlState(): void {
  const q = new URLSearchParams(window.location.search);
  const num = (k: string) => {
    const raw = q.get(k);
    if (raw === null) return null;
    const n = toNum(raw, NaN);
    return Number.isFinite(n) ? n : null;
  };
  const place = q.get(PARAM.place);
  if (place && place in PRICE_CPM) state.placement = place;
  const reach = num(PARAM.reach);
  if (reach !== null && reach > 0) state.reach = reach;
  const cpm = num(PARAM.cpm);
  if (cpm !== null && cpm > 0) state.cpm = cpm;
  const niche = num(PARAM.niche);
  if (niche !== null) {
    const key = niche.toFixed(2);
    if (key in BANDS) {
      state.nicheKey = key;
      state.niche = niche;
    }
  }
  const us = num(PARAM.us);
  if (us !== null && us >= 0 && us <= 100) state.us = us;
  const rights = num(PARAM.rights);
  if (rights !== null && rights > 0) state.rights = rights;
  const excl = num(PARAM.excl);
  if (excl !== null && excl >= 0) state.days = excl;
}

/** Push the current numbers into the address bar without adding history entries. */
function writeUrlState(): void {
  const q = new URLSearchParams();
  q.set(PARAM.place, state.placement);
  q.set(PARAM.reach, String(state.reach));
  q.set(PARAM.cpm, String(state.cpm));
  q.set(PARAM.niche, state.niche.toFixed(2));
  q.set(PARAM.us, String(state.us));
  q.set(PARAM.rights, String(state.rights));
  q.set(PARAM.excl, String(state.days));
  const url = `${window.location.pathname}?${q.toString()}${window.location.hash}`;
  history.replaceState(null, '', url);
}

/** Put the state back into the form controls after a link has been opened. */
function hydrateForm(): void {
  const set = (sel: string, value: string) => {
    const el = document.querySelector(sel) as HTMLInputElement | HTMLSelectElement | null;
    if (el) el.value = value;
  };
  set('#reach', state.reach ? fmtNum(state.reach) : '');
  set('#cpm', String(state.cpm));
  set('#niche', state.nicheKey);
  set('#us', String(state.us));
  set('#rights', String(state.rights));
  set('#exclusive', String(state.days));
  $$('[data-placement]').forEach((b) =>
    b.setAttribute('aria-selected', String((b as HTMLElement).dataset.placement === state.placement)),
  );
}

/* ------------------------------------------------------------------- wiring */

function initDesk(): void {
  const form = $<HTMLFormElement>('#rate-form');
  readUrlState();

  const sync = () => {
    state.reach = Math.max(toNum(($('#reach') as HTMLInputElement).value), 0);
    state.cpm = Math.max(toNum(($('#cpm') as HTMLInputElement).value), 0);
    state.nicheKey = ($('#niche') as HTMLSelectElement).value;
    state.niche = toNum(state.nicheKey, 1);
    state.us = Math.max(toNum(($('#us') as HTMLInputElement).value), 0);
    state.rights = toNum(($('#rights') as HTMLSelectElement).value, 1);
    state.days = Math.max(toNum(($('#exclusive') as HTMLInputElement).value), 0);
    render();
    writeUrlState();
  };

  form.addEventListener('input', sync);
  form.addEventListener('change', sync);

  $$('[data-placement]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = (btn as HTMLElement).dataset.placement ?? 'yt-integration';
      state.placement = p;
      $$('[data-placement]').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      const cpm = $('#cpm') as HTMLInputElement;
      cpm.value = String(PRICE_CPM[p] ?? 16);
      state.cpm = PRICE_CPM[p] ?? 16;
      render();
      writeUrlState();
    });
  });

  $('#reset')?.addEventListener('click', () => {
    ($('#reach') as HTMLInputElement).value = '42,000';
    ($('#cpm') as HTMLInputElement).value = '16';
    ($('#niche') as HTMLSelectElement).value = '1.10';
    ($('#us') as HTMLInputElement).value = '61';
    ($('#rights') as HTMLSelectElement).value = '1.3';
    ($('#exclusive') as HTMLInputElement).value = '0';
    state.placement = 'yt-integration';
    $$('[data-placement]').forEach((b) =>
      b.setAttribute('aria-selected', String((b as HTMLElement).dataset.placement === 'yt-integration')),
    );
    sync();
  });

  // number formatting for the reach field
  const reach = $('#reach') as HTMLInputElement;
  reach.addEventListener('blur', () => {
    const n = toNum(reach.value);
    reach.value = n ? fmtNum(n) : '';
    sync();
  });

  hydrateForm();

  const share = $('#share-calc') as HTMLButtonElement | null;
  const note = $('#share-note') as HTMLElement | null;
  if (share) {
    const label = share.textContent ?? 'Copy link to this calculation';
    share.addEventListener('click', async () => {
      const link = window.location.href;
      let copied = false;
      try {
        await navigator.clipboard.writeText(link);
        copied = true;
      } catch {
        copied = false;
      }
      share.textContent = copied ? 'Link copied' : 'Press Ctrl+C to copy';
      if (!copied) {
        window.prompt('Copy this link', link);
      }
      if (note) note.textContent = 'The numbers in this result are in the link — send it to the brand, or keep it to reopen later.';
      window.setTimeout(() => {
        share.textContent = label;
      }, 2400);
    });
  }

  sync();
}

function initKitCard(): void {
  const modal = $('#kitcard-modal') as HTMLElement;
  const open = () => {
    modal.dataset.open = 'true';
    renderCard();
    ($('#mk-in-name') as HTMLInputElement).focus();
  };
  const close = () => {
    modal.dataset.open = 'false';
  };

  $('#open-kitcard')?.addEventListener('click', open);
  $('#m-kit-btn')?.addEventListener('click', open);
  $('#kitcard-close')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.dataset.open === 'true') close();
  });

  const fields: [string, keyof Identity][] = [
    ['#mk-in-name', 'name'],
    ['#mk-in-handle', 'handle'],
    ['#mk-in-email', 'email'],
    ['#mk-in-eng', 'eng'],
  ];
  fields.forEach(([sel, key]) => {
    const input = $(sel) as HTMLInputElement;
    input.value = identity[key];
    input.addEventListener('input', () => {
      identity[key] = input.value;
      try {
        localStorage.setItem(ID_KEY, JSON.stringify(identity));
      } catch {
        /* storage is optional */
      }
      renderCard();
    });
  });

  $('#mk-png')?.addEventListener('click', () => {
    void downloadPng();
  });
  $('#mk-pdf')?.addEventListener('click', printCard);
}

function initShots(): void {
  const modal = $('#shot-modal') as HTMLElement | null;
  const img = $('#shot-img') as HTMLImageElement | null;
  if (!modal || !img) return;
  const close = () => {
    modal.dataset.open = 'false';
  };
  $$<HTMLButtonElement>('[data-kit-shot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      img.src = btn.dataset.kitShot ?? '/kit/kit-media-kit.webp';
      modal.dataset.open = 'true';
    });
  });
  $('#shot-close')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.dataset.open === 'true') close();
  });
}

initChrome();
initDesk();
initKitCard();
initShots();

// The breakdown is part of the fold on a desktop and a tap away on a phone.
const breakdown = $('#breakdown') as HTMLDetailsElement | null;
if (breakdown) {
  const narrow = window.matchMedia('(max-width: 720px)');
  const apply = () => {
    breakdown.open = !narrow.matches;
  };
  apply();
  narrow.addEventListener('change', apply);
}
