// Multi-agent smart learning engine (as in the AgroGuide architecture slide).
// Agents share the farmer's context via A2A messages (stored in db 'events' and passed along as `ctx`).
const cfg = require('../config'), db = require('../db'), llm = require('./llm');
const videos = require('../data/videos'), content = require('../data/content');
const PASS = cfg.passPercent;
const strong = (score, total) => score / total * 100 >= PASS;

const a2a = (ctx, from, to, msg) => { const e = { from, to, msg, at: new Date().toISOString() }; (ctx.trace = ctx.trace || []).push(e); db.insert('events', { userId: ctx.userId, ...e }); };

// 1) Skill Profiling Agent: grade answers -> per-section scores
exports.skillProfiling = (ctx, answers) => {
  const profile = {};
  for (const sec of ['traditional', 'modern']) {
    const a = content.assessments[sec]; const given = answers[sec] || {};
    let score = 0; const detail = [];
    a.questions.forEach(q => { const ok = given[q.id] === q.correct; if (ok) score++; detail.push({ id: q.id, correct: ok }); });
    profile[sec] = { score, total: a.questions.length, percent: Math.round(score / a.questions.length * 100), strong: strong(score, a.questions.length), detail };
  }
  a2a(ctx, 'SkillProfiling', 'GapAnalysis', profile);
  return profile;
};
// 2) Gap Analysis Agent: decide the learning need
exports.gapAnalysis = (ctx, profile) => {
  const t = profile.traditional.strong, m = profile.modern.strong;
  let gap;
  if (t && !m) gap = { code: 'modern_gap', category: ['it'], message: 'Strong in traditional farming but weak in modern agriculture. Start with IT in Agriculture videos.' };
  else if (!t && m) gap = { code: 'traditional_gap', category: ['agri'], message: 'Strong in modern agriculture but weak in traditional farming basics. Start with normal Agriculture videos.' };
  else if (t && m) gap = { code: 'both_strong', category: ['prec'], message: 'Strong in both. Precautions videos will make you safer and more prepared.' };
  else gap = { code: 'both_weak', category: ['agri', 'it'], message: 'Let us build the basics first: Agriculture videos, then IT in Agriculture.' };
  a2a(ctx, 'GapAnalysis', 'LearningPath', gap);
  return gap;
};
// 3) Learning Path Agent: ordered video ids
exports.learningPath = (ctx, gap) => {
  const ids = gap.category.flatMap(c => videos.filter(v => v.category === c).map(v => v.id));
  a2a(ctx, 'LearningPath', 'ContentCuration', { ids });
  return ids;
};
// 4) Content Curation Agent: attach metadata (no answers)
exports.curate = (ids) => ids.map(id => { const v = videos.find(x => x.id === id); return { id: v.id, category: v.category, icon: v.icon, title: v.title, summary: v.summary, slides: v.slides.length }; });

exports.buildPlan = (userId, answers) => {
  const ctx = { userId };
  const profile = exports.skillProfiling(ctx, answers);
  const gap = exports.gapAnalysis(ctx, profile);
  const ids = exports.learningPath(ctx, gap);
  const now = new Date().toISOString();
  const plan = {
    userId, profile, gap, trace: ctx.trace,
    videos: ids.map((id, i) => ({ videoId: id, status: i === 0 ? 'assigned' : 'locked', watchedPct: 0, failCount: 0, assignedAt: i === 0 ? now : null, attempts: [] }))
  };
  const old = db.one('plans', p => p.userId === userId);
  if (old) db.remove('plans', p => p.userId === userId);
  return db.insert('plans', plan);
};

