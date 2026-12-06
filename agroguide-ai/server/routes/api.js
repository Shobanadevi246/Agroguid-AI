const express = require('express'), bcrypt = require('bcryptjs'), crypto = require('crypto'), QRCode = require('qrcode'), multer = require('multer');
const cfg = require('../config'), db = require('../db'), { sign, auth, wrap, publicUser } = require('../middleware');
const { localize, translateMany } = require('../ai/translate');
const agents = require('../ai/agents'), content = require('../data/content'), videos = require('../data/videos');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12e6 } });
const LANGS = cfg.languages.map(l => l.code);
const L = req => (LANGS.includes(req.query.lang) ? req.query.lang : (req.user && req.user.language) || 'en');
const safeVideo = v => ({ id: v.id, category: v.category, icon: v.icon, title: v.title, summary: v.summary, slides: v.slides, sources: v.sources });
const safeQs = qs => qs.map(({ id, q, options }) => ({ id, q, options }));

// ---------------------------------------------------------------- AUTH
const attempts = new Map();
const throttle = (key) => { const a = attempts.get(key) || { n: 0, t: Date.now() }; if (Date.now() - a.t > 15 * 60e3) { a.n = 0; a.t = Date.now(); } a.n++; attempts.set(key, a); return a.n > 10; };
const qrFor = async token => QRCode.toDataURL('AGROGUIDE:' + token, { width: 360, margin: 2, errorCorrectionLevel: 'M' });

router.post('/auth/signup', wrap(async (req, res) => {
  const b = req.body || {}; const err = [];
  const mobile = String(b.mobile || '').replace(/[\s-]/g, '').replace(/^\+?91/, '');
  const email = String(b.email || '').trim().toLowerCase();
  if (!b.name || b.name.trim().length < 2) err.push('name');
  if (!/^[6-9]\d{9}$/.test(mobile)) err.push('mobile');
  if (!/^\S+@\S+\.\S+$/.test(email)) err.push('email');
  ['place', 'state', 'country'].forEach(k => { if (!b[k] || !String(b[k]).trim()) err.push(k); });
  if (!LANGS.includes(b.language)) err.push('language');
  if (!b.password || b.password.length < 8) err.push('password');
  if (err.length) return res.status(400).json({ error: 'validation', fields: err });
  if (db.one('users', u => u.mobile === mobile)) return res.status(409).json({ error: 'mobile_exists', fields: ['mobile'] });
  if (db.one('users', u => u.email === email)) return res.status(409).json({ error: 'email_exists', fields: ['email'] });
  const qrToken = crypto.randomBytes(24).toString('hex');
  const user = db.insert('users', { role: 'farmer', name: b.name.trim(), mobile, email, place: b.place.trim(), state: b.state.trim(), country: b.country.trim(), language: b.language, passwordHash: await bcrypt.hash(b.password, 10), qrToken, crop: b.crop || '' });
  res.json({ token: sign(user), user: publicUser(user), qr: await qrFor(qrToken) });
}));
router.post('/auth/login', wrap(async (req, res) => {
  const { identifier, qrToken, password } = req.body || {};
  if (throttle(req.ip)) return res.status(429).json({ error: 'too_many' });
  let user;
  if (qrToken) user = db.one('users', u => u.qrToken === String(qrToken).replace(/^AGROGUIDE:/, ''));
  else { const id = String(identifier || '').trim().toLowerCase().replace(/[\s-]/g, '').replace(/^\+?91(?=\d{10}$)/, ''); user = db.one('users', u => u.mobile === id || u.email === id); }
  if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) return res.status(401).json({ error: 'invalid_credentials' });
  res.json({ token: sign(user), user: publicUser(user) });
}));
router.get('/auth/me', auth(), (req, res) => res.json({ user: publicUser(req.user) }));
router.get('/auth/qr', auth(), wrap(async (req, res) => res.json({ qr: await qrFor(req.user.qrToken) })));
router.patch('/auth/me', auth(), (req, res) => {
  const { name, place, state, country, language, crop } = req.body || {};
  const patch = {}; Object.entries({ name, place, state, country, crop }).forEach(([k, v]) => { if (typeof v === 'string') patch[k] = v.trim(); });
  if (LANGS.includes(language)) patch.language = language;
  if (patch.place || patch.state) { patch.lat = null; patch.lon = null; }
  res.json({ user: publicUser(db.update('users', u => u.id === req.user.id, patch)) });
});

