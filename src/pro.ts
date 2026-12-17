// Padiway Pro. Loaded only when the script tag has data-key.
// Checks the license, then adds: your brand in the footer, Describe image, Simplify page and usage stats.
import type { Padiway, ProHooks } from './index';

const API = 'https://padiway-api.musimpanen.id';
const CACHE = 'padiway-pro';
const DAY = 864e5;

const STR: Record<string, Record<string, string>> = {
  en: { ai: 'AI tools', describe: 'Describe image', describeHint: 'Tap an image', simplify: 'Simplify page', simplifyHint: 'Short, plain version', working: 'Working…', note: 'Made by AI. It can make mistakes.', error: 'Could not do that right now. Try again later.', noImage: 'This image cannot be described.', read: 'Read aloud', stop: 'Stop', close: 'Close', simple: 'Simple version' },
  id: { ai: 'Alat AI', describe: 'Jelaskan gambar', describeHint: 'Ketuk gambar', simplify: 'Sederhanakan halaman', simplifyHint: 'Versi singkat dan mudah', working: 'Sedang diproses…', note: 'Dibuat oleh AI. Bisa keliru.', error: 'Belum bisa sekarang. Coba lagi nanti.', noImage: 'Gambar ini tidak bisa dijelaskan.', read: 'Bacakan', stop: 'Berhenti', close: 'Tutup', simple: 'Versi sederhana' },
  ar: { ai: 'أدوات الذكاء الاصطناعي', describe: 'صِف الصورة', describeHint: 'انقر على صورة', simplify: 'بسّط الصفحة', simplifyHint: 'نسخة قصيرة وسهلة', working: 'جارٍ العمل…', note: 'من إنتاج الذكاء الاصطناعي. قد يخطئ.', error: 'تعذّر ذلك الآن. حاول لاحقًا.', noImage: 'لا يمكن وصف هذه الصورة.', read: 'اقرأ بصوت عالٍ', stop: 'إيقاف', close: 'إغلاق', simple: 'نسخة مبسطة' },
};

const ICON_EYE = '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
const ICON_SIMPLE = '<path d="M4 6h16M4 12h10M4 18h6"/><path d="M17 15l2 2 3-4"/>';
const svg = (p: string) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const RTL = new Set(['ar', 'fa', 'ur', 'he']);

const SHEET_CSS = `:host{all:initial}
*{box-sizing:border-box}
.toast{pointer-events:auto;position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:min(520px,calc(100vw - 24px));padding:14px 16px;border-radius:14px;background:#14181f;color:#fff;font:16px/1.5 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);display:grid;gap:8px}
.toast[hidden],.sheet[hidden],.back[hidden]{display:none}
.toast small,.sheet small{color:#c6cbd3;font-size:13px}
.toast .acts{display:flex;gap:8px;justify-content:flex-end}
button{font:inherit;font-weight:600;min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid currentColor;background:none;color:inherit;cursor:pointer}
button.primary{background:var(--c,#1f4fd1);border-color:var(--c,#1f4fd1);color:#fff}
button:focus-visible{outline:3px solid #ffbf47;outline-offset:2px}
.back{pointer-events:auto;position:fixed;inset:0;background:rgba(0,0,0,.45)}
.sheet{pointer-events:auto;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(680px,calc(100vw - 24px));max-height:calc(100vh - 48px);display:flex;flex-direction:column;background:#fff;color:#14181f;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.35);font:19px/1.7 system-ui,sans-serif;overflow:hidden}
.sheet header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px;background:var(--c,#1f4fd1);color:#fff}
.sheet h2{margin:0;font-size:20px}
.sheet .txt{padding:18px 22px;overflow:auto}
.sheet .txt p{margin:0 0 14px}
.sheet footer{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 18px;border-top:1px solid #e3e6eb}
.sheet small{color:#5b6472}
@media (prefers-reduced-motion:no-preference){.toast,.sheet{animation:in .15s ease-out}@keyframes in{from{opacity:0}}}`;

const PAGE_CSS = `html.pw-describe img{cursor:help!important}html.pw-describe img:hover{outline:3px solid #ffbf47!important;outline-offset:2px}`;

interface Cached { key: string; site: string; ok: boolean; until: number }