// 5) Assessment & Progress Agent: grade a video quiz and decide the next action
exports.assessVideo = (plan, item, answers) => {
  const v = videos.find(x => x.id === item.videoId);
  let score = 0; const review = v.questions.map(q => { const ok = answers[q.id] === q.correct; if (ok) score++; return { id: q.id, correct: ok, answer: q.correct }; });
  const percent = Math.round(score / v.questions.length * 100), passed = percent >= PASS;
  item.attempts.push({ score, percent, passed, at: new Date().toISOString() });
  let action;
  if (passed) {
    item.status = 'passed'; item.passedAt = new Date().toISOString();
    const next = plan.videos.find(x => x.status === 'locked');
    if (next) { next.status = 'assigned'; next.assignedAt = new Date().toISOString(); }
    action = { type: 'passed', nextVideoId: next && next.videoId, allDone: !next };
  } else {
    item.failCount++;
    if (item.failCount === 1) { item.status = 'rewatch'; item.watchedPct = 0; action = { type: 'rewatch' }; }
    else if (item.failCount === 2) { item.status = 'choice'; action = { type: 'choice' }; }
    else { item.status = 'expert_needed'; action = { type: 'expert' }; }
  }
  return { score, total: v.questions.length, percent, passed, review, action };
};
// 6) Mentor / Expert Agent: escalate to a human expert
exports.escalate = (user, videoId, reason) => {
  const exist = db.one('expertRequests', r => r.userId === user.id && r.videoId === videoId && r.status !== 'done');
  if (exist) return exist;
  const v = videos.find(x => x.id === videoId);
  return db.insert('expertRequests', {
    userId: user.id, farmerName: user.name, mobile: user.mobile, language: user.language, district: user.place, state: user.state,
    videoId, videoTitle: v && v.title, reason, status: 'pending', room: 'AgroGuide-' + db.id()
  });
};
// Tracker: alerts for incomplete videos / pending quizzes
exports.alerts = (userId) => {
  const plan = db.one('plans', p => p.userId === userId); const out = [];
  if (!plan) return [{ type: 'assessment', key: 'alert_take_assessment' }];
  const due = cfg.videoDueHours * 3600e3;
  plan.videos.forEach(it => {
    const v = videos.find(x => x.id === it.videoId);
    if (['assigned', 'rewatch'].includes(it.status)) {
      const overdue = it.assignedAt && Date.now() - new Date(it.assignedAt) > due;
      out.push({ type: 'video', level: overdue ? 'danger' : 'info', key: it.status === 'rewatch' ? 'alert_rewatch' : (overdue ? 'alert_overdue' : 'alert_watch'), videoId: it.videoId, title: v.title, pct: it.watchedPct });
    }
    if (['watched', 'expert_done'].includes(it.status)) out.push({ type: 'quiz', level: 'warn', key: 'alert_take_quiz', videoId: it.videoId, title: v.title });
    if (it.status === 'choice') out.push({ type: 'choice', level: 'danger', key: 'alert_choice', videoId: it.videoId, title: v.title });
    if (['expert_needed', 'expert_pending'].includes(it.status)) out.push({ type: 'expert', level: 'danger', key: 'alert_expert', videoId: it.videoId, title: v.title });
  });
  return out;
};
// 7) Analytics Agent: district/state skill-gap dashboard
exports.analytics = () => {
  const plans = db.all('plans'); const users = db.all('users');
  const by = {};
  plans.forEach(p => {
    const u = users.find(x => x.id === p.userId); if (!u) return;
    const k = `${u.state || '-'} / ${u.place || '-'}`;
    const r = by[k] = by[k] || { area: k, farmers: 0, tradAvg: 0, modAvg: 0, passed: 0, stuck: 0 };
    r.farmers++; r.tradAvg += p.profile.traditional.percent; r.modAvg += p.profile.modern.percent;
    r.passed += p.videos.filter(v => v.status === 'passed').length;
    r.stuck += p.videos.filter(v => ['expert_needed', 'expert_pending', 'choice'].includes(v.status)).length;
  });
  return Object.values(by).map(r => ({ ...r, tradAvg: Math.round(r.tradAvg / r.farmers), modAvg: Math.round(r.modAvg / r.farmers), gap: r.tradAvg / r.farmers > r.modAvg / r.farmers ? 'Modern agriculture' : 'Traditional farming' }));
};

