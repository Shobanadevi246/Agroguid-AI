import { h, speakBtn, toast, statusBadge } from '../ui.js';
import { t, lang } from '../i18n.js';
import { api } from '../api.js';
import { renderPlayer } from '../player.js';
import { voiceInput, speak, matchSpoken, stopSpeaking } from '../voice.js';
import { downloadVideo, isDownloaded } from '../offline.js';
import { onLeave, go, state } from '../main.js';

const L = ['A', 'B', 'C', 'D', 'E'];
const qText = (q, i) => `${t('question')} ${i + 1}. ${q.q}. ` + q.options.map((o, k) => `${L[k]}. ${o}`).join('. ');

/** MCQ runner: one question at a time, read-aloud, voice answers (record + speech recognition + translation), review mode. */
export function quizRunner({ questions, onSubmit, answers = {}, review = null, submitLabel }) {
  let i = 0, auto = true; const root = h('div', { class: 'card' });
  const dots = h('div', { class: 'dots' });
  function draw() {
    const q = questions[i]; const rv = review && review.find(r => r.id === q.id);
    dots.replaceChildren(...questions.map((x, k) => h('i', { class: k === i ? 'cur' : (answers[x.id] != null ? 'done' : '') })));
    const opts = q.options.map((o, k) => h('button', { type: 'button', class: 'opt ' + (rv ? (k === rv.answer ? 'ok' : (answers[q.id] === k ? 'no' : '')) : (answers[q.id] === k ? 'sel' : '')), disabled: !!rv, onclick: () => pick(k), 'aria-pressed': answers[q.id] === k }, h('span', { class: 'l' }, L[k]), h('span', null, o)));
    const last = i === questions.length - 1;
    root.replaceChildren(h('div', { class: 'row' }, h('b', { class: 'sp' }, `${t('question')} ${i + 1} ${t('of')} ${questions.length}`), h('label', { class: 'small row', style: { gap: '4px' } }, h('input', { type: 'checkbox', checked: auto, onchange: e => { auto = e.target.checked; if (!auto) stopSpeaking(); } }), t('auto_read'))), dots,
      h('div', { class: 'row mt' }, h('h2', { class: 'sp', style: { margin: 0 } }, q.q), speakBtn(() => qText(q, i), { cls: '' })), h('div', null, opts),
      rv ? h('div', { class: 'badge ' + (rv.correct ? '' : 'red') }, rv.correct ? '✓' : `${t('correct_ans')}: ${L[rv.answer]}. ${q.options[rv.answer]}`) : h('div', null, h('div', { class: 'small mut' }, '🎤 ' + t('answer_voice') + ' — ' + t('say_option')), voiceInput(txt => { const k = matchSpoken(txt, q.options); if (k >= 0) { pick(k); speak(`${t('selected')}: ${L[k]}. ${q.options[k]}`, lang); } else toast(t('not_understood'), 'warn'); }, { hint: '' })),
      h('div', { class: 'row mt' }, h('button', { class: 'btn ghost', disabled: i === 0, onclick: () => { i--; draw(); } }, '← ' + t('prev')), h('span', { class: 'sp' }),
        last && !rv ? h('button', { class: 'btn', onclick: submit }, submitLabel || t('submit')) : h('button', { class: 'btn', disabled: last, onclick: () => { i++; draw(); } }, t('next') + ' →')));
    if (auto && !rv) speak(qText(q, i), lang);
  }
  function pick(k) { answers[questions[i].id] = k; stopSpeaking(); draw(); }
  function submit() { if (questions.some(q => answers[q.id] == null)) { const m = questions.findIndex(q => answers[q.id] == null); toast(t('answer_all'), 'warn'); i = m; draw(); return; } onSubmit(answers); }
  root.start = draw; return root;
}