// ---------------------------------------------------------------- CONTENT
router.get('/meta', (req, res) => res.json({ languages: cfg.languages, whatsapp: cfg.whatsapp, expertPhone: cfg.expertPhone, passPercent: cfg.passPercent, llm: !!cfg.anthropicKey }));
router.get('/guides/:id', wrap(async (req, res) => {
  const g = content.guides[req.params.id]; if (!g) return res.sendStatus(404);
  res.json(await localize({ ...g, sources: {} }, req.query.lang || 'en'));
}));
router.get('/sections', wrap(async (req, res) => {
  const lang = req.query.lang || 'en';
  res.json(await localize(Object.values(content.sections).map(s => ({ id: s.id, icon: s.icon, title: s.title, subtitle: s.subtitle, intro: s.intro, count: s.topics.length })), lang));
}));
router.get('/sections/:id', wrap(async (req, res) => {
  const s = content.sections[req.params.id]; if (!s) return res.sendStatus(404);
  const vids = videos.filter(v => v.category === s.id).map(safeVideo);
  res.json(await localize({ ...s, videos: vids }, req.query.lang || 'en'));
}));
router.get('/videos/:id', wrap(async (req, res) => {
  const v = videos.find(x => x.id === req.params.id); if (!v) return res.sendStatus(404);
  res.json(await localize(safeVideo(v), req.query.lang || 'en'));
}));
router.get('/schemes', wrap(async (req, res) => res.json(await localize(content.schemes, req.query.lang || 'en'))));
router.post('/translate', wrap(async (req, res) => {
  const { texts, to } = req.body || {};
  if (!Array.isArray(texts) || texts.length > 200 || !LANGS.includes(to)) return res.status(400).json({ error: 'bad request' });
  res.json({ texts: await translateMany(texts.map(String), to) });
}));
// UI dictionary translation for languages without a built-in dictionary
router.post('/ui-dict', wrap(async (req, res) => {
  const { dict, to } = req.body || {};
  if (!dict || !LANGS.includes(to)) return res.status(400).json({ error: 'bad request' });
  res.json(await localize(dict, to));
}));

