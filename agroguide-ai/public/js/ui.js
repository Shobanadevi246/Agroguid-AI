import { t, lang } from './i18n.js';
import { speak, stopSpeaking } from './voice.js';
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; else if (v === true) el.setAttribute(k, ''); else el.setAttribute(k, v);
  }
  kids.flat(Infinity).forEach(c => { if (c == null || c === false) return; el.append(c.nodeType ? c : document.createTextNode(c)); });
  return el;
}
export const $ = (s, r = document) => r.querySelector(s);
export function toast(msg, type = '', ms = 4500, say = false) {
  const el = h('div', { class: 'toast ' + type, role: 'status' }, msg); $('#toasts').append(el);
  setTimeout(() => el.remove(), ms); if (say) speak(msg, lang); return el;
}
export function modal(content) {
  const bg = h('div', { class: 'modal-bg', onclick: e => { if (e.target === bg) close(); } });
  const close = () => bg.remove(); bg.append(h('div', { class: 'modal' }, content)); document.body.append(bg); return { close, el: bg };
}
export const spinner = () => h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' ', t('loading'));
// Speaker button: click to read text aloud in current language; click again to stop.
export function speakBtn(getText, { label = false, cls = '' } = {}) {
  const b = h('button', { class: 'icon-btn ' + cls, type: 'button', 'aria-label': t('listen'), title: t('listen') }, '🔊');
  let on = false;
  const reset = () => { on = false; b.classList.remove('on'); b.textContent = '🔊'; };
  b.addEventListener('click', async () => {
    if (on) { stopSpeaking(); reset(); return; }
    on = true; b.classList.add('on'); b.textContent = '⏹';
    const txt = typeof getText === 'function' ? getText() : getText;
    await speak(txt, lang); reset();
  });
  if (label) return h('span', { class: 'row', style: { gap: '6px' } }, b, h('span', { class: 'small mut' }, t('listen')));
  return b;
}
export const fmtDate = d => new Date(d).toLocaleDateString(lang === 'en' ? 'en-IN' : lang, { day: 'numeric', month: 'short' });
export const statusBadge = s => ({ locked: 'gray', assigned: 'blue', rewatch: 'warn', watched: 'warn', passed: '', choice: 'red', expert_needed: 'red', expert_pending: 'red', expert_done: 'warn' }[s] || '');