export async function renderInitial() {
  const sets = await api('/assessment/initial'); const root = h('div'); const all = {};
  const intro = () => root.replaceChildren(h('div', { class: 'card' }, h('h1', null, '📝 ' + t('assess_title')), h('p', null, t('assess_sub')), sets.map((s, k) => h('div', { class: 'row' }, h('span', { class: 'badge' }, `${t('section')} ${k + 1}`), s.title)), h('div', { class: 'row mt' }, h('button', { class: 'btn', onclick: () => step(0) }, t('start_assess')), speakBtn(() => t('assess_title') + '. ' + t('assess_sub')))));
  function step(n) {
    const s = sets[n]; all[s.id] = all[s.id] || {};
    const runner = quizRunner({ questions: s.questions, answers: all[s.id], submitLabel: n === sets.length - 1 ? t('submit') : t('next') + ' →', onSubmit: async () => {
      if (n < sets.length - 1) return step(n + 1);
      const out = Object.fromEntries(sets.map(x => [x.id, all[x.id]]));
      root.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' })));
      const r = await api('/assessment/initial', { method: 'POST', body: { answers: out } }); result(r);
    } });
    root.replaceChildren(h('h2', null, `${t('section')} ${n + 1}: ${s.title}`), runner); runner.start();
  }
  function result(r) {
    const card = (name, p) => h('div', { class: 'card center' }, h('div', { class: 'mut' }, name), h('div', { style: { fontSize: '2.6rem', fontWeight: 800, color: p.strong ? 'var(--g)' : 'var(--warn)' } }, `${p.score}/${p.total}`), h('span', { class: 'badge ' + (p.strong ? '' : 'warn') }, p.strong ? t('strong') : t('weak')));
    speak(r.gap.message, lang);
    root.replaceChildren(h('h1', null, '🎯 ' + t('assess_title')), h('div', { class: 'grid g2' }, card(t('traditional'), r.profile.traditional), card(t('modern'), r.profile.modern)),
      h('div', { class: 'card mt' }, h('div', { class: 'row' }, h('h3', { class: 'sp', style: { margin: 0 } }, r.gap.message), speakBtn(() => r.gap.message)), h('div', { class: 'row mt' }, h('b', null, t('agents_title') + ':'), r.agents.map(a => h('span', { class: 'badge blue' }, a)))),
      h('h2', { class: 'mt' }, t('your_path')), h('div', { class: 'grid g3' }, r.path.map((v, k) => h('div', { class: 'card' }, h('span', { style: { fontSize: '1.8rem' } }, v.icon), h('b', null, ` ${k + 1}. ${v.title}`), h('div', { class: 'small mut' }, v.summary)))),
      h('div', { class: 'mt' }, h('a', { class: 'btn', href: '#/' }, t('go_home') + ' →')));
  }
  intro(); return root;
}

export async function renderWatch(id) {
  const [planRes, video] = await Promise.all([api('/plan'), api('/videos/' + id)]);
  const item = planRes.plan?.items.find(x => x.id === id); let status = item?.status || null; let finished = false;
  const box = h('div'); const panel = h('div', { class: 'card mt' });
  const sync = () => {
    const a = [];
    if (['watched', 'expert_done'].includes(status)) a.push(h('a', { class: 'btn', href: '#/quiz/' + id }, '📝 ' + t('take_quiz')));
    if (status === 'choice') a.push(h('a', { class: 'btn', href: '#/quiz/' + id }, t('open')));
    if (['expert_needed', 'expert_pending'].includes(status)) a.push(h('button', { class: 'btn warn', onclick: callExpert }, '📞 ' + t('talk_expert')));
    if (['assigned', 'rewatch'].includes(status)) a.push(h('span', { class: 'mut' }, '⏳ ' + t('must_watch')));
    if (status && status !== 'locked') a.push(h('button', { class: 'btn ghost', onclick: callExpert }, '🎓 ' + t('request_expert')));
    const dl = h('button', { class: 'btn ghost sm' }, '⬇ ' + t('download_offline')); isDownloaded(id).then(d => { if (d) { dl.textContent = '✓ ' + t('downloaded'); dl.disabled = true; } });
    dl.addEventListener('click', async () => { dl.disabled = true; try { await downloadVideo(id); dl.textContent = '✓ ' + t('downloaded'); } catch { dl.disabled = false; toast(t('err'), 'err'); } });
    panel.replaceChildren(h('div', { class: 'row' }, status ? h('span', { class: 'badge ' + statusBadge(status) }, t('st_' + status)) : null, a, h('span', { class: 'sp' }), dl));
  };
  async function callExpert() { const r = await api('/expert/request', { method: 'POST', body: { videoId: id, reason: 'Farmer asked for expert' } }); go('/expert/' + r.request.id); }
  let lastSent = 0;
  const player = renderPlayer(video, {
    onProgress: p => { if (!status || Date.now() - lastSent < 4000) return; lastSent = Date.now(); api('/progress/video/' + id + '/watch', { method: 'POST', body: { pct: p } }).catch(() => {}); },
    onComplete: async () => { finished = true; if (!status) return; try { const r = await api('/progress/video/' + id + '/watch', { method: 'POST', body: { pct: 100, completed: true } }); status = r.status; sync(); if (status === 'watched') { toast(t('video_done'), 'ok', 8000); speak(t('video_done'), lang); } } catch {} }
  });
  onLeave(() => { player._destroy(); if (status && ['assigned', 'rewatch'].includes(status) && !finished) { toast('⚠ ' + t('video_leave') + ' ' + video.title, 'warn', 8000, true); } });
  sync();
  return h('div', null, h('a', { href: '#/', class: 'small' }, '← ' + t('home')), h('div', { class: 'row' }, h('h1', { class: 'sp' }, video.icon + ' ' + video.title), speakBtn(() => video.title + '. ' + video.summary)), h('p', { class: 'mut' }, video.summary), player, panel,
    h('div', { class: 'card mt' }, h('h3', null, '📄 ' + t('topics')), video.slides.map(s => h('div', { class: 'step' }, h('div', null, h('b', null, s.title), h('div', null, s.text))))));
}