// ---------------------------------------------------------------- ASSESSMENTS
router.get('/assessment/initial', auth(), wrap(async (req, res) => {
  const out = Object.values(content.assessments).map(a => ({ id: a.id, title: a.title, questions: safeQs(a.questions) }));
  res.json(await localize(out, L(req)));
}));
router.post('/assessment/initial', auth(['farmer']), wrap(async (req, res) => {
  const plan = agents.buildPlan(req.user.id, req.body.answers || {});
  const lang = L(req);
  res.json(await localize({ profile: { traditional: { score: plan.profile.traditional.score, total: 10, percent: plan.profile.traditional.percent, strong: plan.profile.traditional.strong }, modern: { score: plan.profile.modern.score, total: 10, percent: plan.profile.modern.percent, strong: plan.profile.modern.strong } }, gap: plan.gap, path: agents.curate(plan.videos.map(v => v.videoId)), agents: plan.trace.map(t => `${t.from} → ${t.to}`) }, lang));
}));
router.get('/plan', auth(['farmer']), wrap(async (req, res) => {
  const plan = db.one('plans', p => p.userId === req.user.id);
  if (!plan) return res.json({ plan: null, alerts: agents.alerts(req.user.id) });
  const items = plan.videos.map(it => ({ ...it, ...agents.curate([it.videoId])[0] }));
  const lang = L(req);
  const body = { plan: { profile: { traditional: { percent: plan.profile.traditional.percent, strong: plan.profile.traditional.strong }, modern: { percent: plan.profile.modern.percent, strong: plan.profile.modern.strong } }, gap: plan.gap, items }, alerts: agents.alerts(req.user.id) };
  res.json({ plan: (await localize({ plan: body.plan }, lang)).plan, alerts: await localize(body.alerts, lang) });
}));
const itemOf = (req) => { const plan = db.one('plans', p => p.userId === req.user.id); const item = plan && plan.videos.find(v => v.videoId === req.params.id); return { plan, item }; };
router.post('/progress/video/:id/watch', auth(['farmer']), (req, res) => {
  const { plan, item } = itemOf(req); if (!item) return res.status(404).json({ error: 'not in plan' });
  if (item.status === 'locked') return res.status(403).json({ error: 'locked' });
  const pct = Math.max(0, Math.min(100, +req.body.pct || 0));
  if (['assigned', 'rewatch'].includes(item.status)) {
    item.watchedPct = Math.max(item.watchedPct, pct);
    if (req.body.completed || item.watchedPct >= 90) { item.status = 'watched'; item.watchedPct = 100; item.watchedAt = new Date().toISOString(); }
  }
  db.touch(); res.json({ status: item.status, watchedPct: item.watchedPct });
});
router.get('/progress/video/:id/quiz', auth(['farmer']), wrap(async (req, res) => {
  const { item } = itemOf(req); if (!item) return res.status(404).json({ error: 'not in plan' });
  if (!['watched', 'expert_done'].includes(item.status)) return res.status(403).json({ error: 'watch_first', status: item.status });
  const v = videos.find(x => x.id === req.params.id);
  res.json(await localize({ videoId: v.id, title: v.title, questions: safeQs(v.questions), attempt: item.attempts.length + 1 }, L(req)));
}));
router.post('/progress/video/:id/quiz', auth(['farmer']), wrap(async (req, res) => {
  const { plan, item } = itemOf(req); if (!item) return res.status(404).json({ error: 'not in plan' });
  if (!['watched', 'expert_done'].includes(item.status)) return res.status(403).json({ error: 'watch_first' });
  const r = agents.assessVideo(plan, item, req.body.answers || {});
  if (r.action.type === 'expert') r.action.request = agents.escalate(req.user, item.videoId, 'Failed assessment ' + item.failCount + ' times');
  db.touch(); res.json({ ...r, status: item.status });
}));
router.post('/progress/video/:id/choice', auth(['farmer']), wrap(async (req, res) => {
  const { item } = itemOf(req); if (!item || item.status !== 'choice') return res.status(400).json({ error: 'no choice pending' });
  if (req.body.choice === 'rewatch') { item.status = 'rewatch'; item.watchedPct = 0; db.touch(); return res.json({ status: item.status }); }
  item.status = 'expert_pending'; const r = agents.escalate(req.user, item.videoId, 'Farmer chose expert after 2 failed attempts'); db.touch(); res.json({ status: item.status, request: r });
}));
router.get('/alerts', auth(['farmer']), wrap(async (req, res) => res.json(await localize(agents.alerts(req.user.id), L(req)))));

