import { ADS, SITE } from '../config/site';

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T =>
  root.querySelector(sel) as T;

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll(sel)) as T[];

/* ---------------------------------------------------------------- numbers */

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

export function toNum(v: string | number | null | undefined, fallback = 0): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
  if (!v) return fallback;
  const cleaned = String(v).replace(/[^0-9.\-]/g, '');
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

export function fmtNum(n: number, decimals = 0): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Money with a currency code: $1,240.50 / €1,240 / £1,240 */
export function fmtMoney(n: number, currency = 'USD', decimals?: number): string {
  const d = decimals ?? (Math.abs(n) >= 100 ? 0 : 2);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(Number.isFinite(n) ? n : 0);
}

/** 1,240,000 → 1.24M — for table cells where width matters. */
export function fmtCompact(n: number, currency?: string): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (abs >= size) {
      const v = abs / size;
      const s = v >= 100 ? Math.round(v).toString() : v.toFixed(v >= 10 ? 1 : 2).replace(/\.?0+$/, '');
      return `${sign}${currency ? symbolOf(currency) : ''}${s}${suffix}`;
    }
  }
  return `${sign}${currency ? symbolOf(currency) : ''}${fmtNum(abs, abs < 10 && abs % 1 !== 0 ? 2 : 0)}`;
}

function symbolOf(currency: string): string {
  try {
    const parts = new Intl.NumberFormat('en-US', { style: 'currency', currency }).formatToParts(0);
    return parts.find((p) => p.type === 'currency')?.value ?? '';
  } catch {
    return '$';
  }
}

export function fmtPct(n: number, decimals = 2): string {
  return `${fmtNum(n, decimals)}%`;
}

/** Turn text into a number input that shows thousands separators at rest. */
export function bindNumberFormat(root: ParentNode = document): void {
  $$<HTMLInputElement>('input[data-format="comma"]', root).forEach((input) => {
    const paint = () => {
      const raw = toNum(input.value);
      input.value = input.value === '' ? '' : fmtNum(raw, 0);
    };
    input.addEventListener('focus', () => {
      input.value = String(toNum(input.value));
      input.select();
    });
    input.addEventListener('blur', paint);
    if (input.value) paint();
  });
}

/* ------------------------------------------------------------------ forms */

export interface FieldState {
  [name: string]: string;
}

export function readForm(form: HTMLFormElement): FieldState {
  const out: FieldState = {};
  new FormData(form).forEach((value, key) => {
    out[key] = String(value);
  });
  $$<HTMLInputElement>('input[type="checkbox"]', form).forEach((el) => {
    if (el.name) out[el.name] = el.checked ? 'on' : '';
  });
  return out;
}

export function restoreForm(form: HTMLFormElement, key: string): void {
  let saved: FieldState | null = null;
  try {
    const raw = localStorage.getItem(`sy:${key}`);
    if (raw) saved = JSON.parse(raw) as FieldState;
  } catch {
    saved = null;
  }
  if (!saved) return;
  Object.entries(saved).forEach(([name, value]) => {
    const els = $$<HTMLInputElement>(`[name="${name}"]`, form);
    els.forEach((el) => {
      if (el.type === 'radio') el.checked = el.value === value;
      else if (el.type === 'checkbox') el.checked = value === 'on';
      else el.value = value;
    });
  });
}

export function persistForm(form: HTMLFormElement, key: string): void {
  form.addEventListener('input', () => {
    try {
      localStorage.setItem(`sy:${key}`, JSON.stringify(readForm(form)));
    } catch {
      /* private mode: keep working without storage */
    }
  });
  form.addEventListener('change', () => {
    try {
      localStorage.setItem(`sy:${key}`, JSON.stringify(readForm(form)));
    } catch {
      /* ignore */
    }
  });
}

/* ---------------------------------------------------------------- clipboard */

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

/** Wires every [data-copy="<element id or built text>"] button. */
export function bindCopyButtons(root: ParentNode = document): void {
  $$<HTMLButtonElement>('[data-copy-target]', root).forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.copyTarget!;
      const target = document.getElementById(id);
      const text = target ? (target instanceof HTMLInputElement ? target.value : target.textContent ?? '') : '';
      const ok = await copyText(text.trim());
      flashNote(btn, ok ? 'Copied' : 'Press ⌘C');
    });
  });
}

