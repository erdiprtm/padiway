import { PAGE_CSS, UI_CSS } from './styles';
import { LANGS as BUILTIN, NAMES, ALL, en } from './i18n';

declare const __VERSION__: string;

type Dict = typeof en;
type Contrast = 'off' | 'high' | 'dark' | 'light';

export interface State {
  textSize: number; // 0..3
  spacing: number; // 0..2
  contrast: Contrast;
  easy: boolean;
  font: boolean;
  motion: boolean;
  guide: boolean;
  dataSaver: boolean;
  reading: boolean;
  cursor: boolean;
  saturation: number; // 0 off, 1 low, 2 gray
  align: boolean;
  rate: number;
  lang: string;
}

export interface Options {
  lang?: string; // toolbar UI language: en | id | ar | any added via addLanguage
  position?: 'left' | 'right' | 'none';
  color?: string;
  offsetX?: number;
  offsetY?: number;
  trigger?: string; // CSS selector of your own button that opens the panel
  skipLink?: boolean;
  storageKey?: string;
  // Pro: license key, API address and your own brand for the panel footer.
  key?: string;
  api?: string;
  brandName?: string;
  brandLogo?: string;
  brandUrl?: string;
}

// Pro plugs into the panel through these hooks (see src/pro.ts).
export interface ProHooks {
  footer?(): string | null; // HTML for the footer brand, or null to keep the free credit
  section?(): string; // extra panel section HTML
  act?(name: string, btn: HTMLElement): boolean; // handle a data-act button; true when handled
  pageClick?(e: MouseEvent): boolean; // handle a page click; true when handled
  destroy?(): void;
}
export type ProFactory = (pw: Padiway) => ProHooks | Promise<ProHooks | null> | null;
let proFactory: ProFactory | null = null;
const proWaiting: Padiway[] = [];

const LANGS: Record<string, Dict> = { ...(BUILTIN as Record<string, Dict>) };
const RTL = new Set(['ar', 'fa', 'ur', 'he']);
const SCALES = [1, 1.15, 1.3, 1.5];
const CONTRASTS: Contrast[] = ['off', 'high', 'dark', 'light'];
const RATES = [0.8, 1, 1.25];
const ROOT_ID = 'padiway-root';
const SITE = 'https://erdiprtm.github.io/padiway/';
// Musimpanen Intelligence sun mark, used in the panel footer.
const MARK = '<svg class="mark" viewBox="10 10 44 44" aria-hidden="true"><defs><linearGradient id="pw-sun" x1="0" y1="10" x2="0" y2="54" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FF5F2E"/><stop offset=".35" stop-color="#FF3D9A"/><stop offset=".62" stop-color="#00D68F"/><stop offset="1" stop-color="#0A5CFF"/></linearGradient><mask id="pw-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="#fff"/><path d="M2 34C20 28 44 28 62 34M2 43C20 37 44 37 62 43M2 52C20 46 44 46 62 52" stroke="#000" stroke-width="4.5" fill="none"/></mask></defs><circle cx="32" cy="32" r="22" fill="url(#pw-sun)" mask="url(#pw-cut)"/></svg>';
// Where on-demand language files live. Set from the script tag's src; npm users fall back to jsDelivr.
let i18nBase = `https://cdn.jsdelivr.net/npm/padiway@${typeof __VERSION__ === 'string' ? __VERSION__ : 'latest'}/dist/i18n/`;
export function setI18nBase(url: string) { i18nBase = url.endsWith('/') ? url : url + '/'; }
// pro.js sits next to the i18n folder.
function loadPro() {
  if (proFactory || document.getElementById('padiway-pro')) return;
  (window as unknown as { Padiway?: unknown }).Padiway ||= Padiway;
  const sc = document.createElement('script');
  sc.id = 'padiway-pro';
  sc.src = i18nBase.replace(/i18n\/$/, 'pro.js');
  sc.async = true;
  document.head.appendChild(sc);
}
const pending: Record<string, Promise<void>> = {};
export function loadLanguage(code: string): Promise<void> {
  if (LANGS[code] || !ALL.includes(code)) return Promise.resolve();
  (window as unknown as { Padiway?: unknown }).Padiway ||= Padiway;
  return (pending[code] ||= new Promise<void>((res) => {
    const sc = document.createElement('script');
    sc.src = `${i18nBase}${code}.js`;
    sc.async = true;
    sc.onload = sc.onerror = () => res();
    document.head.appendChild(sc);
  }));
}

const DEFAULTS: State = {
  textSize: 0, spacing: 0, contrast: 'off', easy: false, font: false, motion: false,
  guide: false, dataSaver: false, reading: false, cursor: false, saturation: 0, align: false, rate: 1, lang: '',
};

