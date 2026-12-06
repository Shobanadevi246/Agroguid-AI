import { h, speakBtn, toast, $ } from './ui.js';
import { t, lang } from './i18n.js';
import { api } from './api.js';
import { voiceInput, speak } from './voice.js';

export function mountChatbot() {
  document.getElementById('chat-fab')?.remove(); document.getElementById('chat-panel')?.remove();
  const body = h('div', { class: 'ch-b' }); const history = []; let image = null;
  const input = h('input', { class: 'in-t', placeholder: t('chat_ph'), 'aria-label': t('chat_ph') });
  const preview = h('div', { class: 'small', style: { display: 'none' } });
  const file = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' }, onchange: e => { image = e.target.files[0]; if (image) { preview.style.display = ''; preview.textContent = '📷 ' + image.name; } } });
  const add = (who, content, say) => {
    const m = h('div', { class: 'msg ' + who }, content); body.append(m); body.scrollTop = body.scrollHeight;
    if (who === 'bot' && typeof content === 'string') { const row = h('div', { style: { marginTop: '4px' } }, speakBtn(() => content)); m.append(row); }
    return m;
  };
  async function send(mode) {
    const text = input.value.trim(); if (!text && !image) return;
    const img = image; const mine = h('div', null, img ? h('img', { src: URL.createObjectURL(img), alt: '' }) : null, text || '📷'); add('me', mine);
    input.value = ''; image = null; preview.style.display = 'none'; file.value = '';
    const wait = add('bot', t('thinking'));
    try {
      if (img && mode === 'disease') {
        const fd = new FormData(); fd.append('image', img); fd.append('lang', lang);
        try {
          const { result: r } = await api('/disease', { method: 'POST', form: fd }); wait.remove();
          const list = a => h('ul', null, (a || []).map(x => h('li', null, x)));
          const spoken = [r.plant, r.disease, r.cause, ...(r.solution || [])].join('. ');
          const card = h('div', null, h('b', null, `${t('disease')}: ${r.disease}`), r.plant ? h('div', { class: 'small mut' }, r.plant) : null, h('div', null, h('b', null, t('cause') + ': '), r.cause), h('div', null, h('b', null, t('solution'))), list(r.solution), r.organic?.length ? h('div', null, h('b', null, t('organic')), list(r.organic)) : null, r.prevention?.length ? h('div', null, h('b', null, t('prevention')), list(r.prevention)) : null, r.consult_expert ? h('div', { class: 'badge red' }, t('see_expert')) : null, speakBtn(() => spoken));
          body.append(h('div', { class: 'msg bot' }, card)); body.scrollTop = body.scrollHeight; speak(spoken, lang); return;
        } catch (e) { if (e.data?.error === 'ai_not_configured') { wait.textContent = t('ai_missing'); return; } throw e; }
      }
      const fd = new FormData(); fd.append('message', text); fd.append('lang', lang); fd.append('history', JSON.stringify(history));
      if (img) fd.append('image', img);
      const { reply } = await api('/chat', { method: 'POST', form: fd }); wait.remove(); add('bot', reply);
      history.push({ role: 'user', text }, { role: 'bot', text: reply }); speak(reply, lang);
    } catch (e) { wait.textContent = t('err'); }
  }
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send('chat'); });
  const panel = h('div', { id: 'chat-panel', role: 'dialog', 'aria-label': t('chatbot') },
    h('div', { class: 'ch-h' }, h('span', { style: { fontSize: '1.4rem' } }, '🤖'), h('b', { class: 'sp' }, t('chatbot')), h('button', { 'aria-label': t('close'), onclick: () => panel.classList.remove('open') }, '✕')),
    body,
    h('div', { class: 'ch-f' }, preview,
      h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, input, h('button', { class: 'btn', onclick: () => send('chat') }, '➤')),
      h('div', { class: 'row', style: { marginTop: '6px' } }, h('button', { class: 'icon-btn', type: 'button', title: t('attach'), 'aria-label': t('attach'), onclick: () => file.click() }, '📷'), file,
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { if (!image) file.click(); else send('disease'); } }, '🌿 ' + t('detect')),
        voiceInput((txt) => { input.value = txt; send('chat'); }, { showAudio: false, spokenSelect: true }))));
  const fab = h('button', { id: 'chat-fab', 'aria-label': t('chatbot'), onclick: () => { panel.classList.add('open'); if (!body.children.length) add('bot', t('chat_hello')); } }, h('span', { class: 'i' }, '🤖'), h('span', null, h('b', null, t('chatbot')), h('div', { class: 'small mut' }, t('ask_me'))));
  document.body.append(fab, panel);
}
