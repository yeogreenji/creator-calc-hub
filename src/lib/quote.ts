/**
 * The deliverable engine: turns a calculator's numbers into the two documents a
 * creator actually has to send — a one-page quote sheet and the pitch email —
 * then hands over copy and print. Everything stays in this browser.
 */

export interface DocLine {
  name: string;
  detail?: string;
  amount: string;
  muted?: boolean;
}

export interface DocGroup {
  label: string;
  lines: DocLine[];
}

export interface QuoteSpec {
  /** stable key for storage + quote numbering, e.g. "sponsorship" */
  tool: string;
  /** document title, starts with the noun: "Quote · one 60-second integration" */
  title: string;
  /** one line under the title, e.g. who it is for and what it covers */
  subtitle: string;
  groups: DocGroup[];
  total: { label: string; amount: string; note?: string };
  includes: string[];
  terms: string[];
  emailSubject: string;
  emailBody: string[];
  emailPs?: string;
  /** shown to the reader under the documents on screen only — never printed */
  footnote?: string;
}

interface Identity {
  name: string;
  handle: string;
  email: string;
  contact: string;
}

const STORE = 'sy:identity';
const TOOL_CODE: Record<string, string> = {
  engagement: 'ER',
  sponsorship: 'SR',
  newsletter: 'NR',
  freelance: 'FR',
  youtube: 'YR',
};

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** **bold** and newlines only — enough for an email, nothing that can inject. */
function rich(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/\n/g, '<br />');
}

function loadIdentity(): Identity {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Identity>;
      return {
        name: p.name ?? '',
        handle: p.handle ?? '',
        email: p.email ?? '',
        contact: p.contact ?? '',
      };
    }
  } catch {
    /* private mode */
  }
  return { name: '', handle: '', email: '', contact: '' };
}

function saveIdentity(id: Identity): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(id));
  } catch {
    /* ignore */
  }
}

function today(): Date {
  return new Date();
}

function longDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function quoteNumber(tool: string, d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `SY-${y}${m}${day}-${TOOL_CODE[tool] ?? 'QT'}`;
}

/* ------------------------------------------------------------------ markup */

function field(id: string, label: string, value: string, placeholder: string, type = 'text'): string {
  return `<label class="id-field" for="${id}">
      <span>${label}</span>
      <input id="${id}" name="${id}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}"
        autocomplete="off" spellcheck="false" />
    </label>`;
}

function docHead(spec: QuoteSpec, id: Identity, date: Date): string {
  const from = id.name.trim() || 'Your name';
  const handle = id.handle.trim() ? esc(id.handle.trim()) : 'your channel';
  const email = id.email.trim() ? esc(id.email.trim()) : 'you@yourdomain.com';
  return `<header class="doc-top">
      <div class="doc-from">
        <p class="doc-firm">${esc(from)}</p>
        <p class="doc-line">${handle} · ${email}</p>
      </div>
      <div class="doc-meta">
        <p class="doc-label">Quote</p>
        <p class="doc-no">${quoteNumber(spec.tool, date)}</p>
        <p class="doc-date">${longDate(date)} · valid 14 days</p>
      </div>
    </header>`;
}