export async function renderQuiz(id) {
  let quiz; try { quiz = await api('/progress/video/' + id + '/quiz'); } catch (e) { if (e.data?.error === 'watch_first') { toast(t('must_watch'), 'warn', 5000, true); go('/watch/' + id); return h('div'); } throw e; }
  const root = h('div'); const answers = {};
  const runner = quizRunner({ questions: quiz.questions, answers, onSubmit: async () => {
    root.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' })));
    const r = await api('/progress/video/' + id + '/quiz', { method: 'POST', body: { answers } }); result(r);
  } });
  async function result(r) {
    const a = r.action; const msg = { passed: a.allDone ? t('all_done') : t('passed_msg'), rewatch: t('failed_rewatch'), choice: t('failed_choice'), expert: t('failed_expert') }[a.type];
    speak(`${t('score')}: ${r.score} / ${r.total}. ${msg}`, lang);
    const actions = [];
    if (a.type === 'passed') actions.push(a.nextVideoId ? h('a', { class: 'btn', href: '#/watch/' + a.nextVideoId }, t('next_video') + ' →') : h('a', { class: 'btn', href: '#/' }, t('go_home')));
    if (a.type === 'rewatch') actions.push(h('a', { class: 'btn', href: '#/watch/' + id }, '↻ ' + t('watch_again')));
    if (a.type === 'choice') actions.push(h('button', { class: 'btn', onclick: async () => { await api('/progress/video/' + id + '/choice', { method: 'POST', body: { choice: 'rewatch' } }); go('/watch/' + id); } }, '↻ ' + t('watch_again')), h('button', { class: 'btn warn', onclick: async () => { const x = await api('/progress/video/' + id + '/choice', { method: 'POST', body: { choice: 'expert' } }); go('/expert/' + x.request.id); } }, '📞 ' + t('talk_expert')));
    if (a.type === 'expert') actions.push(h('button', { class: 'btn warn', onclick: () => go('/expert/' + a.request.id) }, '📞 ' + t('join_call')));
    const rev = quizRunner({ questions: quiz.questions, answers, review: r.review }); 
    root.replaceChildren(h('div', { class: 'card center' }, h('div', { style: { fontSize: '3rem' } }, r.passed ? '🎉' : '📚'), h('h1', { style: { color: r.passed ? 'var(--g)' : 'var(--warn)' } }, `${t('score')}: ${r.score}/${r.total} (${r.percent}%)`), h('div', { class: 'mut' }, `${t('pass_mark')}: ${state.meta?.passPercent || 70}%`), h('p', { style: { fontSize: '1.1rem' } }, msg), h('div', { class: 'row', style: { justifyContent: 'center' } }, actions, speakBtn(() => msg))), h('div', { class: 'mt' }, rev));
    rev.start();
  }
  root.replaceChildren(h('a', { href: '#/watch/' + id, class: 'small' }, '← ' + quiz.title), h('h2', null, `${t('quiz_for')} ${quiz.title}`), runner); runner.start();
  return root;
}