// ---------------------------------------------------------------- EXPERTS (human-in-the-loop)
router.post('/expert/request', auth(['farmer']), (req, res) => {
  const { plan, item } = itemOf({ ...req, params: { id: req.body.videoId } });
  if (item && !['passed', 'locked'].includes(item.status)) { item.status = 'expert_pending'; db.touch(); }
  res.json({ request: agents.escalate(req.user, req.body.videoId || 'general', req.body.reason || 'Farmer requested expert') });
});
router.get('/expert/mine', auth(['farmer']), (req, res) => res.json({ requests: db.find('expertRequests', r => r.userId === req.user.id).reverse(), phone: cfg.expertPhone }));
router.post('/expert/:rid/end', auth(), (req, res) => {
  const r = db.one('expertRequests', x => x.id === req.params.rid); if (!r) return res.sendStatus(404);
  const isExpert = req.user.role === 'expert';
  if (!isExpert && r.userId !== req.user.id) return res.sendStatus(403);
  db.update('expertRequests', x => x.id === r.id, { status: 'done', endedBy: req.user.role, notes: req.body.notes || '' });
  const plan = db.one('plans', p => p.userId === r.userId); const it = plan && plan.videos.find(v => v.videoId === r.videoId);
  if (it && ['expert_pending', 'expert_needed'].includes(it.status)) { it.status = 'expert_done'; db.touch(); }
  res.json({ ok: true });
});
router.get('/expert/queue', auth(['expert']), (req, res) => res.json({ requests: db.all('expertRequests').filter(r => r.status !== 'done').reverse(), analytics: agents.analytics() }));
router.post('/expert/:rid/accept', auth(['expert']), (req, res) => { db.update('expertRequests', x => x.id === req.params.rid, { status: 'accepted', expert: req.user.name }); res.json({ ok: true }); });


// ---------------------------------------------------------------- ADMIN PANEL
router.get('/admin/overview', auth(['admin']), (req, res) => {
  const DAY = 864e5, now = Date.now(); const plans = db.all('plans');
  const farmers = db.find('users', u => u.role === 'farmer').map(u => {
    const plan = plans.find(p => p.userId === u.id);
    const times = [u.createdAt]; let passed = 0, total = 0, overdue = false, stuck = false;
    if (plan) plan.videos.forEach(v => {
      total++; if (v.status === 'passed') passed++;
      [v.assignedAt, v.watchedAt, v.passedAt, ...v.attempts.map(a => a.at)].forEach(x => x && times.push(x));
      if (['assigned', 'rewatch'].includes(v.status) && v.assignedAt && now - new Date(v.assignedAt) > cfg.videoDueHours * 3600e3) overdue = true;
      if (['choice', 'expert_needed', 'expert_pending'].includes(v.status)) stuck = true;
    });
    const last = times.map(x => new Date(x).getTime()).reduce((a, b) => Math.max(a, b), 0); const idle = Math.floor((now - last) / DAY);
    const regularity = !plan ? 'not_started' : idle > 7 ? 'inactive' : overdue ? 'overdue' : 'regular';
    return { id: u.id, name: u.name, mobile: u.mobile, email: u.email, place: u.place, state: u.state, language: u.language, signedUp: u.createdAt, assessed: !!plan,
      trad: plan?.profile.traditional.percent ?? null, modern: plan?.profile.modern.percent ?? null, passed, total, lastActive: new Date(last).toISOString(), idleDays: idle, regularity, stuck };
  }).sort((a, b) => b.signedUp.localeCompare(a.signedUp));
  const users = db.all('users');
  const requests = db.all('expertRequests').slice().reverse().map(r => { const u = users.find(x => x.id === r.userId) || {}; return { id: r.id, farmerName: r.farmerName || u.name, mobile: r.mobile || u.mobile, email: u.email, place: r.district || u.place, state: r.state || u.state, language: r.language, video: r.videoTitle || r.videoId, reason: r.reason, status: r.status, expert: r.expert || '', at: r.createdAt }; });
  const count = k => farmers.filter(f => f.regularity === k).length;
  res.json({ totals: { farmers: farmers.length, assessed: farmers.filter(f => f.assessed).length, regular: count('regular'), overdue: count('overdue'), inactive: count('inactive'), notStarted: count('not_started'), expertTotal: requests.length, expertPending: requests.filter(r => r.status !== 'done').length }, farmers, requests, areas: agents.analytics() });
});

