// Padiway Pro API on Cloudflare Workers.
//   GET  /v1/license?key&site    is this key valid for this site?
//   POST /v1/describe            {key, site, lang, src, alt}   AI description of one image
//   POST /v1/simplify            {key, site, lang, text}       plain-language version of a page
//   POST /v1/hit                 {key, site, f}                anonymous feature count (sendBeacon)
//   GET  /v1/stats?admin=TOKEN   last 30 days of counts, for the dashboard
//   POST /admin/licenses         create a license by hand (Bearer ADMIN_SECRET)

export interface Env {
  DB: D1Database;
  AI: Ai;
  ADMIN_SECRET?: string;
  VISION_MODEL: string;
  TEXT_MODEL: string;
  AI_DAILY_LIMIT: string;
  MOCK_AI?: string; // "1" in local tests: no model calls
}

interface License { key: string; admin: string; email: string | null; sites: string; status: string }

const LANG: Record<string, string> = {
  en: 'English', id: 'Indonesian', ar: 'Arabic', es: 'Spanish', pt: 'Portuguese', fr: 'French', de: 'German', it: 'Italian',
  nl: 'Dutch', pl: 'Polish', ru: 'Russian', uk: 'Ukrainian', tr: 'Turkish', fa: 'Persian', ur: 'Urdu', hi: 'Hindi', bn: 'Bengali',
  zh: 'Simplified Chinese', ja: 'Japanese', ko: 'Korean', vi: 'Vietnamese', th: 'Thai', ms: 'Malay', fil: 'Filipino', jv: 'Javanese',
  su: 'Sundanese', sw: 'Swahili',
};
const FEATURE = /^(open|pro|describe|simplify|textSize|spacing|contrast|easy|font|motion|guide|dataSaver|reading|cursor|saturation|align|lang:[a-z]{2,3})$/;
const MAX_IMAGE = 4 * 1024 * 1024;

const cors = (origin: string | null) => ({
  'access-control-allow-origin': origin || '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
  vary: 'Origin',
});
const json = (data: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...cors(origin) } });

const today = () => new Date().toISOString().slice(0, 10);
const cleanHost = (h: string) => h.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/:].*$/, '').replace(/^www\./, '');
const isLocal = (h: string) => h === 'localhost' || h === '127.0.0.1' || h.endsWith('.localhost') || h.endsWith('.test');

// A site matches a licensed domain or any of its subdomains. Local hosts work for testing.
export function siteAllowed(sitesJson: string, site: string): boolean {
  const h = cleanHost(site);
  if (!h) return false;
  if (isLocal(h)) return true;
  let list: string[] = [];
  try { list = JSON.parse(sitesJson); } catch { return false; }
  return list.map(cleanHost).some((d) => d && (h === d || h.endsWith('.' + d)));
}

async function sha(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const token = (n = 24) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => x.toString(36).padStart(2, '0')).join('').slice(0, n);

async function getLicense(env: Env, key: string): Promise<License | null> {
  if (!key || key.length > 80) return null;
  return env.DB.prepare('SELECT key, admin, email, sites, status FROM licenses WHERE key = ?').bind(key).first<License>();
}

// Key valid, active, and the request comes from a licensed site (when the browser says where it comes from).
async function check(env: Env, req: Request, key: string, site: string): Promise<License | string> {
  const lic = await getLicense(env, key);
  if (!lic || lic.status !== 'active') return 'invalid_key';
  if (!siteAllowed(lic.sites, site)) return 'site_not_licensed';
  const origin = req.headers.get('origin');
  if (origin) {
    let oh = '';
    try { oh = new URL(origin).hostname; } catch { /* bad origin */ }
    if (cleanHost(oh) !== cleanHost(site) && !isLocal(cleanHost(oh))) return 'origin_mismatch';
  }
  return lic;
}

async function underLimit(env: Env, key: string): Promise<boolean> {
  const row = await env.DB.prepare('SELECT n FROM ai_usage WHERE key = ? AND day = ?').bind(key, today()).first<{ n: number }>();
  return (row?.n || 0) < Number(env.AI_DAILY_LIMIT || 500);
}
// Counted only when the model was actually called.
async function countAi(env: Env, key: string) {
  await env.DB.prepare('INSERT INTO ai_usage (key, day, n) VALUES (?, ?, 1) ON CONFLICT(key, day) DO UPDATE SET n = n + 1').bind(key, today()).run();
}