export function flashNote(near: HTMLElement, message: string): void {
  let note = near.parentElement?.querySelector<HTMLElement>('.copy-note');
  if (!note) {
    note = document.createElement('span');
    note.className = 'copy-note';
    near.insertAdjacentElement('afterend', note);
  }
  note.textContent = message;
  note.classList.add('show');
  window.setTimeout(() => note.classList.remove('show'), 1800);
}

/* ------------------------------------------------------------------- chrome */

export function initChrome(): void {
  // Mark the current tool in the nav.
  const path = window.location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  let current: HTMLAnchorElement | null = null;
  $$<HTMLAnchorElement>('.nav a').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    const clean = href.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (clean !== '/' && path.endsWith(clean.replace(/^\//, ''))) {
      a.setAttribute('aria-current', 'page');
      current = a;
    }
  });

  // On a phone the nav is one scroll row: open it with the current tool in view.
  const nav = $('.nav');
  if (current && nav && nav.scrollWidth > nav.clientWidth + 4) {
    const link = current as HTMLAnchorElement;
    nav.scrollLeft = Math.max(link.offsetLeft - nav.clientWidth / 2 + link.clientWidth / 2, 0);
  }

  // Year in the footer.
  $$<HTMLElement>('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Ad slots: placeholder until a publisher ID exists, then a real container.
  $$<HTMLElement>('.ad-slot').forEach((slot) => {
    const key = slot.dataset.slot ?? 'inline';
    if (!ADS.enabled || !ADS.publisherId) {
      // Unconfigured: keep the slot in the DOM (so a publisher ID is a one-line
      // change) but show nothing to a reader. Dev builds show the outline.
      slot.setAttribute('aria-hidden', 'true');
      if (!import.meta.env.DEV) {
        slot.style.display = 'none';
      } else {
        slot.innerHTML = '<span class="ad-inner">Ad space — reserved, never intrusive</span>';
      }
      return;
    }
    slot.dataset.filled = 'true';
    slot.innerHTML = `<ins class="adsbygoogle ad-inner" style="display:block" data-ad-client="${ADS.publisherId}" data-ad-slot="${
      (ADS.slots as Record<string, string>)[key] ?? ''
    }" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
  });

  // Load AdSense once, only when configured.
  if (ADS.enabled && ADS.publisherId) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.publisherId}`;
    s.crossOrigin = 'anonymous';
    document.head.appendChild(s);
    $$<HTMLElement>('.adsbygoogle').forEach(() => {
      (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle =
        (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle || [];
      (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle.push({});
    });
  }

  // Highlight the matching nav entry on the hub too.
  const brandLink = $<HTMLAnchorElement>('.brand');
  if (brandLink) brandLink.setAttribute('aria-label', `${SITE.name} — home`);
}

/* ------------------------------------------------------------- rendering */

export function kvRow(k: string, v: string, cls = ''): string {
  return `<div class="kv-row ${cls}"><span class="k">${k}</span><span class="v">${v}</span></div>`;
}

export function barRow(label: string, value: string, share: number, colour: string): string {
  const width = clamp(share * 100, 0, 100);
  return `<div class="bar-row"><span class="k">${label}</span><span class="bar-track"><span class="bar-fill" style="width:${width}%;background:${colour}"></span></span><span class="v">${value}</span></div>`;
}

/** Animate a number from 0 to its value once, on first paint. */
export function countUp(el: HTMLElement, target: number, render: (n: number) => string, ms = 520): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = render(target);
    return;
  }
  const start = performance.now();
  const from = 0;
  const step = (now: number) => {
    const t = clamp((now - start) / ms, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = render(from + (target - from) * eased);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function setVerdict(el: HTMLElement, label: string, kind: 'good' | 'mid' | 'low'): void {
  el.className = `verdict ${kind === 'low' ? '' : kind}`.trim();
  el.textContent = label;
}