// ---------------------------------------------------------------- FARM: weather, diary, applications
const WMO = c => c === 0 ? 'Clear' : c <= 3 ? 'Partly cloudy' : c <= 48 ? 'Fog' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Thunderstorm';
async function getWeather(user) {
  if (!user.lat) {
    const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(user.place)}&count=1`)).json();
    if (!g.results) throw new Error('place_not_found');
    db.update('users', u => u.id === user.id, { lat: g.results[0].latitude, lon: g.results[0].longitude });
    user = db.one('users', u => u.id === user.id);
  }
  const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${user.lat}&longitude=${user.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,weather_code&timezone=auto&forecast_days=7`)).json();
  const out = { place: user.place, current: { temp: Math.round(w.current.temperature_2m), humidity: w.current.relative_humidity_2m, wind: Math.round(w.current.wind_speed_10m), text: WMO(w.current.weather_code) },
    daily: w.daily.time.map((d, i) => ({ date: d, tmax: Math.round(w.daily.temperature_2m_max[i]), tmin: Math.round(w.daily.temperature_2m_min[i]), rain: w.daily.precipitation_probability_max[i] ?? 0, wind: Math.round(w.daily.wind_speed_10m_max[i]), text: WMO(w.daily.weather_code[i]) })) };
  out.alerts = agents.weatherAlerts(out); return out;
}
router.get('/weather', auth(), wrap(async (req, res) => {
  try { const w = await getWeather(req.user); res.json(await localize(w, L(req))); }
  catch (e) { res.status(502).json({ error: e.message || 'weather_unavailable' }); }
}));
router.get('/diary', auth(['farmer']), (req, res) => res.json({ entries: db.find('diary', d => d.userId === req.user.id).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)) }));
router.post('/diary', auth(['farmer']), (req, res) => {
  const { text, date, activity, via } = req.body || {}; if (!text || !text.trim()) return res.status(400).json({ error: 'empty' });
  res.json({ entry: db.insert('diary', { userId: req.user.id, text: text.trim().slice(0, 2000), activity: activity || 'note', via: via || 'text', date: date || new Date().toISOString().slice(0, 10) }) });
});
router.delete('/diary/:id', auth(['farmer']), (req, res) => { db.remove('diary', d => d.id === req.params.id && d.userId === req.user.id); res.json({ ok: true }); });
router.post('/diary/analyze', auth(['farmer']), wrap(async (req, res) => {
  const entries = db.find('diary', d => d.userId === req.user.id).sort((a, b) => a.date.localeCompare(b.date));
  let weather = null; try { weather = await getWeather(req.user); } catch {}
  const r = await agents.diary({ lang: L(req), entries, weather, crop: req.user.crop });
  // LLM answers in target language already; rule-based fallback is English so localize it
  res.json(llmDone() ? r : await localize(r, L(req)));
}));
const llmDone = () => !!cfg.anthropicKey;
router.get('/applications', auth(['farmer']), (req, res) => res.json({ applications: db.find('applications', a => a.userId === req.user.id) }));
router.post('/applications', auth(['farmer']), (req, res) => {
  const s = content.schemes.find(x => x.id === req.body.schemeId); if (!s) return res.sendStatus(404);
  const ex = db.one('applications', a => a.userId === req.user.id && a.schemeId === s.id);
  res.json({ application: ex || db.insert('applications', { userId: req.user.id, schemeId: s.id, done: [], notes: '', status: 'started' }) });
});
router.patch('/applications/:id', auth(['farmer']), (req, res) => {
  const a = db.update('applications', x => x.id === req.params.id && x.userId === req.user.id, { done: req.body.done || [], notes: String(req.body.notes || '').slice(0, 1000), status: req.body.status || 'started' });
  res.json({ application: a });
});