function quoteHtml(spec: QuoteSpec, id: Identity, date: Date): string {
  const contact = id.contact.trim();
  const groups = spec.groups
    .map(
      (g) => `<tbody class="doc-group">
        ${g.label ? `<tr class="doc-group-row"><th colspan="2">${esc(g.label)}</th></tr>` : ''}
        ${g.lines
          .map(
            (l) => `<tr${l.muted ? ' class="muted"' : ''}>
              <td><b>${esc(l.name)}</b>${l.detail ? `<span>${esc(l.detail)}</span>` : ''}</td>
              <td class="n">${esc(l.amount)}</td>
            </tr>`,
          )
          .join('')}
      </tbody>`,
    )
    .join('');

  return `<article class="doc" data-panel="quote">
      ${docHead(spec, id, date)}
      <div class="doc-body">
        <p class="doc-title">${esc(spec.title)}</p>
        <p class="doc-sub">${esc(spec.subtitle)}</p>
        ${contact ? `<p class="doc-to">For <b>${esc(contact)}</b></p>` : ''}

        <table class="doc-table">
          <thead><tr><th>Deliverable</th><th class="n">Amount</th></tr></thead>
          ${groups}
          <tfoot>
            <tr class="doc-total"><td>${esc(spec.total.label)}</td><td class="n">${esc(spec.total.amount)}</td></tr>
          </tfoot>
        </table>
        ${spec.total.note ? `<p class="doc-note">${rich(spec.total.note)}</p>` : ''}

        <div class="doc-cols">
          <div>
            <h4>Included</h4>
            <ul>${spec.includes.map((i) => `<li>${rich(i)}</li>`).join('')}</ul>
          </div>
          <div>
            <h4>Terms</h4>
            <ul>${spec.terms.map((i) => `<li>${rich(i)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
      <footer class="doc-foot-row">
        <span>Figures are planning estimates, not a market price.</span>
        <span>Page 1 of 1</span>
      </footer>
    </article>`;
}

function emailHtml(spec: QuoteSpec, id: Identity): string {
  const name = id.name.trim() || 'Your name';
  const handle = id.handle.trim();
  const email = id.email.trim();
  const contact = id.contact.trim() || '[first name]';
  const sign = [name, handle, email].filter(Boolean).join(' · ');
  return `<article class="doc doc-mail" data-panel="email">
      <header class="doc-top">
        <div class="doc-meta wide">
          <p class="doc-label">Pitch email</p>
          <p class="doc-no">${esc(spec.emailSubject)}</p>
        </div>
      </header>
      <div class="doc-body">
        <p class="mail-line"><span>To</span> ${esc(contact)}</p>
        <p class="mail-line"><span>Subject</span> ${esc(spec.emailSubject)}</p>
        <div class="mail-body">
          <p>Hi ${esc(contact)},</p>
          ${spec.emailBody.map((p) => `<p>${rich(p)}</p>`).join('')}
          ${spec.emailPs ? `<p class="mail-ps">${rich(spec.emailPs)}</p>` : ''}
          <p class="mail-sign">${esc(sign)}</p>
        </div>
      </div>
      <footer class="doc-foot-row">
        <span>Edit the bracketed parts before sending — they are the only place a template fails.</span>
        <span>1 of 1</span>
      </footer>
    </article>`;
}

/* -------------------------------------------------------------- plain text */

function quoteText(spec: QuoteSpec, id: Identity, date: Date): string {
  const out: string[] = [];
  const from = id.name.trim() || 'Your name';
  const handle = id.handle.trim();
  const email = id.email.trim();
  out.push(`${from}${handle ? ' · ' + handle : ''}${email ? ' · ' + email : ''}`);
  out.push(`QUOTE ${quoteNumber(spec.tool, date)} · ${longDate(date)} · valid 14 days`);
  if (id.contact.trim()) out.push(`For: ${id.contact.trim()}`);
  out.push('');
  out.push(spec.title);
  out.push(spec.subtitle);
  out.push('');
  spec.groups.forEach((g) => {
    if (g.label) out.push(g.label.toUpperCase());
    g.lines.forEach((l) => {
      out.push(`  ${l.name}${l.detail ? ' — ' + l.detail : ''}  ${l.amount}`);
    });
    out.push('');
  });
  out.push(`${spec.total.label}: ${spec.total.amount}`);
  if (spec.total.note) out.push(spec.total.note.replace(/\*\*/g, ''));
  out.push('');
  out.push('INCLUDED');
  spec.includes.forEach((i) => out.push(`  · ${i.replace(/\*\*/g, '')}`));
  out.push('');
  out.push('TERMS');
  spec.terms.forEach((i) => out.push(`  · ${i.replace(/\*\*/g, '')}`));
  out.push('');
  out.push('Figures are planning estimates, not a market price. Prices exclude VAT/sales tax where applicable.');
  return out.join('\n');
}

function emailText(spec: QuoteSpec, id: Identity): string {
  const name = id.name.trim() || 'Your name';
  const contact = id.contact.trim() || '[first name]';
  const sign = [name, id.handle.trim(), id.email.trim()].filter(Boolean).join(' · ');
  const body = spec.emailBody.map((p) => p.replace(/\*\*/g, '')).join('\n\n');
  const ps = spec.emailPs ? `\n\n${spec.emailPs.replace(/\*\*/g, '')}` : '';
  return `Subject: ${spec.emailSubject}\n\nHi ${contact},\n\n${body}${ps}\n\n${sign}`;
}

/* ------------------------------------------------------------------- shell */

interface Mounted extends HTMLElement {
  __spec?: QuoteSpec;
  __update?: () => void;
}

export function renderDeliverable(host: HTMLElement | null, spec: QuoteSpec): void {
  if (!host) return;
  const el = host as Mounted;
  el.__spec = spec;

  if (!el.dataset.mounted) {
    const id = loadIdentity();
    el.innerHTML = `
      <div class="deliverable-head">
        <div class="section-label">
          <h2>You leave with two documents</h2>
          <span>free · one click</span>
        </div>
        <p class="deliverable-sub">The numbers above, written as a one-page quote and the email that starts the deal.
          Put your details in once — both carry them, and they are remembered on this device only.</p>
      </div>

      <div class="id-row">
        ${field('q-name', 'Your name', id.name, 'Alex Kim')}
        ${field('q-handle', 'Channel / @handle', id.handle, '@yourchannel')}
        ${field('q-email', 'Reply-to email', id.email, 'you@yourdomain.com', 'email')}
        ${field('q-contact', 'Brand contact', id.contact, 'Anna at Northwind')}
      </div>

      <div class="doc-tabs" role="tablist" aria-label="Your documents">
        <button type="button" role="tab" id="tab-quote" aria-controls="pane-quote" aria-selected="true" data-doc-tab="quote">1 · Quote sheet</button>
        <button type="button" role="tab" id="tab-email" aria-controls="pane-email" aria-selected="false" data-doc-tab="email">2 · Pitch email</button>
      </div>

      <div class="doc-layout">
        <div class="doc-main">
          <div class="doc-stage">
            <div id="pane-quote" role="tabpanel" aria-labelledby="tab-quote" data-pane="quote"></div>
            <div id="pane-email" role="tabpanel" aria-labelledby="tab-email" data-pane="email" hidden></div>
          </div>
          <div class="doc-actions">
            <button class="btn" type="button" data-copy-doc="quote">Copy the quote</button>
            <button class="btn ghost" type="button" data-copy-doc="email">Copy the email</button>
            <button class="btn ghost" type="button" data-print-doc>Print / save as PDF</button>
            <span class="copy-note" role="status" aria-live="polite"></span>
          </div>
        </div>
        <aside class="doc-rail" aria-label="How to send it">
          <h3>How to send it</h3>
          <ol>
            <li><b>Put your details in.</b> Four fields above; both documents update as you type.</li>
            <li><b>Send the email first.</b> The quote is what you attach once they reply — it is not a cold pitch on its own.</li>
            <li><b>Print it to PDF</b> and name the file <code>Name-Quote.pdf</code>. One page beats a deck every time.</li>
          </ol>
          <p class="doc-rail-note">Every figure comes from the calculator above. Change an input and both documents change with it.</p>
          <a class="doc-rail-link" href="#kit">When they say yes — the clause checklist →</a>
        </aside>
      </div>

      <p class="deliverable-foot">${spec.footnote ?? ''}<span class="doc-privacy">Nothing you type here leaves your browser: no upload, no account, no email list.</span></p>

    `;
    el.dataset.mounted = '1';

    const identityInputs: [string, keyof Identity][] = [
      ['q-name', 'name'],
      ['q-handle', 'handle'],
      ['q-email', 'email'],
      ['q-contact', 'contact'],
    ];
    const readAndUpdate = () => {
      const next = loadIdentity();
      identityInputs.forEach(([id2, key]) => {
        const input = el.querySelector<HTMLInputElement>(`#${id2}`);
        if (input) next[key] = input.value;
      });
      saveIdentity(next);
      el.__update?.();
    };
    identityInputs.forEach(([id2]) => {
      const input = el.querySelector<HTMLInputElement>(`#${id2}`);
      input?.addEventListener('input', readAndUpdate);
    });

    // tabs
    const setTab = (which: 'quote' | 'email') => {
      el.querySelectorAll<HTMLButtonElement>('[data-doc-tab]').forEach((b) => {
        const on = b.dataset.docTab === which;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      el.querySelectorAll<HTMLElement>('[data-pane]').forEach((p) => {
        p.hidden = p.dataset.pane !== which;
      });
    };
    el.querySelectorAll<HTMLButtonElement>('[data-doc-tab]').forEach((b) => {
      b.addEventListener('click', () => setTab(b.dataset.docTab as 'quote' | 'email'));
    });

    // copy
    el.querySelectorAll<HTMLButtonElement>('[data-copy-doc]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const s = el.__spec;
        if (!s) return;
        const which = btn.dataset.copyDoc;
        const text = which === 'email' ? emailText(s, loadIdentity()) : quoteText(s, loadIdentity(), today());
        const ok = await copyPlain(text);
        const note = el.querySelector<HTMLElement>('.copy-note');
        if (note) {
          note.textContent = ok
            ? which === 'email'
              ? 'Email copied — paste it into your mail app.'
              : 'Quote copied — paste it into a doc or an email.'
            : 'Select the document and press ⌘C / Ctrl-C.';
          note.classList.add('show');
          window.setTimeout(() => note.classList.remove('show'), 2600);
        }
      });
    });

    // print
    el.querySelector('[data-print-doc]')?.addEventListener('click', () => {
      const active = el.querySelector<HTMLElement>('[data-pane]:not([hidden]) .doc');
      if (!active) return;
      // A single sheet printed from a page full of other things: the print root
      // is a direct child of <body> so print can drop everything else.
      const root = document.createElement('div');
      root.id = 'print-root';
      root.setAttribute('aria-hidden', 'true');
      root.innerHTML = active.outerHTML;
      document.body.appendChild(root);
      const title = document.title;
      document.title = `Quote ${quoteNumber(el.__spec?.tool ?? 'x', today())}`;
      document.body.classList.add('printing-doc');
      const done = () => {
        document.body.classList.remove('printing-doc');
        document.title = title;
        window.removeEventListener('afterprint', done);
        window.setTimeout(() => root.remove(), 500);
      };
      window.addEventListener('afterprint', done);
      window.setTimeout(() => window.print(), 60);
      window.setTimeout(done, 4000);
    });
  }

  const update = () => {
    const s = el.__spec;
    if (!s) return;
    const id = loadIdentity();
    // read live values from the inputs (loadIdentity covers storage, inputs may be ahead)
    const live: Identity = { ...id };
    el.querySelectorAll<HTMLInputElement>('.id-field input').forEach((input) => {
      const key = input.id.replace('q-', '') as keyof Identity;
      live[key] = input.value;
    });
    const date = today();
    const qp = el.querySelector<HTMLElement>('[data-pane="quote"]');
    const ep = el.querySelector<HTMLElement>('[data-pane="email"]');
    if (qp) qp.innerHTML = quoteHtml(s, live, date);
    if (ep) ep.innerHTML = emailHtml(s, live);
  };
  el.__update = update;
  update();
}

async function copyPlain(text: string): Promise<boolean> {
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