const ICONS: Record<string, string> = {
  person: '<circle cx="12" cy="4.5" r="2"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5m0 0l-3.5 6.5M12 15l3.5 6.5"/>',
  text: '<path d="M4 18L9 6l5 12M6 14h6M15 18l3-7 3 7M16 16h4"/>',
  spacing: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 000 18z" fill="currentColor"/>',
  easy: '<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M8 12h8"/>',
  font: '<path d="M5 19V6h7a4 4 0 010 8H5M12 14l5 5"/>',
  motion: '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>',
  guide: '<path d="M3 10h18M3 14h18M6 6h12M6 18h8"/>',
  data: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6M4 4l16 16"/>',
  read: '<path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
  outline: '<path d="M4 6h16M8 12h12M12 18h8"/>',
  cursor: '<path d="M5 3l14 8-6 1.5L10 19z"/>',
  sat: '<path d="M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z"/>',
  align: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
};

// Presets: one tap sets several options for a common need.
const PROFILES: Record<string, Partial<State>> = {
  pLowVision: { textSize: 2, contrast: 'high', easy: true, cursor: true },
  pSenior: { textSize: 1, spacing: 1, easy: true, motion: true },
  pReading: { font: true, spacing: 2, align: true, guide: true },
  pMotion: { motion: true, saturation: 1 },
};

function icon(name: string, cls = 'ico') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}