async function cached(env: Env, hash: string): Promise<string | null> {
  const r = await env.DB.prepare('SELECT text FROM ai_cache WHERE hash = ?').bind(hash).first<{ text: string }>();
  return r?.text || null;
}
async function remember(env: Env, hash: string, text: string) {
  await env.DB.prepare('INSERT OR REPLACE INTO ai_cache (hash, text, created) VALUES (?, ?, ?)').bind(hash, text, Date.now()).run();
}

function aiText(out: unknown): string {
  const o = out as { response?: unknown; choices?: Array<{ message?: { content?: string } }> };
  if (typeof o?.response === 'string') return o.response.trim();
  return (o?.choices?.[0]?.message?.content || '').trim();
}

function b64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// Fetch the image ourselves so the model gets bytes, never an address it has to reach.
async function imageDataUrl(src: string): Promise<string | null> {
  if (src.startsWith('data:image/')) return src.length < MAX_IMAGE * 1.4 ? src : null;
  let u: URL;
  try { u = new URL(src); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  if (isLocal(u.hostname) || /^(10|127|169\.254|172\.(1[6-9]|2\d|3[01])|192\.168)\./.test(u.hostname)) return null;
  const r = await fetch(u.href, { headers: { accept: 'image/*' }, cf: { cacheTtl: 3600 } } as RequestInit);
  const type = r.headers.get('content-type') || '';
  if (!r.ok || !type.startsWith('image/') || type.includes('svg')) return null;
  const len = Number(r.headers.get('content-length') || 0);
  if (len > MAX_IMAGE) return null;
  const buf = await r.arrayBuffer();
  if (buf.byteLength > MAX_IMAGE) return null;
  return `data:${type.split(';')[0]};base64,${b64(buf)}`;
}

async function describe(env: Env, lang: string, img: string, alt: string): Promise<string | null> {
  if (env.MOCK_AI === '1') return `[mock ${lang}] image of ${img.length} chars`;
  const language = LANG[lang] || 'English';
  const out = await env.AI.run(env.VISION_MODEL as keyof AiModels, {
    messages: [
      { role: 'system', content: `You describe images for blind and low-vision people. Answer in ${language} only. Use one to three short, plain sentences. Say what matters first: people, objects, text in the image, and the setting. Do not guess names of real people. Do not start with "This image shows".` },
      { role: 'user', content: [
        { type: 'text', text: alt ? `The page's own alt text is: "${alt.slice(0, 300)}". Describe the image.` : 'Describe the image.' },
        { type: 'image_url', image_url: { url: img } },
      ] },
    ],
    max_tokens: 200,
    temperature: 0.2,
  } as never);
  return aiText(out) || null;
}

async function simplify(env: Env, lang: string, text: string): Promise<string | null> {
  if (env.MOCK_AI === '1') return `[mock ${lang}] ${text.slice(0, 80)}\n\nSecond paragraph.`;
  const language = LANG[lang] || 'English';
  const out = await env.AI.run(env.TEXT_MODEL as keyof AiModels, {
    messages: [
      { role: 'system', content: `You rewrite web pages for people who find reading hard, including people with low literacy, dyslexia, or cognitive disabilities, and people reading in a second language. Write in ${language} only. Keep every important fact, number, date, price, and instruction. Use short sentences and common words. Put the most important thing first. Use short paragraphs separated by blank lines. No headings, no markdown, no lists with symbols. Do not add facts that are not in the page. Keep it under 250 words.` },
      { role: 'user', content: text.slice(0, 12000) },
    ],
    max_tokens: 700,
    temperature: 0.2,
  } as never);
  return aiText(out) || null;
}

async function readJson(req: Request): Promise<Record<string, unknown>> {
  if (Number(req.headers.get('content-length') || 0) > 2_000_000) return {};
  try { return JSON.parse(await req.text()); } catch { return {}; }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const origin = req.headers.get('origin');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });

    try {
      if (url.pathname === '/v1/license' && req.method === 'GET') {
        const r = await check(env, req, url.searchParams.get('key') || '', url.searchParams.get('site') || '');
        return json(typeof r === 'string' ? { ok: false, reason: r } : { ok: true }, 200, origin);
      }

      if ((url.pathname === '/v1/describe' || url.pathname === '/v1/simplify') && req.method === 'POST') {
        const b = await readJson(req);
        const key = String(b.key || ''), site = String(b.site || '');
        const lang = LANG[String(b.lang)] ? String(b.lang) : 'en';
        const r = await check(env, req, key, site);
        if (typeof r === 'string') return json({ error: r }, 403, origin);
        const isDescribe = url.pathname === '/v1/describe';
        const input = isDescribe ? String(b.src || '') : String(b.text || '').replace(/\s+/g, ' ').trim();
        if (!input || input.length < (isDescribe ? 8 : 40)) return json({ error: 'nothing_to_do' }, 400, origin);
        const hash = await sha(`${url.pathname}|${lang}|${isDescribe ? input + '|' + String(b.alt || '') : input}`);
        const hit = await cached(env, hash);
        if (hit) return json({ text: hit, cached: true }, 200, origin);
        if (!(await underLimit(env, key))) return json({ error: 'daily_limit' }, 429, origin);
        let text: string | null;
        if (isDescribe) {
          const img = await imageDataUrl(input);
          if (!img) return json({ error: 'image_unavailable' }, 422, origin);
          text = await describe(env, lang, img, String(b.alt || ''));
        } else text = await simplify(env, lang, input);
        await countAi(env, key);
        if (!text) return json({ error: isDescribe ? 'image_unavailable' : 'no_result' }, 422, origin);
        await remember(env, hash, text);
        return json({ text }, 200, origin);
      }

      if (url.pathname === '/v1/hit' && req.method === 'POST') {
        const b = await readJson(req);
        const key = String(b.key || ''), site = cleanHost(String(b.site || '')), f = String(b.f || '');
        if (FEATURE.test(f) && site) {
          const lic = await getLicense(env, key);
          if (lic && lic.status === 'active' && siteAllowed(lic.sites, site) && !isLocal(site)) {
            await env.DB.prepare('INSERT INTO hits (key, site, day, feature, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT(key, site, day, feature) DO UPDATE SET n = n + 1')
              .bind(key, site, today(), f).run();
          }
        }
        return new Response(null, { status: 204, headers: cors(origin) });
      }

      if (url.pathname === '/v1/stats' && req.method === 'GET') {
        const admin = url.searchParams.get('admin') || '';
        const lic = admin ? await env.DB.prepare('SELECT key, sites, status FROM licenses WHERE admin = ?').bind(admin).first<License>() : null;
        if (!lic) return json({ error: 'invalid_token' }, 403, origin);
        const since = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
        const rows = await env.DB.prepare('SELECT day, site, feature, n FROM hits WHERE key = ? AND day >= ? ORDER BY day').bind(lic.key, since).all();
        const ai = await env.DB.prepare('SELECT day, n FROM ai_usage WHERE key = ? AND day >= ? ORDER BY day').bind(lic.key, since).all();
        return json({ key: lic.key, sites: JSON.parse(lic.sites), status: lic.status, since, hits: rows.results, ai: ai.results, aiLimit: Number(env.AI_DAILY_LIMIT || 500) }, 200, origin);
      }

      if (url.pathname === '/admin/licenses' && req.method === 'POST') {
        if (!env.ADMIN_SECRET || req.headers.get('authorization') !== `Bearer ${env.ADMIN_SECRET}`) return json({ error: 'unauthorized' }, 401, null);
        const b = await readJson(req);
        const sites = (Array.isArray(b.sites) ? b.sites : []).map((s) => cleanHost(String(s))).filter(Boolean);
        if (!sites.length) return json({ error: 'sites_required' }, 400, null);
        const key = `pw_${token(20)}`, admin = `pwa_${token(32)}`;
        await env.DB.prepare('INSERT INTO licenses (key, admin, email, sites, status, source, created) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(key, admin, b.email ? String(b.email) : null, JSON.stringify(sites), 'active', 'manual', Date.now()).run();
        return json({ key, admin, sites }, 201, null);
      }

      return json({ error: 'not_found' }, 404, origin);
    } catch (e) {
      console.error(e);
      return json({ error: 'server_error' }, 500, origin);
    }
  },
} satisfies ExportedHandler<Env>;
