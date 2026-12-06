import { h, speakBtn, toast, spinner, fmtDate } from '../ui.js';
import { t, lang } from '../i18n.js';
import { api } from '../api.js';
import { voiceInput, speak } from '../voice.js';
import { state } from '../main.js';
import { alertsBox } from './home.js';

const ICON = { rain: '🌧️', heat: '🔥', wind: '💨', sun: '☀️' };
const ACTS = ['sowing', 'irrigation', 'fertilizer', 'spray', 'weeding', 'harvest', 'note'];
export async function render() {
  const root = h('div'); const wxBox = h('div', { class: 'card mb' }, spinner()), diaryBox = h('div'), aiBox = h('div');
  // ---- weather
  api('/weather').then(w => {
    const cur = w.current;
    const alertLines = w.alerts.map(a => `${fmtDate(a.date)}: ${t(a.key)}`);
    wxBox.replaceChildren(h('div', { class: 'row' }, h('h2', { class: 'sp', style: { margin: 0 } }, `⛅ ${t('weather')} - ${w.place}`), speakBtn(() => `${w.place}. ${cur.temp} degrees. ${cur.text}. ${t('humidity')} ${cur.humidity} percent. ${alertLines.join('. ')}`)),
      h('div', { class: 'row mt' }, h('div', { style: { fontSize: '2.6rem', fontWeight: 800 } }, cur.temp + '°C'), h('div', null, cur.text, h('div', { class: 'small mut' }, `${t('humidity')} ${cur.humidity}% · ${t('wind')} ${cur.wind} km/h`))),
      w.alerts.length ? h('div', { class: 'mt' }, h('b', null, '🔔 ' + t('wx_alerts')), w.alerts.map(a => h('div', { class: 'alert ' + (a.type === 'sun' ? 'info' : 'warn') }, ICON[a.type], h('b', null, fmtDate(a.date)), h('span', null, t(a.key))))) : null,
      h('h3', { class: 'mt' }, t('forecast')), h('div', { class: 'wx' }, w.daily.map(d => h('div', null, h('b', null, fmtDate(d.date)), h('div', null, d.text), h('div', null, `${d.tmax}° / ${d.tmin}°`), h('div', null, `💧 ${d.rain}%`)))));
    if (w.alerts[0]) speak(`${t(w.alerts[0].key)}`, lang);
  }).catch(() => wxBox.replaceChildren(h('div', { class: 'empty' }, t('weather_fail'), h('div', { class: 'mt' }, h('a', { class: 'btn ghost sm', href: '#/profile' }, t('profile'))))));
  // ---- diary
  const text = h('textarea', { class: 'in-t', rows: 3, placeholder: t('diary_ph'), 'aria-label': t('diary_ph') });
  const act = h('select', { class: 'in-t', style: { maxWidth: '200px' }, 'aria-label': t('activity') }, ACTS.map(a => h('option', { value: a }, t('act_' + a))));
  let via = 'text';
  const mic = voiceInput(txt => { text.value = (text.value + ' ' + txt).trim(); via = 'voice'; });
  const list = h('div');
  async function load() {
    const { entries } = await api('/diary');
    list.replaceChildren(...(entries.length ? entries.slice(0, 30).map(e => h('div', { class: 'step' }, h('div', { style: { fontSize: '1.4rem' } }, { sowing: '🌱', irrigation: '💧', fertilizer: '🧪', spray: '🧴', weeding: '🌿', harvest: '🌾', note: '📝' }[e.activity] || '📝'), h('div', { class: 'sp' }, h('b', null, `${fmtDate(e.date)} · ${t('act_' + e.activity)}`), e.via === 'voice' ? ' 🎤' : '', h('div', null, e.text)), speakBtn(() => e.text), h('button', { class: 'icon-btn', 'aria-label': t('delete'), onclick: async () => { await api('/diary/' + e.id, { method: 'DELETE' }); load(); } }, '🗑'))) : [h('div', { class: 'empty' }, t('no_entries'))]));
  }
  await load();
  const add = h('button', { class: 'btn', onclick: async () => { if (!text.value.trim()) return; await api('/diary', { method: 'POST', body: { text: text.value, activity: act.value, via } }); text.value = ''; via = 'text'; toast(t('saved'), 'ok'); load(); } }, '＋ ' + t('add_entry'));
  const analyze = h('button', { class: 'btn warn', onclick: async () => {
    aiBox.replaceChildren(spinner());
    try {
      const r = await api('/diary/analyze', { method: 'POST' });
      const spoken = [r.summary, ...(r.nextSteps || []), ...(r.cautions || [])].join('. ');
      aiBox.replaceChildren(h('div', { class: 'card mb', style: { borderColor: 'var(--warn)' } }, h('div', { class: 'row' }, h('h3', { class: 'sp', style: { margin: 0 } }, '🤖 ' + t('analyze')), speakBtn(() => spoken)), r.summary ? h('p', null, r.summary) : null,
        h('h4', null, t('ai_next')), h('ul', null, (r.nextSteps || []).map(s => h('li', null, s))), r.cautions?.length ? [h('h4', null, '⚠ ' + t('ai_caution')), h('ul', null, r.cautions.map(s => h('li', null, s)))] : null));
      speak(spoken, lang);
    } catch { aiBox.replaceChildren(h('div', { class: 'alert danger' }, t('err'))); }
  } }, '🤖 ' + t('analyze'));
  const links = h('div', { class: 'row mb' }, h('a', { class: 'btn ghost', href: '#/community' }, '💬 ' + t('join_wa')), h('a', { class: 'btn ghost', href: '#/offline' }, '⬇ ' + t('offline')), h('a', { class: 'btn ghost', href: '#/schemes' }, '🏛 ' + t('schemes')));
  const planRes = await api('/plan').catch(() => null);
  root.append(h('h1', null, '🌾 ' + t('my_farming')), alertsBox(planRes?.alerts), wxBox, links,
    h('div', { class: 'card mb' }, h('h2', null, '📓 ' + t('diary_title')), text, h('div', { class: 'row mt' }, act, add, analyze), mic), aiBox,
    h('div', { class: 'card' }, h('h3', null, t('recent')), list));
  return root;
}
