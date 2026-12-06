// Translation service with disk cache. Provider chain:
// 1) Claude (ANTHROPIC_API_KEY)  2) Google Cloud Translate (GOOGLE_API_KEY)  3) free gtx endpoint (dev only)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const cfg = require('../config'), llm = require('./llm');
const FILE = path.join(process.env.DATA_DIR || path.join(__dirname, '..', '..', 'storage'), 'translations.json');
let cache = {}; try { cache = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
let t = null; const flush = () => { clearTimeout(t); t = setTimeout(() => fs.writeFile(FILE, JSON.stringify(cache), () => {}), 500); };
const key = (lang, s) => lang + ':' + crypto.createHash('md5').update(s).digest('hex');
const NAMES = Object.fromEntries(cfg.languages.map(l => [l.code, l.name]));

async function viaClaude(list, lang) {
  const out = await llm.ask({
    system: `You are a professional agricultural translator. Translate every string in the JSON array into simple, farmer-friendly ${NAMES[lang]}. Keep numbers, units, URLs, brand names (AgroGuide, PM-KISAN, KCC) and {placeholders} unchanged. Return ONLY a JSON array of the same length and order.`,
    messages: [{ role: 'user', content: JSON.stringify(list) }], maxTokens: 6000, json: true
  });
  return Array.isArray(out) && out.length === list.length ? out : null;
}
async function viaGoogleCloud(list, lang) {
  const r = await fetch('https://translation.googleapis.com/language/translate/v2?key=' + cfg.googleKey, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: list, target: lang, format: 'text' })
  });
  if (!r.ok) return null;
  return (await r.json()).data.translations.map(x => x.translatedText);
}
async function viaGtx(list, lang) {
  const res = [];
  for (let i = 0; i < list.length; i += 6) {
    const part = await Promise.all(list.slice(i, i + 6).map(async s => {
      try {
        const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(s)}`);
        const j = await r.json(); return j[0].map(x => x[0]).join('');
      } catch { return null; }
    }));
    res.push(...part);
  }
  return res.every(x => x == null) ? null : res.map((x, i) => x ?? list[i]);
}
exports.translateMany = async function (strings, lang) {
  if (!lang || lang === 'en') return strings;
  const need = [...new Set(strings.filter(s => typeof s === 'string' && s.trim() && !cache[key(lang, s)]))];
  for (let i = 0; i < need.length; i += 40) {
    const batch = need.slice(i, i + 40);
    let out = null;
    try { out = (await viaClaude(batch, lang)) || null; } catch (e) { console.warn('claude translate failed', e.message); }
    if (!out && cfg.googleKey) try { out = await viaGoogleCloud(batch, lang); } catch {}
    if (!out) try { out = await viaGtx(batch, lang); } catch {}
    if (out) batch.forEach((s, j) => { if (out[j] && out[j] !== s) cache[key(lang, s)] = out[j]; });
  }
  flush();
  return strings.map(s => (typeof s === 'string' && cache[key(lang, s)]) || s);
};
const SKIP = new Set(['id', 'icon', 'url', 'href', 'img', 'image', 'color', 'type', 'category', 'videoId', 'youtube', 'sources', 'correct', 'section', 'topic', 'code', 'order', 'ytId', 'level', 'status', 'portal', 'slug']);
// Deeply translate all string leaves of an object (except SKIP keys). Mutation-free.
exports.localize = async function (obj, lang) {
  if (!lang || lang === 'en') return obj;
  const strings = [];
  const walk = (o, k) => {
    if (typeof o === 'string') { if (!SKIP.has(k) && !/^https?:|^\//.test(o)) strings.push(o); }
    else if (Array.isArray(o)) o.forEach(x => walk(x, k));
    else if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => walk(v, kk));
  };
  walk(obj);
  const tr = await exports.translateMany(strings, lang);
  const map = new Map(strings.map((s, i) => [s, tr[i]]));
  const build = (o, k) => {
    if (typeof o === 'string') return SKIP.has(k) || !map.has(o) ? o : map.get(o);
    if (Array.isArray(o)) return o.map(x => build(x, k));
    if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([kk, v]) => [kk, build(v, kk)]));
    return o;
  };
  return build(obj);
};
