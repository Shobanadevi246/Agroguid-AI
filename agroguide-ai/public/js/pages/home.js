import { h, speakBtn, toast, statusBadge } from '../ui.js';
import { t, lang } from '../i18n.js';
import { api } from '../api.js';
import { renderPlayer } from '../player.js';
import { voiceInput, speak } from '../voice.js';
import { state, onLeave, go } from '../main.js';

export const alertText = a => `${t(a.key)} ${a.title || ''}`.trim();
export function alertsBox(alerts) {
  if (!alerts?.length) return null;
  return h('div', null, alerts.map(a => h('div', { class: 'alert ' + (a.level || 'info'), role: 'alert' }, h('span', { style: { fontSize: '1.4rem' } }, a.level === 'danger' ? '⚠️' : a.level === 'warn' ? '🔔' : 'ℹ️'), h('div', { class: 'sp' }, alertText(a), a.pct ? ` (${a.pct}% ${t('watched_pct')})` : ''),
    speakBtn(() => alertText(a)),
    a.type === 'quiz' ? h('a', { class: 'btn sm', href: '#/quiz/' + a.videoId }, t('take_quiz')) : a.type === 'video' ? h('a', { class: 'btn sm', href: '#/watch/' + a.videoId }, t('watch')) : a.type === 'choice' ? h('a', { class: 'btn sm', href: '#/quiz/' + a.videoId }, t('open')) : a.type === 'assessment' ? h('a', { class: 'btn sm', href: '#/assessment' }, t('start_assess')) : a.type === 'expert' ? h('a', { class: 'btn sm', href: '#/watch/' + a.videoId }, t('open')) : null)));
}
export async function render() {
  const [sections, planRes, guide] = await Promise.all([api('/sections'), api('/plan'), api('/guides/tour')]);
  // search index
  let index = null;
  const loadIndex = async () => { if (index) return index; const all = await Promise.all(['agri', 'it', 'prec'].map(id => api('/sections/' + id))); index = all.flatMap(s => [...s.topics.map(tp => ({ title: tp.title, sub: s.title, text: (tp.title + ' ' + tp.intro + ' ' + tp.points.join(' ')).toLowerCase(), href: `#/section/${s.id}/${tp.id}` })), ...s.videos.map(v => ({ title: '▶ ' + v.title, sub: s.title, text: (v.title + ' ' + v.summary).toLowerCase(), href: `#/watch/${v.id}` }))]); return index; };
  const res = h('div', { class: 'results', style: { display: 'none' } });
  const input = h('input', { class: 'in-t', style: { borderRadius: '99px' }, placeholder: t('search_ph'), 'aria-label': t('search_ph') });
  async function doSearch(q) {
    q = q.trim().toLowerCase(); if (q.length < 2) { res.style.display = 'none'; return; }
    const hits = (await loadIndex()).filter(i => q.split(/\s+/).every(w => i.text.includes(w))).slice(0, 8);
    res.replaceChildren(...(hits.length ? hits.map(i => h('a', { href: i.href }, h('b', null, i.title), h('div', { class: 'small mut' }, i.sub))) : [h('div', { class: 'empty' }, '—')])); res.style.display = '';
  }
  input.addEventListener('input', () => doSearch(input.value));
  const search = h('div', { class: 'card mb' }, h('div', { class: 'search', style: { maxWidth: 'none' } }, input, res), voiceInput(txt => { input.value = txt; doSearch(txt); }, { showAudio: false, hint: t('speak_search') }));

  const player = renderPlayer(guide, { icon: '🌾' });
  onLeave(() => player._destroy());
  const hero = h('div', { class: 'hero mb' }, player);

  const alerts = alertsBox(planRes.alerts);
  const key = 'alerted_' + state.user.id;
  if (planRes.alerts?.length && !sessionStorage.getItem(key)) { sessionStorage.setItem(key, 1); speak(alertText(planRes.alerts[0]), lang); }

  const plan = planRes.plan; let pathBox;
  if (!plan) pathBox = h('div', { class: 'card mb' }, h('h2', null, '📝 ' + t('assess_title')), h('p', null, t('assess_sub')), h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/assessment' }, t('start_assess')), speakBtn(() => t('assess_title') + '. ' + t('assess_sub'))));
  else {
    const s = (p, n) => h('span', { class: 'badge ' + (p.strong ? '' : 'warn') }, `${n}: ${p.percent}% ${p.strong ? t('strong') : t('weak')}`);
    pathBox = h('div', { class: 'card mb' }, h('div', { class: 'row' }, h('h2', { class: 'sp' }, '🎯 ' + t('your_path')), h('a', { class: 'btn ghost sm', href: '#/assessment' }, t('retake'))),
      h('div', { class: 'row mb' }, s(plan.profile.traditional, t('traditional')), s(plan.profile.modern, t('modern'))), h('p', { class: 'mut' }, plan.gap.message),
      h('div', { class: 'grid g3' }, plan.items.map(it => {
        const act = ['assigned', 'rewatch'].includes(it.status) ? ['watch', t('watch')] : ['watched', 'expert_done'].includes(it.status) ? ['quiz', t('take_quiz')] : ['choice', 'expert_needed', 'expert_pending'].includes(it.status) ? ['watch', t('open')] : it.status === 'passed' ? ['watch', t('watch')] : null;
        return h('div', { class: 'card', style: { opacity: it.status === 'locked' ? .6 : 1 } }, h('div', { class: 'row' }, h('span', { style: { fontSize: '1.8rem' } }, it.icon), h('span', { class: 'badge ' + statusBadge(it.status) }, t('st_' + it.status))), h('h3', { style: { fontSize: '1rem', margin: '8px 0 4px' } }, it.title),
          ['assigned', 'rewatch'].includes(it.status) && it.watchedPct ? h('div', { class: 'pbar' }, h('i', { style: { width: it.watchedPct + '%' } })) : null,
          act ? h('a', { class: 'btn sm mt', href: act[0] === 'quiz' ? '#/quiz/' + it.id : '#/watch/' + it.id }, act[1]) : h('div', { class: 'small mut mt' }, '🔒'));
      })));
  }
  const secCards = h('div', { class: 'grid g3' }, ['it', 'agri', 'prec'].map(id => { const s = sections.find(x => x.id === id); return h('div', { class: 'card sec-card' }, h('div', { class: 'pic' }, s.icon), h('div', { class: 'bd' }, h('div', { class: 'row' }, h('h3', { class: 'sp', style: { margin: 0 } }, s.title), speakBtn(() => `${s.title}. ${s.intro}`)), h('p', { class: 'mut small', style: { margin: 0, flex: 1 } }, s.intro), h('a', { class: 'btn ghost sm', href: '#/section/' + id }, t('explore') + ' →'))); }));
  return h('div', null, search, hero, alerts, pathBox, secCards);
}
