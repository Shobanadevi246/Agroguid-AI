import { h, speakBtn, toast, fmtDate } from '../ui.js';
import { t, lang } from '../i18n.js';
import { api } from '../api.js';
import { voiceInput } from '../voice.js';
import { state } from '../main.js';

export async function render() {
  const data = await api('/community'); const wa = data.whatsapp; const feed = h('div');
  const text = h('textarea', { class: 'in-t', rows: 3, placeholder: t('post_ph') });
  async function load() {
    const { posts } = await api('/community');
    feed.replaceChildren(...(posts.length ? posts.map(p => {
      const body = h('div', null, p.text); const replies = h('div', { style: { marginLeft: '18px' } }, p.replies.map(r => h('div', { class: 'step' }, h('div', null, h('b', null, r.name), r.role === 'expert' ? h('span', { class: 'badge blue' }, '🎓') : null, h('div', null, r.text)))));
      const rep = h('input', { class: 'in-t', placeholder: t('reply') });
      return h('div', { class: 'card mb' }, h('div', { class: 'row' }, h('b', null, p.name), h('span', { class: 'small mut' }, `${p.place || ''} · ${fmtDate(p.createdAt)}`), p.role === 'expert' ? h('span', { class: 'badge blue' }, '🎓') : null, h('span', { class: 'sp' }), speakBtn(() => p.text),
        h('button', { class: 'btn ghost sm', onclick: async e => { e.target.disabled = true; try { const r = await api('/community/translate', { method: 'POST', body: { text: p.text, to: lang } }); body.textContent = r.text; } catch {} } }, '🌐 ' + t('translate'))),
        body, replies, h('div', { class: 'row mt', style: { flexWrap: 'nowrap' } }, rep, h('button', { class: 'btn sm', onclick: async () => { if (!rep.value.trim()) return; await api(`/community/${p.id}/reply`, { method: 'POST', body: { text: rep.value } }); load(); } }, t('reply'))));
    }) : [h('div', { class: 'empty' }, t('no_posts'))]));
  }
  await load();
  return h('div', null, h('div', { class: 'row' }, h('h1', { class: 'sp' }, '💬 ' + t('community_title')), wa && !wa.includes('REPLACE') ? h('a', { class: 'btn', style: { background: '#25d366', borderColor: '#25d366' }, href: wa, target: '_blank', rel: 'noopener noreferrer' }, '🟢 ' + t('join_wa')) : h('span', { class: 'badge warn' }, 'WhatsApp link not set (WHATSAPP_COMMUNITY_URL)')),
    h('div', { class: 'card mb' }, text, voiceInput(txt => { text.value = (text.value + ' ' + txt).trim(); }), h('button', { class: 'btn mt', onclick: async () => { if (!text.value.trim()) return; await api('/community', { method: 'POST', body: { text: text.value } }); text.value = ''; load(); } }, t('post'))), feed);
}