// ---------- Conversational agents ----------
const LANG = Object.fromEntries(cfg.languages.map(l => [l.code, l.name]));
const SYSTEM = lang => `You are AgroGuide AI, a friendly agriculture assistant for Indian farmers. Reply ONLY in ${LANG[lang] || 'English'} using very simple words, short sentences and at most 120 words. Give practical, safe advice (crops, soil, water, fertilizer, pests, weather, machines, schemes, loans). Mention a doctor/vet/agri officer or Kisan Call Centre 1800-180-1551 for serious cases. Never ask for OTP or bank details.`;
exports.chat = async ({ lang, history = [], message, image }) => {
  if (!llm.available()) return null;
  const msgs = history.slice(-8).map(m => ({ role: m.role === 'bot' ? 'assistant' : 'user', content: m.text }));
  const content = [];
  if (image) content.push({ type: 'image', source: { type: 'base64', media_type: image.type, data: image.data } });
  content.push({ type: 'text', text: message || 'Please look at this photo and help me.' });
  msgs.push({ role: 'user', content });
  return llm.ask({ system: SYSTEM(lang), messages: msgs, maxTokens: 700 });
};
exports.disease = async ({ lang, image, crop }) => {
  if (!llm.available()) return null;
  const sys = `You are a plant pathologist assistant. Look at the plant photo${crop ? ' (crop: ' + crop + ')' : ''}. Return ONLY JSON: {"plant":"","disease":"","confidence":"low|medium|high","cause":"","symptoms":"","solution":["step"],"organic":["step"],"prevention":["step"],"consult_expert":true|false}. Write all values in ${LANG[lang] || 'English'}. If the photo is not a plant or unclear, set disease to "Unclear" and ask for a better photo in cause.`;
  return llm.ask({ system: sys, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: image.type, data: image.data } }, { type: 'text', text: 'Diagnose this plant.' }] }], maxTokens: 900, json: true });
};
// rule based fallback when no LLM: search topics
exports.kbAnswer = (q) => {
  const text = (q || '').toLowerCase(); let best = null, bs = 0;
  Object.values(content.sections).forEach(s => s.topics.forEach(t => {
    const hay = (t.title + ' ' + t.intro + ' ' + t.points.join(' ')).toLowerCase();
    const tt = t.title.toLowerCase(); const sc = text.split(/\W+/).filter(w => w.length > 3).reduce((n, w) => n + (tt.includes(w) ? 4 : 0) + (hay.includes(w) ? 1 : 0), 0); if (sc > bs) { bs = sc; best = t; }
  }));
  return best ? `${best.title}: ${best.intro} ${best.points.join(' ')}` : null;
};
exports.diary = async ({ lang, entries, weather, crop }) => {
  const recent = entries.slice(-12).map(e => `${e.date}: ${e.text}`).join('\n');
  const w = weather ? `Weather next days: ${weather.daily.slice(0, 5).map(d => `${d.date} ${d.tmax}C rain ${d.rain}%`).join('; ')}` : '';
  if (llm.available()) {
    const r = await llm.ask({ system: `You are a farm planning agent. Read the farmer's diary and weather and return ONLY JSON {"summary":"","nextSteps":["..."],"cautions":["..."]} with 3-5 nextSteps, in ${LANG[lang] || 'English'}, simple words.`, messages: [{ role: 'user', content: `Crop: ${crop || 'unknown'}\n${recent}\n${w}` }], maxTokens: 700, json: true });
    if (r) return r;
  }
  // rule-based fallback
  const all = recent.toLowerCase(); const steps = [], cautions = [];
  const rainy = weather && weather.daily.slice(0, 3).some(d => d.rain >= 60);
  if (/sow|plant|seed|விதை|बुव/.test(all)) steps.push('Irrigate lightly after sowing and check germination in 7 days.');
  if (/urea|fertili|manure|உரம்|खाद/.test(all)) steps.push('Wait 15-20 days before the next split dose; irrigate after applying.');
  if (/spray|pest|பூச்சி|कीट/.test(all)) steps.push('Scout the field after 5-7 days and spray again only if pests cross threshold.');
  if (/weed|களை|खरपतवार/.test(all)) steps.push('Repeat weeding after 20 days to keep the critical period weed free.');
  if (rainy) cautions.push('Rain expected in the next 3 days: do not spray or apply fertilizer; clear drainage channels.');
  if (!steps.length) steps.push('Walk the field, check soil moisture and write today\'s observation in the diary.');
  return { summary: `You made ${entries.length} diary entries.`, nextSteps: steps, cautions };
};
exports.weatherAlerts = (w) => {
  const al = [];
  w.daily.forEach(d => {
    if (d.rain >= 60) al.push({ date: d.date, type: 'rain', key: 'wx_rain' });
    else if (d.tmax >= 38) al.push({ date: d.date, type: 'heat', key: 'wx_heat' });
    else if (d.wind >= 35) al.push({ date: d.date, type: 'wind', key: 'wx_wind' });
    else if (d.rain <= 10 && d.tmax >= 32) al.push({ date: d.date, type: 'sun', key: 'wx_sun' });
  });
  return al.slice(0, 7);
};
