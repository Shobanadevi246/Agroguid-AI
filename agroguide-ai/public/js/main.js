import { t, lang, setLang, LANGS } from './i18n.js';
import { api, auth } from './api.js';
import { h, $, spinner, toast, speakBtn } from './ui.js';
import { stopSpeaking, speak, voiceInput } from './voice.js';
import { mountChatbot } from './chatbot.js';

export const state = { user: null, meta: null, sections: null };
const routes = [];
const route = (re, loader, opts = {}) => routes.push({ re, loader, ...opts });
const pages = {
  auth: () => import('./pages/auth.js'), home: () => import('./pages/home.js'), section: () => import('./pages/section.js'), assess: () => import('./pages/assess.js'),
  admin: () => import('./pages/admin.js'), farm: () => import('./pages/farm.js'), schemes: () => import('./pages/schemes.js'), community: () => import('./pages/community.js'), misc: () => import('./pages/misc.js')
};
route(/^\/auth$/, () => pages.auth().then(m => m.render), { public: true });
route(/^\/$/, () => pages.home().then(m => m.render));
route(/^\/section\/(\w+)(?:\/(\w+))?$/, () => pages.section().then(m => m.render));
route(/^\/assessment$/, () => pages.assess().then(m => m.renderInitial));
route(/^\/watch\/([\w-]+)$/, () => pages.assess().then(m => m.renderWatch));
route(/^\/quiz\/([\w-]+)$/, () => pages.assess().then(m => m.renderQuiz));
route(/^\/farm$/, () => pages.farm().then(m => m.render));
route(/^\/schemes$/, () => pages.schemes().then(m => m.renderList));
route(/^\/scheme\/([\w-]+)$/, () => pages.schemes().then(m => m.renderDetail));
route(/^\/community$/, () => pages.community().then(m => m.render));
route(/^\/offline$/, () => pages.misc().then(m => m.renderOffline), { public: true });
route(/^\/profile$/, () => pages.misc().then(m => m.renderProfile));
route(/^\/expert\/(\w+)$/, () => pages.misc().then(m => m.renderExpertCall));
route(/^\/expert-desk$/, () => pages.misc().then(m => m.renderExpertDesk));
route(/^\/admin$/, () => pages.admin().then(m => m.render));
route(/^\/help$/, () => pages.misc().then(m => m.renderHelp));

let leave = [];
export const onLeave = fn => leave.push(fn);
export const homeFor = u => u.role === 'admin' ? '#/admin' : u.role === 'expert' ? '#/expert-desk' : '#/';
export const go = p => { location.hash = '#' + p; };

export async function changeLanguage(code) {
  await setLang(code);
  if (state.user && auth.token) { try { await api('/auth/me', { method: 'PATCH', body: { language: code } }); state.user.language = code; } catch {} }
  render();
}
function header() {
  const path = location.hash.slice(1) || '/';
  const link = (href, label, key) => h('a', { href: '#' + href, class: path.startsWith(href) && href !== '/' ? 'act' : '' }, label);
  const langSel = h('select', { class: 'lang', 'aria-label': t('language'), onchange: e => changeLanguage(e.target.value) }, LANGS.map(([c, n]) => h('option', { value: c, selected: c === lang }, n)));
  if (!state.user) return h('header', { class: 'top' }, h('div', { class: 'in' }, h('a', { class: 'logo', href: '#/auth' }, h('img', { src: '/icons/icon.svg', alt: '' }), h('span', null, t('app'))), h('span', { class: 'sp' }), h('a', { class: 'btn ghost sm', href: '#/offline' }, '⬇ ' + t('offline')), langSel));
  const dd = h('div', { class: 'dd' }, h('button', { type: 'button', onclick: e => { e.stopPropagation(); dd.classList.toggle('open'); } }, t('dashboard') + ' ▾'),
    h('div', { class: 'menu' }, (state.user.role === 'farmer' ? [['/', t('home')], ['/profile', t('profile')], ['/schemes', t('schemes')], ['/farm', t('diary')], ['/community', t('community')], ['/offline', t('offline')], ['/help', t('help')]] : [['/profile', t('profile')]]).map(([p, l]) => h('a', { href: '#' + p, onclick: () => dd.classList.remove('open') }, l)),
      h('a', { href: '#/auth', style: { color: 'var(--red)' }, onclick: () => { auth.token = null; state.user = null; } }, t('logout'))));
  const isExpert = state.user.role === 'expert', isAdmin = state.user.role === 'admin';
  return h('header', { class: 'top' }, h('div', { class: 'in' },
    h('a', { class: 'logo', href: '#/' }, h('img', { src: '/icons/icon.svg', alt: '' }), h('div', null, h('div', null, t('app')), h('div', { class: 'small mut', style: { fontWeight: 400, lineHeight: 1 } }, t('tagline')))),
    h('nav', { class: 'main' }, dd, isAdmin ? link('/admin', 'Admin Panel') : isExpert ? link('/expert-desk', t('expert_desk')) : [link('/section/it', t('sec_it')), link('/section/agri', t('sec_agri')), link('/section/prec', t('sec_prec')), link('/farm', t('my_farming'))]),
    h('span', { class: 'sp' }), langSel, h('a', { href: '#/profile', class: 'btn ghost sm', title: state.user.name }, '👤 ' + state.user.name.split(' ')[0])));
}
document.addEventListener('click', () => document.querySelectorAll('.dd.open').forEach(d => d.classList.remove('open')));

async function render() {
  stopSpeaking(); leave.forEach(f => { try { f(); } catch {} }); leave = [];
  const path = location.hash.slice(1).split('?')[0] || '/';
  let match = null; for (const r of routes) { const m = path.match(r.re); if (m) { match = { r, params: m.slice(1) }; break; } }
  if (!match) { location.hash = '#/'; return; }
  if (!match.r.public && !state.user) { location.hash = '#/auth'; return; }
  if (path === '/auth' && state.user) { location.hash = homeFor(state.user); return; }
  if (path === '/' && state.user && state.user.role !== 'farmer') { location.hash = homeFor(state.user); return; }
  const app = $('#app'); app.replaceChildren(header(), h('main', { class: 'wrap' }, spinner()), h('footer', { class: 'foot noprint' }, '🌾 AgroGuide AI · Kisan Call Centre 1800 180 1551 · Emergency 112'));
  try {
    const fn = await match.r.loader();
    const node = await fn(...match.params);
    $('#app main').replaceChildren(node);
    if (state.user && state.user.role === 'farmer') mountChatbot(); else { document.getElementById('chat-fab')?.remove(); document.getElementById('chat-panel')?.remove(); }
    window.scrollTo(0, 0);
  } catch (e) {
    console.error(e);
    $('#app main').replaceChildren(h('div', { class: 'card empty' }, e.network ? t('offline_now') : t('err') + ' (' + (e.message || '') + ')', h('div', { class: 'mt' }, h('button', { class: 'btn', onclick: render }, t('retry')), ' ', h('a', { class: 'btn ghost', href: '#/offline' }, '⬇ ' + t('offline')))));
  }
}
window.addEventListener('hashchange', render);
window.addEventListener('offline', () => toast(t('offline_banner'), 'warn'));

(async function boot() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  try { state.meta = await api('/meta'); } catch {}
  if (auth.token) {
    try { const { user } = await api('/auth/me'); state.user = user; if (user.language !== lang) await setLang(user.language); }
    catch (e) { if (e.network) { location.hash = '#/offline'; } }
  }
  if (!location.hash) location.hash = state.user ? homeFor(state.user) : '#/auth';
  render();
})();
