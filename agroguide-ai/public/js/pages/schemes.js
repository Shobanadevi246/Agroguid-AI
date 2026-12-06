import { h, speakBtn, toast } from '../ui.js';
import { t, lang } from '../i18n.js';
import { api } from '../api.js';
import { renderPlayer } from '../player.js';
import { voiceInput } from '../voice.js';
import { onLeave } from '../main.js';

export async function renderList() {
  const list = await api('/schemes'); let f = 'all'; const box = h('div', { class: 'grid g2' }); const tabs = h('div', { class: 'tabs' });
  function draw() {
    tabs.replaceChildren(...[['all', t('scheme_all')], ['loan', t('scheme_loan')], ['scheme', t('scheme_scheme')]].map(([k, l]) => h('button', { class: f === k ? 'act' : '', onclick: () => { f = k; draw(); } }, l)));
    box.replaceChildren(...list.filter(s => f === 'all' || s.type === f).map(s => h('div', { class: 'card' }, h('div', { class: 'row' }, h('span', { style: { fontSize: '2rem' } }, s.icon), h('div', { class: 'sp' }, h('h3', { style: { margin: 0 } }, s.name), h('span', { class: 'badge ' + (s.type === 'loan' ? 'warn' : '') }, s.tag)), speakBtn(() => `${s.name}. ${s.summary}`)),
      h('p', { class: 'mut' }, s.summary), h('a', { class: 'btn sm', href: '#/scheme/' + s.id }, t('explore') + ' →'))));
  }
  draw(); return h('div', null, h('div', { class: 'row' }, h('h1', { class: 'sp' }, '🏛 ' + t('schemes')), speakBtn(() => t('schemes'), { label: true })), tabs, box);
}
export async function renderDetail(id) {
  const all = await api('/schemes'); const s = all.find(x => x.id === id); if (!s) return h('div', { class: 'empty' }, '404');
  const { applications } = await api('/applications'); let app = applications.find(a => a.schemeId === id);
  const full = `${s.name}. ${s.summary}. ${t('eligibility')}: ${s.eligibility.join('. ')}. ${t('documents')}: ${s.documents.join(', ')}. ${t('steps')}: ${s.steps.map((x, i) => `${i + 1}. ${x}`).join('. ')}`;
  const video = { icon: s.icon, title: s.name, slides: [{ title: s.name, text: s.summary }, { title: t('eligibility'), text: s.eligibility.join('. ') }, { title: t('documents'), text: s.documents.join(', ') }, ...s.steps.map((x, i) => ({ title: `${t('steps')} ${i + 1}`, text: x }))] };
  const player = renderPlayer(video, {}); onLeave(() => player._destroy());
  const tracker = h('div', { class: 'card mt' });
  function drawTracker() {
    if (!app) { tracker.replaceChildren(h('button', { class: 'btn', onclick: async () => { app = (await api('/applications', { method: 'POST', body: { schemeId: id } })).application; drawTracker(); } }, '📋 ' + t('start_app'))); return; }
    const pct = Math.round(app.done.length / s.steps.length * 100);
    const notes = h('textarea', { class: 'in-t', rows: 2, placeholder: t('app_notes') }); notes.value = app.notes || '';
    const save = async () => { app = (await api('/applications/' + app.id, { method: 'PATCH', body: { done: app.done, notes: notes.value, status: app.done.length === s.steps.length ? 'completed' : 'started' } })).application; toast(t('saved'), 'ok', 1500); drawTracker(); };
    tracker.replaceChildren(h('h3', null, '📋 ' + t('app_progress') + ` — ${pct}%`), h('div', { class: 'pbar' }, h('i', { style: { width: pct + '%' } })),
      s.steps.map((x, i) => h('label', { class: 'step' }, h('input', { type: 'checkbox', checked: app.done.includes(i), onchange: e => { app.done = e.target.checked ? [...new Set([...app.done, i])] : app.done.filter(d => d !== i); save(); } }), h('span', null, `${i + 1}. ${x}`))), notes, voiceInput(txt => { notes.value = (notes.value + ' ' + txt).trim(); }, { showAudio: false }), h('button', { class: 'btn mt', onclick: save }, t('save')));
  }
  drawTracker();
  return h('div', null, h('a', { href: '#/schemes', class: 'small' }, '← ' + t('schemes')),
    h('div', { class: 'row' }, h('span', { style: { fontSize: '2.4rem' } }, s.icon), h('h1', { class: 'sp', style: { margin: 0 } }, s.name), speakBtn(() => full, { label: true })), h('p', { style: { fontSize: '1.05rem' } }, s.summary),
    h('h3', null, '▶ ' + t('how_apply_video')), player,
    h('div', { class: 'grid g2 mt' }, h('div', { class: 'card' }, h('h3', null, '✅ ' + t('eligibility')), h('ul', null, s.eligibility.map(x => h('li', null, x))), h('h3', null, '📄 ' + t('documents')), h('ul', null, s.documents.map(x => h('li', null, x)))),
      h('div', { class: 'card' }, h('h3', null, '🪜 ' + t('steps')), h('ol', null, s.steps.map(x => h('li', null, x))), h('a', { class: 'btn', href: s.portal, target: '_blank', rel: 'noopener noreferrer' }, '🌐 ' + t('open_portal')))), tracker);
}