export function createPro(pw: Padiway): Promise<ProHooks | null> | null {
  const o = pw.opts;
  const key = o.key || '';
  const api = (o.api || API).replace(/\/$/, '');
  const site = location.hostname;
  if (!key) return null;

  const s = () => STR[pw.state.lang] || STR.en;

  // Usage stats: one anonymous count per feature turned on. No cookies, no visitor IDs.
  const hit = (f: string) => {
    try { navigator.sendBeacon?.(`${api}/v1/hit`, JSON.stringify({ key, site, f })); } catch { /* blocked */ }
  };

  const licensed = async (): Promise<boolean> => {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE) || 'null') as Cached | null;
      if (c && c.key === key && c.site === site && c.until > Date.now()) return c.ok;
    } catch { /* ignore */ }
    try {
      const r = await fetch(`${api}/v1/license?key=${encodeURIComponent(key)}&site=${encodeURIComponent(site)}`);
      const j = await r.json() as { ok?: boolean };
      const ok = j.ok === true;
      // Valid answers are kept for a day; a refusal is rechecked after an hour.
      try { localStorage.setItem(CACHE, JSON.stringify({ key, site, ok, until: Date.now() + (ok ? DAY : DAY / 24) })); } catch { /* private mode */ }
      return ok;
    } catch { return false; }
  };

  return licensed().then((ok) => {
    if (!ok) return null;

    // Own shadow root for the toast and the reading sheet, so panel re-renders never wipe them.
    const host = document.createElement('div');
    host.id = 'padiway-pro-root';
    host.setAttribute('style', 'position:fixed;inset:0;pointer-events:none;z-index:2147483647');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${SHEET_CSS}</style>
<div class="toast" role="status" aria-live="polite" hidden></div>
<div class="back" hidden data-x="close"></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="pwp-h" hidden></div>`;
    document.body.appendChild(host);
    const pageStyle = document.createElement('style');
    pageStyle.textContent = PAGE_CSS;
    document.head.appendChild(pageStyle);
    const toast = root.querySelector('.toast') as HTMLElement;
    const sheet = root.querySelector('.sheet') as HTMLElement;
    const back = root.querySelector('.back') as HTMLElement;
    let describing = false;
    let busy = '';
    let lastText = '';
    let lastLang = '';
    let returnFocus: HTMLElement | null = null;

    const setVars = () => {
      host.style.setProperty('--c', o.color);
      const dir = RTL.has(pw.state.lang) ? 'rtl' : 'ltr';
      toast.dir = sheet.dir = dir;
      toast.lang = sheet.lang = pw.state.lang;
    };

    const showToast = (html: string) => { setVars(); toast.innerHTML = html; toast.hidden = false; };
    const hideToast = () => { toast.hidden = true; toast.innerHTML = ''; };

    const call = async (path: string, body: Record<string, unknown>): Promise<string> => {
      const r = await fetch(`${api}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key, site, lang: pw.state.lang, ...body }) });
      const j = await r.json().catch(() => ({})) as { text?: string; error?: string };
      if (!r.ok || !j.text) throw new Error(j.error || String(r.status));
      return j.text;
    };

    const closeSheet = () => {
      sheet.hidden = back.hidden = true;
      pw.hush();
      returnFocus?.focus?.();
    };

    const openSheet = (text: string) => {
      setVars();
      lastText = text;
      lastLang = pw.state.lang;
      const t = s();
      sheet.innerHTML = `<header><h2 id="pwp-h">${esc(t.simple)}</h2><button type="button" data-x="close" aria-label="${esc(t.close)}">×</button></header>
<div class="txt" tabindex="0">${text.split(/\n{2,}|\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim())}</p>`).join('')}</div>
<footer><small>${esc(t.note)}</small><button type="button" class="primary" data-x="read">${esc(t.read)}</button></footer>`;
      sheet.hidden = back.hidden = false;
      returnFocus = document.activeElement as HTMLElement;
      (sheet.querySelector('[data-x="close"]') as HTMLElement).focus();
    };

    root.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('[data-x]') as HTMLElement | null;
      if (!b) return;
      if (b.dataset.x === 'close') closeSheet();
      if (b.dataset.x === 'read') pw.say(lastText, lastLang);
      if (b.dataset.x === 'hide') { hideToast(); pw.hush(); }
    });
    root.addEventListener('keydown', (e) => {
      const k = e as KeyboardEvent;
      if (k.key === 'Escape' && !sheet.hidden) closeSheet();
      if (k.key === 'Tab' && !sheet.hidden) { // keep focus inside the sheet
        const f = [...sheet.querySelectorAll<HTMLElement>('button,[tabindex="0"]')];
        const first = f[0], last = f[f.length - 1];
        if (k.shiftKey && root.activeElement === first) { k.preventDefault(); last.focus(); }
        else if (!k.shiftKey && root.activeElement === last) { k.preventDefault(); first.focus(); }
      }
    });

    const setDescribe = (on: boolean) => {
      describing = on;
      document.documentElement.classList.toggle('pw-describe', on);
      if (!on) hideToast();
      pw.refresh();
    };

    const describe = async (img: HTMLImageElement) => {
      const t = s();
      let src = img.currentSrc || img.src || '';
      if (src.startsWith('blob:') || !src) return showToast(`<span>${esc(t.noImage)}</span>`);
      if (!src.startsWith('data:')) src = new URL(src, location.href).href;
      if (src.startsWith('data:') && src.length > 1_500_000) return showToast(`<span>${esc(t.noImage)}</span>`);
      showToast(`<span>${esc(t.working)}</span>`);
      try {
        const text = await call('/v1/describe', { src, alt: img.alt || '' });
        showToast(`<span>${esc(text)}</span><small>${esc(t.note)}</small><div class="acts"><button type="button" data-x="hide">${esc(t.close)}</button></div>`);
        pw.say(text);
        hit('describe');
      } catch { showToast(`<span>${esc(t.error)}</span><div class="acts"><button type="button" data-x="hide">${esc(t.close)}</button></div>`); }
    };

    const simplify = async () => {
      if (busy) return;
      const { text, lang } = pw.pageText(12000);
      if (!text) return;
      busy = 'simplify';
      pw.refresh();
      try {
        const out = await call('/v1/simplify', { text, source: lang });
        busy = '';
        pw.refresh();
        pw.close();
        openSheet(out);
        hit('simplify');
      } catch {
        busy = '';
        pw.refresh();
        showToast(`<span>${esc(s().error)}</span><div class="acts"><button type="button" data-x="hide">${esc(s().close)}</button></div>`);
      }
    };

    // Count features as they are turned on.
    let prev = { ...pw.state } as Record<string, unknown>;
    const onChange = (e: Event) => {
      const next = (e as CustomEvent).detail as Record<string, unknown>;
      for (const k of Object.keys(next)) {
        if (k === 'lang' || k === 'rate') continue;
        const was = prev[k], now = next[k];
        if (now && now !== 'off' && now !== was) hit(k);
      }
      if (next.lang !== prev.lang) hit(`lang:${next.lang}`);
      prev = { ...next };
    };
    document.addEventListener('padiway:change', onChange);

    const brandFooter = (): string | null => {
      const name = o.brandName, logo = o.brandLogo, url = o.brandUrl;
      if (!name && !logo) return '';
      const img = logo ? `<img src="${esc(logo)}" alt="" style="width:20px;height:20px;object-fit:contain;flex:none">` : '';
      const inner = `${img}<span><b>${esc(name || '')}</b></span>`;
      return url && /^https?:\/\//.test(url)
        ? `<a class="brand" href="${esc(url)}" target="_blank" rel="noopener">${inner}</a>`
        : `<span class="brand">${inner}</span>`;
    };

    hit('pro');

    return {
      destroy() {
        document.removeEventListener('padiway:change', onChange);
        document.documentElement.classList.remove('pw-describe');
        host.remove();
        pageStyle.remove();
      },
      footer: brandFooter,
      section() {
        const t = s();
        const sim = busy === 'simplify';
        return `<div class="sec"><h3>${esc(t.ai)}</h3><div class="grid">
<button type="button" class="tile" data-act="pro-describe" aria-pressed="${describing}">${svg(ICON_EYE)}<span>${esc(t.describe)}<br><small>${esc(t.describeHint)}</small></span></button>
<button type="button" class="tile" data-act="pro-simplify" ${sim ? 'aria-busy="true"' : ''}>${svg(ICON_SIMPLE)}<span>${esc(t.simplify)}<br><small>${esc(sim ? t.working : t.simplifyHint)}</small></span></button>
</div></div>`;
      },
      act(name) {
        if (name === 'toggle') { hit('open'); return false; }
        if (name === 'pro-describe') { setDescribe(!describing); if (describing) pw.close(); return true; }
        if (name === 'pro-simplify') { simplify(); return true; }
        if (name === 'reset' && describing) setDescribe(false);
        return false;
      },
      pageClick(e) {
        if (!describing) return false;
        const img = (e.target as HTMLElement).closest('img') as HTMLImageElement | null;
        if (!img) return false;
        e.preventDefault();
        e.stopPropagation();
        describe(img);
        return true;
      },
    };
  });
}

const W = window as unknown as { Padiway?: typeof Padiway };
W.Padiway?.registerPro(createPro);