// ---------------------------------------------------------------- COMMUNITY
router.get('/community', auth(), (req, res) => res.json({ posts: db.all('posts').slice().reverse().slice(0, 100), whatsapp: cfg.whatsapp }));
router.post('/community', auth(), wrap(async (req, res) => {
  const text = String(req.body.text || '').trim().slice(0, 1500); if (!text) return res.status(400).json({ error: 'empty' });
  res.json({ post: db.insert('posts', { userId: req.user.id, name: req.user.name, place: req.user.place, role: req.user.role, language: req.user.language, text, replies: [], parent: null }) });
}));
router.post('/community/:id/reply', auth(), (req, res) => {
  const p = db.one('posts', x => x.id === req.params.id); if (!p) return res.sendStatus(404);
  const text = String(req.body.text || '').trim().slice(0, 1500); if (!text) return res.status(400).json({ error: 'empty' });
  p.replies.push({ id: db.id(), name: req.user.name, role: req.user.role, text, at: new Date().toISOString() }); db.touch(); res.json({ post: p });
});
router.post('/community/translate', auth(), wrap(async (req, res) => res.json({ text: (await translateMany([String(req.body.text || '')], req.body.to || 'en'))[0] })));

// ---------------------------------------------------------------- CHATBOT, DISEASE, TTS, STT
const toImg = f => f && { type: f.mimetype, data: f.buffer.toString('base64') };
router.post('/chat', auth(), upload.single('image'), wrap(async (req, res) => {
  const lang = req.body.lang || L(req); const image = toImg(req.file);
  let history = []; try { history = JSON.parse(req.body.history || '[]'); } catch {}
  let reply = null;
  try { reply = await agents.chat({ lang, history, message: req.body.message, image }); } catch (e) { console.warn(e.message); }
  if (!reply) {
    const kb = agents.kbAnswer(req.body.message);
    reply = kb ? (await localize({ t: kb }, lang)).t : (await localize({ t: 'I can help with soil, seeds, water, fertilizer, pests, weather, schemes and loans. Please ask a farming question. For urgent help call Kisan Call Centre 1800 180 1551.' }, lang)).t;
  }
  res.json({ reply });
}));
router.post('/disease', auth(), upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'image_required' });
  if (!cfg.anthropicKey) return res.status(503).json({ error: 'ai_not_configured' });
  const r = await agents.disease({ lang: req.body.lang || L(req), image: toImg(req.file), crop: req.body.crop });
  if (!r) return res.status(502).json({ error: 'analysis_failed' });
  res.json({ result: r });
}));
router.get('/tts', wrap(async (req, res) => {
  const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'en'; const text = String(req.query.text || '').slice(0, 190);
  if (!text) return res.sendStatus(400);
  res.set('Cache-Control', 'public, max-age=86400');
  if (cfg.googleKey) {
    const l = cfg.languages.find(x => x.code === lang).bcp;
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + cfg.googleKey, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: { text }, voice: { languageCode: l }, audioConfig: { audioEncoding: 'MP3' } }) });
    if (r.ok) { const j = await r.json(); return res.type('audio/mpeg').send(Buffer.from(j.audioContent, 'base64')); }
  }
  try { // dev-only fallback (unofficial endpoint). Set GOOGLE_API_KEY for production-grade TTS.
    const r = await fetch(`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(text)}`, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!r.ok) return res.sendStatus(502);
    res.type('audio/mpeg').send(Buffer.from(await r.arrayBuffer()));
  } catch { res.sendStatus(502); }
}));
router.post('/stt', auth(), upload.single('audio'), wrap(async (req, res) => {
  if (!cfg.openaiKey) return res.status(503).json({ error: 'stt_not_configured' });
  if (!req.file) return res.status(400).json({ error: 'audio_required' });
  const fd = new FormData(); fd.append('file', new Blob([req.file.buffer], { type: req.file.mimetype }), 'audio.webm'); fd.append('model', 'whisper-1');
  if (req.body.lang) fd.append('language', req.body.lang);
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + cfg.openaiKey }, body: fd });
  if (!r.ok) return res.status(502).json({ error: 'stt_failed' });
  res.json({ text: (await r.json()).text });
}));
module.exports = router;