function normLang(c: string) {
  const k = c.toLowerCase().split(/[-_]/)[0];
  return k === 'tl' ? 'fil' : k === 'in' ? 'id' : k;
}
function pickLang(wanted?: string): string {
  const cands = [wanted, document.documentElement.lang, ...(navigator.languages || [navigator.language])];
  for (const c of cands) {
    if (!c) continue;
    const k = normLang(c);
    if (LANGS[k] || ALL.includes(k)) return k;
  }
  return 'en';
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export class Padiway {
  state: State;
  opts: Required<Pick<Options, 'position' | 'color' | 'offsetX' | 'offsetY' | 'skipLink' | 'storageKey'>> & Omit<Options, 'position' | 'color' | 'offsetX' | 'offsetY' | 'skipLink' | 'storageKey'>;
  pro: ProHooks | null = null;
  private host!: HTMLElement;
  private root!: ShadowRoot;
  private pageStyle!: HTMLStyleElement;
  private sizeOrig = new Map<HTMLElement, { fs: string; lh: string }>();
  private observer?: MutationObserver;
  private mutTimer = 0;
  private destroyed = false;
  private speaking: HTMLElement | null = null;
  private lastFocus: HTMLElement | null = null;
  private listeners: Array<() => void> = [];

  constructor(options: Options = {}) {
    this.opts = {
      position: 'right', color: '#1f4fd1', offsetX: 20, offsetY: 20, skipLink: true,
      storageKey: 'padiway',
      ...(Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined)) as Options),
    };
    const o = this.opts;
    if (!['left', 'right', 'none'].includes(o.position)) o.position = 'right';
    if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', o.color)) o.color = '#1f4fd1';
    o.offsetX = Number.isFinite(+o.offsetX) ? +o.offsetX : 20;
    o.offsetY = Number.isFinite(+o.offsetY) ? +o.offsetY : 20;
    this.state = this.clean(this.load());
    if (!this.state.lang) this.state.lang = pickLang(options.lang);
    this.mount();
    this.applyAll();
    if (!LANGS[this.state.lang]) loadLanguage(this.state.lang).then(() => this.render());
    if (o.key) { if (proFactory) this.startPro(); else { proWaiting.push(this); loadPro(); } }
  }

  // ---------- Pro ----------
  static registerPro(f: ProFactory) {
    proFactory = f;
    proWaiting.splice(0).forEach((pw) => pw.startPro());
  }
  private async startPro() {
    if (!proFactory || this.destroyed) return;
    try { this.pro = (await proFactory(this)) || null; } catch { this.pro = null; }
    if (this.pro && !this.destroyed) this.render();
  }
  /** Shadow root of the panel, for Pro UI. */
  get ui(): ShadowRoot { return this.root; }
  /** Re-draw the panel. */
  refresh() { this.render(); }
  /** Read text aloud in the given language, with the visitor's speed. */
  say(text: string, lang = this.state.lang) { return this.speak(this.chunk(text), lang); }
  /** Stop reading aloud. */
  hush() { this.stopSpeech(); }
  /** Main text of the page, without the toolbar or navigation. */
  pageText(max = 12000) {
    const main = document.querySelector<HTMLElement>('main,[role="main"],article') || document.body;
    const clone = main.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(`#${ROOT_ID},script,style,noscript,nav,.pw-skip,.pw-img-btn,[aria-hidden="true"]`).forEach((n) => n.remove());
    const text = (main === document.body ? clone.textContent : main.innerText) || '';
    return { text: text.replace(/\s+/g, ' ').trim().slice(0, max), lang: this.textLang(main) };
  }

  // ---------- storage ----------
  private load(): Partial<State> {
    try { return JSON.parse(localStorage.getItem(this.opts.storageKey) || '{}'); } catch { return {}; }
  }
  // Never trust stored values: keep only known keys with valid values.
  private clean(raw: Partial<State>): State {
    const s = { ...DEFAULTS };
    const int = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max ? (v as number) : 0);
    s.textSize = int(raw.textSize, 3);
    s.spacing = int(raw.spacing, 2);
    s.saturation = int(raw.saturation, 2);
    s.contrast = CONTRASTS.includes(raw.contrast as Contrast) ? (raw.contrast as Contrast) : 'off';
    s.rate = RATES.includes(raw.rate as number) ? (raw.rate as number) : 1;
    for (const k of ['easy', 'font', 'motion', 'guide', 'dataSaver', 'reading', 'cursor', 'align'] as const) s[k] = raw[k] === true;
    s.lang = typeof raw.lang === 'string' && (ALL.includes(raw.lang) || LANGS[raw.lang]) ? raw.lang : '';
    return s;
  }
  private save() {
    try { localStorage.setItem(this.opts.storageKey, JSON.stringify(this.state)); } catch { /* private mode */ }
  }
  get t(): Dict { return LANGS[this.state.lang] || en; }

  // ---------- public API ----------
  set<K extends keyof State>(key: K, value: State[K]) {
    this.state[key] = value;
    this.save();
    this.applyAll();
    this.render();
  }
  open() {
    this.lastFocus = document.activeElement as HTMLElement;
    this.render(); // refresh the page outline
    this.panel.hidden = false;
    this.setExpanded(true);
    (this.panel.querySelector('.x') as HTMLElement)?.focus();
  }
  close() { this.panel.hidden = true; this.setExpanded(false); (this.lastFocus || this.trigger)?.focus?.(); }
  private setExpanded(on: boolean) {
    this.trigger?.setAttribute('aria-expanded', String(on));
    if (this.opts.trigger) document.querySelectorAll(this.opts.trigger).forEach((el) => el.setAttribute('aria-expanded', String(on)));
  }
  toggle() { this.panel.hidden ? this.open() : this.close(); }
  reset() { const lang = this.state.lang; this.stopSpeech(); this.state = { ...DEFAULTS, lang }; this.save(); this.applyAll(); this.render(); }
  // Removes the toolbar and undoes its page changes, but keeps the visitor's saved settings.
  destroy() {
    this.destroyed = true;
    this.pro?.destroy?.();
    this.pro = null;
    clearTimeout(this.mutTimer);
    this.observer?.disconnect();
    this.stopSpeech();
    const saved = this.state;
    this.state = { ...DEFAULTS, lang: saved.lang };
    this.applyAll();
    this.state = saved;
    this.listeners.forEach((off) => off());
    this.observer?.disconnect();
    this.host.remove();
    this.pageStyle.remove();
    document.querySelector('.pw-skip')?.remove();
  }
  static addLanguage(code: string, dict: Partial<Dict>, name?: string) {
    LANGS[code] = { ...en, ...dict, _name: name || dict._name || code } as Dict;
  }
  static get languages() { return [...new Set([...ALL, ...Object.keys(LANGS)])]; }
  async setLanguage(code: string) {
    await loadLanguage(code);
    this.set('lang', LANGS[code] ? code : 'en');
  }

  // ---------- mount ----------
  private get panel() { return this.root.querySelector('.panel') as HTMLElement; }
  private get trigger() { return this.root.querySelector('.trigger') as HTMLElement | null; }

  private on(target: EventTarget, type: string, fn: EventListener, opt?: AddEventListenerOptions | boolean) {
    target.addEventListener(type, fn, opt);
    this.listeners.push(() => target.removeEventListener(type, fn, opt));
  }

  private mount() {
    this.pageStyle = document.createElement('style');
    this.pageStyle.id = 'padiway-page';
    this.pageStyle.textContent = PAGE_CSS;
    document.head.appendChild(this.pageStyle);

    this.host = document.createElement('div');
    this.host.id = ROOT_ID;
    this.host.setAttribute('style', 'position:fixed;inset:0;pointer-events:none;z-index:2147483646');
    this.root = this.host.attachShadow({ mode: 'open' });
    document.body.appendChild(this.host);
    this.render();

    if (this.opts.skipLink) this.addSkipLink();

    this.on(this.root, 'click', (e) => this.onUiClick(e as MouseEvent));
    this.on(this.root, 'change', (e) => {
      const el = e.target as HTMLSelectElement;
      if (el.name === 'lang') this.setLanguage(el.value).then(() => { this.panel.hidden = false; (this.root.querySelector('select') as HTMLElement)?.focus(); });
    });
    this.on(this.root, 'keydown', (e) => { if ((e as KeyboardEvent).key === 'Escape' && !this.panel.hidden) this.close(); });
    this.on(document, 'keydown', (e) => {
      const k = e as KeyboardEvent;
      if (k.key === 'Escape' && this.speaking) this.stopSpeech();
      // Alt+A, but not AltGr (Ctrl+Alt) and not while typing: keeps ą, å and similar characters working.
      const tgt = k.target as HTMLElement | null;
      const typing = !!tgt && (tgt.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName));
      if (k.altKey && !k.ctrlKey && !k.metaKey && k.code === 'KeyA' && !typing) { k.preventDefault(); this.toggle(); }
    });
    this.on(document, 'click', (e) => this.onPageClick(e as MouseEvent), true);
    this.on(document, 'pointermove', (e) => this.moveGuide((e as PointerEvent).clientY), { passive: true });
    this.on(document, 'touchmove', (e) => this.moveGuide((e as TouchEvent).touches[0]?.clientY ?? 0), { passive: true });
    if (this.opts.trigger) {
      document.querySelectorAll<HTMLElement>(this.opts.trigger).forEach((el) => {
        el.setAttribute('aria-haspopup', 'dialog');
        this.on(el, 'click', (e) => { e.preventDefault(); this.toggle(); });
      });
    }

    this.observer = new MutationObserver((muts) => {
      if (!muts.some((m) => [...m.addedNodes].some((n) => n !== this.host && n.nodeType === 1))) return;
      clearTimeout(this.mutTimer);
      this.mutTimer = window.setTimeout(() => this.applyDynamic(), 700);
    });
    this.observer.observe(document.body, { childList: true, subtree: true });
  }

  // ---------- render (shadow UI) ----------
  private render() {
    const t = this.t, s = this.state, o = this.opts;
    const dir = RTL.has(s.lang) ? 'rtl' : 'ltr';
    const side = o.position === 'left' ? 'left' : 'right';
    const dots = (n: number, max: number) => `<span class="dots" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
    const tile = (key: string, ic: string, label: string, pressed: boolean, extra = '') =>
      `<button type="button" class="tile" data-act="${key}" aria-pressed="${pressed}">${icon(ic)}<span>${esc(label)}${extra}</span></button>`;
    const contrastName = { off: t.contrastOff, high: t.contrastHigh, dark: t.contrastDark, light: t.contrastLight }[s.contrast];
    const wasOpen = this.root.querySelector('.panel') && !this.panel.hidden;
    const fa = this.root.activeElement as HTMLElement | null;
    const focusSel = fa?.dataset?.act ? `[data-act="${fa.dataset.act}"]${fa.dataset.p ? `[data-p="${fa.dataset.p}"]` : ''}` : fa?.id === 'pw-lang' ? '#pw-lang' : '';

    this.root.innerHTML = `<style>${UI_CSS}</style>
<div class="wrap" dir="${dir}" lang="${s.lang}" style="--pw-color:${esc(o.color)};--pw-x:${o.offsetX}px;--pw-y:${o.offsetY}px">
  <div class="guide" ${s.guide ? '' : 'hidden'}></div>
  <div class="pill" role="status" ${s.reading || this.speaking ? '' : 'hidden'}><span>${esc(this.speaking ? t.readAloud : t.tapToRead)}</span><button type="button" data-act="stopRead">${esc(t.stop)}</button></div>
  ${o.position === 'none' ? '' : `<button type="button" class="trigger ${side}" aria-label="${esc(t.open)}" aria-haspopup="dialog" aria-expanded="${!!wasOpen}" aria-controls="pw-panel" data-act="toggle">${icon('person', 'ico')}</button>`}
  <div class="panel ${side}" id="pw-panel" role="dialog" aria-labelledby="pw-title" ${wasOpen ? '' : 'hidden'}>
    <div class="head"><h2 id="pw-title">${esc(t.title)}</h2><button type="button" class="x" data-act="close" aria-label="${esc(t.close)}">×</button></div>
    <div class="body">
      <div class="sec" style="margin-top:0"><h3>${esc(t.profiles)}</h3><div class="grid">${Object.keys(PROFILES).map((k) => `<button type="button" class="btn" data-act="profile" data-p="${k}" aria-pressed="${this.profileOn(k)}">${esc((t as Record<string, string>)[k])}</button>`).join('')}</div></div>
      <div class="grid" style="margin-top:12px">
        ${tile('textSize', 'text', t.textSize, s.textSize > 0, dots(s.textSize, 3) + `<span class="sr">${esc(t.level)} ${s.textSize}/3</span>`)}
        ${tile('spacing', 'spacing', t.spacing, s.spacing > 0, dots(s.spacing, 2) + `<span class="sr">${esc(t.level)} ${s.spacing}/2</span>`)}
        ${tile('contrast', 'contrast', t.contrast, s.contrast !== 'off', `<br><small>${esc(contrastName)}</small>`)}
        ${tile('easy', 'easy', t.easy, s.easy, `<br><small>${esc(t.easyHint)}</small>`)}
        ${tile('reading', 'read', t.readAloud, s.reading, `<br><small>${esc(t.tapToRead)}</small>`)}
        ${tile('dataSaver', 'data', t.dataSaver, s.dataSaver, `<br><small>${esc(t.dataSaverHint)}</small>`)}
        ${tile('font', 'font', t.font, s.font)}
        ${tile('motion', 'motion', t.motion, s.motion)}
        ${tile('guide', 'guide', t.guide, s.guide)}
        ${tile('cursor', 'cursor', t.cursor, s.cursor)}
        ${tile('saturation', 'sat', t.saturation, s.saturation > 0, `<br><small>${esc([t.contrastOff, t.satLow, t.satGray][s.saturation])}</small>`)}
        ${tile('align', 'align', t.align, s.align)}
      </div>
      <div class="row">
        <button type="button" class="btn primary" data-act="readPage">${esc(this.speaking ? t.stop : t.readPage)}</button>
        <button type="button" class="btn" data-act="rate" aria-label="${esc(t.speed)} ${s.rate}x">${esc(t.speed)} ${s.rate}×</button>
      </div>
      <p class="note" id="pw-novoice" hidden>${esc(t.noVoice)}</p>
      <div class="sec">
        <h3>${esc(t.outline)}</h3>
        <ul class="outline">${this.outlineHtml()}</ul>
      </div>
      <div class="sec row" style="align-items:center">
        <label for="pw-lang" style="font-weight:600">${esc(t.language)}</label>
        <select id="pw-lang" name="lang">${Padiway.languages.map((k) => `<option value="${k}" ${k === s.lang ? 'selected' : ''}>${esc(LANGS[k]?._name || NAMES[k] || k)}</option>`).join('')}</select>
      </div>
      ${this.pro?.section?.() || ''}
      <div class="row"><button type="button" class="btn" data-act="reset">${esc(t.reset)}</button></div>
    </div>
    <div class="foot">${this.footBrand(t)}<span aria-hidden="true">Alt+A</span></div>
  </div>
</div>`;
    if (focusSel) (this.root.querySelector(focusSel) as HTMLElement)?.focus();
    const skip = document.querySelector('.pw-skip');
    if (skip) skip.textContent = t.skip;
  }

  private footBrand(t: Dict) {
    const custom = this.pro?.footer?.();
    if (custom != null) return custom;
    return `<a class="brand" href="${SITE}" target="_blank" rel="noopener" dir="ltr" lang="en" title="${esc(t.about)}">${MARK}<span><b>Padiway</b> <small>by Musimpanen Intelligence</small></span></a>`;
  }

  private profileOn(k: string) {
    const p = PROFILES[k] as Record<string, unknown>;
    return Object.keys(p).every((key) => (this.state as unknown as Record<string, unknown>)[key] === p[key]);
  }

  private headings: HTMLElement[] = [];
  private outlineHtml() {
    this.headings = [...document.querySelectorAll<HTMLElement>('h1,h2,h3')].filter((h) => h.offsetParent !== null && h.innerText.trim());
    if (!this.headings.length) return `<li><span style="display:block;padding:10px 12px;font-size:14px">${esc(this.t.noHeadings)}</span></li>`;
    return this.headings.slice(0, 60).map((h, i) => `<li><button type="button" class="l${h.tagName[1]}" data-act="goto" data-i="${i}">${esc(h.innerText.trim().slice(0, 80))}</button></li>`).join('');
  }

  private onUiClick(e: MouseEvent) {
    const btn = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
    if (!btn) return;
    const s = this.state;
    if (this.pro?.act?.(btn.dataset.act!, btn)) return;
    switch (btn.dataset.act) {
      case 'toggle': return this.toggle();
      case 'close': return this.close();
      case 'textSize': return this.set('textSize', (s.textSize + 1) % 4);
      case 'spacing': return this.set('spacing', (s.spacing + 1) % 3);
      case 'contrast': return this.set('contrast', CONTRASTS[(CONTRASTS.indexOf(s.contrast) + 1) % CONTRASTS.length]);
      case 'saturation': return this.set('saturation', (s.saturation + 1) % 3);
      case 'profile': {
        const p = PROFILES[btn.dataset.p!];
        if (!p) return;
        const on = this.profileOn(btn.dataset.p!);
        const next = on ? { ...DEFAULTS, lang: s.lang, rate: s.rate } : { ...s, ...p };
        this.state = next as State; this.save(); this.applyAll(); this.render();
        return;
      }
      case 'easy': case 'font': case 'motion': case 'guide': case 'dataSaver': case 'reading': case 'cursor': case 'align': {
        const k = btn.dataset.act as 'easy';
        if (k === ('reading' as string) && s.reading) this.stopSpeech();
        return this.set(k, !s[k]);
      }
      case 'rate': return this.set('rate', RATES[(RATES.indexOf(s.rate) + 1) % RATES.length] ?? 1);
      case 'readPage': return this.speaking ? this.stopSpeech() : this.readPage();
      case 'stopRead': this.stopSpeech(); if (s.reading) this.set('reading', false); return;
      case 'reset': return this.reset();
      case 'goto': {
        const h = this.headings[Number(btn.dataset.i)];
        if (!h) return;
        this.close();
        if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
        h.scrollIntoView({ block: 'start' });
        h.focus();
      }
    }
  }

  // ---------- apply features to the page ----------
  private applyAll() {
    const s = this.state, cl = document.documentElement.classList;
    const toggle = (c: string, on: boolean) => cl.toggle(c, on);
    toggle('pw-spacing-1', s.spacing === 1);
    toggle('pw-spacing-2', s.spacing === 2);
    CONTRASTS.forEach((c) => toggle(`pw-contrast-${c}`, s.contrast === c && c !== 'off'));
    toggle('pw-easy', s.easy);
    toggle('pw-font', s.font);
    toggle('pw-motion', s.motion);
    toggle('pw-data', s.dataSaver);
    toggle('pw-reading', s.reading);
    toggle('pw-cursor', s.cursor);
    toggle('pw-align', s.align);
    toggle('pw-sat-1', s.saturation === 1);
    toggle('pw-sat-2', s.saturation === 2);
    if (s.motion) document.querySelectorAll('video').forEach((v) => { if (v.autoplay || !v.paused) v.pause(); });
    this.applyTextSize();
    this.applyDataSaver();
    // Let pages react to changes (e.g. sync their own controls).
    document.dispatchEvent(new CustomEvent('padiway:change', { detail: { ...s } }));
  }

  private applyDynamic() {
    if (this.destroyed) return;
    this.applyTextSize(true);
    this.applyDataSaver();
  }

  // Scale text in px so it works on sites that size text in px, em or rem.
  // Originals are read in one pass at scale 1, then written, so nesting is never double-scaled.
  private applyTextSize(refresh = false) {
    const scale = SCALES[this.state.textSize] || 1;
    if (refresh && scale === 1) return;
    this.sizeOrig.forEach((o, el) => {
      el.style.removeProperty('font-size');
      el.style.removeProperty('line-height');
      if (o.fs) el.style.setProperty('font-size', o.fs);
      if (o.lh) el.style.setProperty('line-height', o.lh);
    });
    this.sizeOrig.clear();
    if (scale === 1) return;
    const targets: Array<[HTMLElement, number, number]> = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    for (let n = walker.nextNode() as HTMLElement | null; n; n = walker.nextNode() as HTMLElement | null) {
      if (n === this.host || n.closest?.('svg') || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|BR|IMG|VIDEO|CANVAS|IFRAME)$/.test(n.tagName)) continue;
      const hasText = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim()) || /^(INPUT|BUTTON|SELECT|TEXTAREA)$/.test(n.tagName);
      if (!hasText) continue;
      const cs = getComputedStyle(n);
      const fs = parseFloat(cs.fontSize);
      const lh = cs.lineHeight.endsWith('px') ? parseFloat(cs.lineHeight) : 0;
      if (fs) targets.push([n, fs, lh]);
    }
    for (const [el, fs, lh] of targets) {
      this.sizeOrig.set(el, { fs: el.style.fontSize, lh: el.style.lineHeight });
      el.style.setProperty('font-size', `${(fs * scale).toFixed(1)}px`, 'important');
      if (lh && lh < fs * scale * 1.25) el.style.setProperty('line-height', '1.4', 'important');
    }
  }

  // Data saver: park image sources until tapped. Saves data for images that have not loaded yet.
  private applyDataSaver() {
    const on = this.state.dataSaver;
    if (!on) {
      document.querySelectorAll<HTMLButtonElement>('.pw-img-btn').forEach((b) => this.revealMedia(b));
      return;
    }
    document.querySelectorAll<HTMLImageElement | HTMLVideoElement>('img:not([data-pw-shown]),video:not([data-pw-shown])').forEach((m) => {
      if (m.dataset.pwParked || this.host.contains(m)) return;
      const r = m.getBoundingClientRect();
      if (m instanceof HTMLImageElement && r.width > 0 && r.width < 48 && r.height < 48) return; // keep icons
      m.dataset.pwParked = '1';
      if (m instanceof HTMLImageElement) {
        if (m.getAttribute('srcset')) { m.dataset.pwSrcset = m.getAttribute('srcset')!; m.removeAttribute('srcset'); }
        if (!m.complete && m.getAttribute('src')) { m.dataset.pwSrc = m.getAttribute('src')!; m.removeAttribute('src'); }
      } else { m.preload = 'none'; m.pause(); }
      if (m.parentElement instanceof HTMLPictureElement) {
        m.parentElement.querySelectorAll('source[srcset]').forEach((src) => { (src as HTMLElement).dataset.pwSrcset = src.getAttribute('srcset')!; src.removeAttribute('srcset'); });
      }
      m.style.setProperty('display', 'none', 'important');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pw-img-btn';
      const alt = m instanceof HTMLImageElement ? m.alt.trim() : '';
      b.textContent = `▣ ${this.t.showImage}${alt ? `: ${alt}` : ''}`;
      b.addEventListener('click', () => this.revealMedia(b, true));
      m.before(b);
    });
  }

  private revealMedia(b: HTMLButtonElement, keep = false) {
    const m = b.nextElementSibling as HTMLImageElement | HTMLVideoElement | null;
    if (m && m.dataset.pwParked) {
      if (m.dataset.pwSrcset) m.setAttribute('srcset', m.dataset.pwSrcset);
      if (m.dataset.pwSrc) m.setAttribute('src', m.dataset.pwSrc);
      m.parentElement?.querySelectorAll<HTMLElement>('source[data-pw-srcset]').forEach((src) => { src.setAttribute('srcset', src.dataset.pwSrcset!); delete src.dataset.pwSrcset; });
      delete m.dataset.pwParked; delete m.dataset.pwSrc; delete m.dataset.pwSrcset;
      m.style.removeProperty('display');
      if (keep) m.dataset.pwShown = '1';
    }
    b.remove();
  }

  private addSkipLink() {
    if (document.querySelector('.pw-skip')) return;
    const existing = [...document.querySelectorAll('a[href^="#"]')].slice(0, 3).some((a) => /skip|lompat|main|content/i.test(a.textContent || ''));
    if (existing) return;
    const target = document.querySelector<HTMLElement>('main,[role="main"],#main,#content,h1');
    if (!target) return;
    if (!target.id) target.id = 'pw-main';
    const a = document.createElement('a');
    a.className = 'pw-skip';
    a.href = `#${target.id}`;
    a.textContent = this.t.skip;
    a.addEventListener('click', () => { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1'); setTimeout(() => target.focus(), 0); });
    document.body.prepend(a);
  }

  private moveGuide(y: number) {
    if (!this.state.guide) return;
    const g = this.root.querySelector('.guide') as HTMLElement | null;
    if (g) g.style.top = `${y}px`;
  }

  // ---------- read aloud ----------
  private voiceFor(lang: string): SpeechSynthesisVoice | null | undefined {
    if (!('speechSynthesis' in window)) return undefined;
    const voices = speechSynthesis.getVoices();
    const base = lang.toLowerCase().split('-')[0];
    // Android often reports Indonesian as "in-ID"
    const alias = ({ id: ['id', 'in'], he: ['he', 'iw'], fil: ['fil', 'tl'], tl: ['fil', 'tl'], jv: ['jv', 'jw'] } as Record<string, string[]>)[base] || [base];
    return voices.find((v) => alias.includes(v.lang.toLowerCase().split(/[-_]/)[0])) || (voices.length ? null : undefined);
  }

  private textLang(el: Element) {
    return (el.closest('[lang]') as HTMLElement | null)?.lang || document.documentElement.lang || this.state.lang;
  }

  // Voices load async on many phones; wait briefly for them before deciding.
  private voicesReady(): Promise<void> {
    if (speechSynthesis.getVoices().length) return Promise.resolve();
    return new Promise((res) => {
      const done = () => { speechSynthesis.removeEventListener('voiceschanged', done); res(); };
      speechSynthesis.addEventListener('voiceschanged', done);
      setTimeout(done, 1000);
    });
  }

  private async speak(chunks: string[], lang: string, el?: HTMLElement) {
    if (!('speechSynthesis' in window) || !chunks.length) return this.noVoice();
    speechSynthesis.cancel();
    await this.voicesReady();
    if (!speechSynthesis.getVoices().length) return this.noVoice();
    const voice = this.voiceFor(lang);
    if (voice === null) return this.noVoice();
    this.setSpeaking(el || document.body);
    chunks.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice?.lang || lang;
      if (voice) u.voice = voice;
      u.rate = this.state.rate;
      if (i === chunks.length - 1) u.onend = u.onerror = () => this.setSpeaking(null);
      speechSynthesis.speak(u);
    });
  }

  private setSpeaking(el: HTMLElement | null) {
    this.speaking?.classList.remove('pw-speaking');
    this.speaking = el;
    if (el && el !== document.body) el.classList.add('pw-speaking');
    this.render();
  }

  private stopSpeech() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (this.speaking) this.setSpeaking(null);
  }

  private noVoice() {
    const n = this.root.getElementById('pw-novoice');
    if (n) n.hidden = false;
    const pill = this.root.querySelector('.pill span');
    if (pill) { pill.textContent = this.t.noVoice; (pill.parentElement as HTMLElement).hidden = false; }
  }

  private chunk(text: string): string[] {
    const parts = text.replace(/\s+/g, ' ').trim().match(/[^.!?。؟]+[.!?。؟]*/g) || [];
    const out: string[] = [];
    for (const p of parts) {
      const last = out[out.length - 1];
      if (last && last.length + p.length < 200) out[out.length - 1] = last + ' ' + p.trim();
      else out.push(p.trim());
    }
    return out.filter(Boolean);
  }

  private readPage() {
    const main = document.querySelector<HTMLElement>('main,[role="main"],article') || document.body;
    const clone = main.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(`#${ROOT_ID},script,style,noscript,nav,.pw-skip,.pw-img-btn,[aria-hidden="true"]`).forEach((n) => n.remove());
    const text = (main === document.body ? clone.textContent : main.innerText) || '';
    this.speak(this.chunk(text), this.textLang(main));
  }

  private onPageClick(e: MouseEvent) {
    if (!e.composedPath().includes(this.host) && this.pro?.pageClick?.(e)) return;
    if (!this.state.reading || e.composedPath().includes(this.host)) return;
    const target = e.target as HTMLElement;
    if (target.closest('.pw-img-btn,.pw-skip')) return;
    const el = target.closest<HTMLElement>('p,li,h1,h2,h3,h4,h5,h6,td,th,dt,dd,blockquote,figcaption,label,button,a,summary,span,div');
    const text = (el?.innerText || '').trim();
    if (!el || !text) return;
    e.preventDefault();
    e.stopPropagation();
    this.speak(this.chunk(text.slice(0, 1500)), this.textLang(el), el);
  }
}

// ---------- auto-init from <script src=".../padiway.js" data-*> ----------
declare global { interface Window { padiway?: Padiway; Padiway?: typeof Padiway } }

export function init(options: Options = {}): Padiway {
  if (window.padiway) return window.padiway;
  const start = () => { window.padiway = new Padiway(options); };
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
  return window.padiway as unknown as Padiway;
}

export function optionsFromScript(el: HTMLOrSVGScriptElement | null): Options | null {
  if (!el || !(el instanceof HTMLScriptElement)) return null;
  const d = el.dataset;
  if (d.auto === 'false') return null;
  return {
    lang: d.lang,
    position: (d.position as Options['position']) || undefined,
    color: d.color || undefined,
    offsetX: d.offsetX ? Number(d.offsetX) : undefined,
    offsetY: d.offsetY ? Number(d.offsetY) : undefined,
    trigger: d.trigger || undefined,
    skipLink: d.skipLink !== 'false',
    key: d.key || undefined,
    api: d.api || undefined,
    brandName: d.brandName || undefined,
    brandLogo: d.brandLogo || undefined,
    brandUrl: d.brandUrl || undefined,
  };
}
