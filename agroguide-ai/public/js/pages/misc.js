import { h, speakBtn, toast, spinner } from '../ui.js';
import { t, lang, LANGS, setLang } from '../i18n.js';
import { api, auth } from '../api.js';
import { renderPlayer } from '../player.js';
import { speak } from '../voice.js';
import { offAll, offDel, downloadVideo, keyOf } from '../offline.js';
import { state, onLeave, go, changeLanguage } from '../main.js';

// ---------------- Offline videos (works without internet) ----------------
export async function renderOffline() {
  const root = h('div'); const stage = h('div'); const list = h('div', { class: 'grid g3' });
  const banner = h('div', { class: 'alert warn', style: { display: navigator.onLine ? 'none' : '' } }, '📴 ' + t('offline_banner'));
  let player = null; onLeave(() => player?._destroy());
  async function load() {
    const items = (await offAll()).sort((a, b) => (a.lang === lang ? -1 : 1) - (b.lang === lang ? -1 : 1));
    list.replaceChildren(...(items.length ? items.map(it => h('div', { class: 'card' }, h('span', { style: { fontSize: '1.8rem' } }, it.video.icon), h('b', null, ' ' + it.video.title), h('div', { class: 'small mut' }, `${LANGS.find(l => l[0] === it.lang)?.[1] || it.lang}${it.blob ? ' · video' : ' · narrated'}`),
      h('div', { class: 'row mt' }, h('button', { class: 'btn sm', onclick: () => { player?._destroy(); player = renderPlayer(it.video, { lang: it.lang, offlineBlob: it.blob }); stage.replaceChildren(h('h2', null, it.video.title), player, h('div', { class: 'card mt' }, it.video.slides.map(s => h('div', { class: 'step' }, h('div', null, h('b', null, s.title), h('div', null, s.text)))))); window.scrollTo(0, 0); } }, '▶ ' + t('watch')),
        h('button', { class: 'btn ghost sm', onclick: async () => { await offDel(it.key); load(); } }, '🗑 ' + t('remove'))))) : [h('div', { class: 'empty card' }, t('no_downloads'))]));
  }
  await load();
  const dlAll = h('button', { class: 'btn ghost', onclick: async () => {
    dlAll.disabled = true; dlAll.textContent = t('downloading');
    try { const { plan } = await api('/plan'); const ids = plan ? plan.items.map(i => i.id) : (await api('/sections/it')).videos.map(v => v.id); for (const id of ids) await downloadVideo(id, lang); toast(t('downloaded'), 'ok'); } catch { toast(t('err'), 'err'); }
    dlAll.disabled = false; dlAll.textContent = '⬇ ' + t('download_all'); load();
  } }, '⬇ ' + t('download_all'));
  window.addEventListener('online', () => banner.style.display = 'none'); window.addEventListener('offline', () => banner.style.display = '');
  return h('div', null, h('div', { class: 'row' }, h('h1', { class: 'sp' }, '⬇ ' + t('offline_title')), speakBtn(() => t('offline_title') + '. ' + t('offline_sub')), auth.token ? dlAll : null, state.user ? null : h('a', { class: 'btn ghost', href: '#/auth' }, t('login'))), h('p', { class: 'mut' }, t('offline_sub')), banner, stage, h('div', { class: 'mt' }, list));
}

// ---------------- Profile ----------------
export async function renderProfile() {
  const u = state.user; const f = {}; const qrBox = h('div', { class: 'center qrbox' }, spinner());
  api('/auth/qr').then(r => qrBox.replaceChildren(h('img', { src: r.qr, alt: 'QR' }), h('div', null, h('a', { class: 'btn ghost sm mt', href: r.qr, download: 'AgroGuide-QR.png' }, '⬇ ' + t('download_qr')), ' ', h('button', { class: 'btn ghost sm mt', onclick: () => window.print() }, '🖨 ' + t('print'))))).catch(() => {});
  const inp = (k, label) => h('div', null, h('label', { class: 'f' }, label), f[k] = h('input', { class: 'in-t', value: u[k] || '' }));
  const sel = h('select', { class: 'in-t' }, LANGS.map(([c, n]) => h('option', { value: c, selected: c === u.language }, n)));
  return h('div', { class: 'grid g2', style: { alignItems: 'start' } },
    h('div', { class: 'card' }, h('h2', null, '👤 ' + t('profile_title')), h('div', { class: 'small mut' }, `${t('mobile')}: ${u.mobile || '-'} · ${t('email')}: ${u.email}`), inp('name', t('full_name')), inp('place', t('place')), inp('state', t('state')), inp('country', t('country')), inp('crop', t('main_crop')), h('label', { class: 'f' }, t('language')), sel,
      h('div', { class: 'row mt' }, h('button', { class: 'btn', onclick: async () => { const body = Object.fromEntries(Object.entries(f).map(([k, e]) => [k, e.value])); body.language = sel.value; const r = await api('/auth/me', { method: 'PATCH', body }); state.user = r.user; if (r.user.language !== lang) await changeLanguage(r.user.language); toast(t('updated'), 'ok'); } }, t('save')),
        h('a', { class: 'btn ghost', href: '#/auth', onclick: () => { auth.token = null; state.user = null; } }, t('logout')))),
    h('div', { class: 'card' }, h('h2', null, '▦ ' + t('your_qr')), h('p', { class: 'mut' }, t('qr_help')), qrBox));
}

// ---------------- Help ----------------
export async function renderHelp() {
  const guide = await api('/guides/tour'); const p = renderPlayer(guide, { icon: '🌾' }); onLeave(() => p._destroy());
  return h('div', null, h('h1', null, '❓ ' + t('help')), p, h('div', { class: 'card mt' }, h('p', null, '📞 Kisan Call Centre: ', h('a', { href: 'tel:18001801551' }, '1800 180 1551')), h('p', null, '🚨 112'), state.meta?.expertPhone ? h('p', null, '🎓 ', h('a', { href: 'tel:' + state.meta.expertPhone }, state.meta.expertPhone)) : null));
}

// ---------------- Human expert video call ----------------
export async function renderExpertCall(rid) {
  const isExpert = state.user.role === 'expert';
  const data = isExpert ? await api('/expert/queue') : await api('/expert/mine');
  const r = data.requests.find(x => x.id === rid); if (!r) return h('div', { class: 'empty' }, '404');
  if (!isExpert && r.status === 'pending') {
    // Expert busy: message + audio note, then poll until an expert accepts
    const msg = t('expert_busy') + ' ' + (state.user.mobile ? t('expert_will_call') + ' ' + state.user.mobile + '.' : '');
    speak(msg, lang);
    const iv = setInterval(async () => { try { const x = (await api('/expert/mine')).requests.find(q => q.id === rid); if (x && x.status !== 'pending') { clearInterval(iv); speak(t('expert_free'), lang); toast(t('expert_free'), 'ok', 6000); window.dispatchEvent(new HashChangeEvent('hashchange')); } } catch {} }, 5000);
    onLeave(() => clearInterval(iv));
    return h('div', { class: 'card center', style: { maxWidth: '640px', margin: '30px auto' } }, h('div', { style: { fontSize: '3.5rem' } }, '⏳'), h('h1', null, t('expert_busy_title')), h('div', { class: 'alert warn', style: { textAlign: 'left' } }, h('span', { style: { fontSize: '1.4rem' } }, '🔔'), h('div', { class: 'sp' }, msg), speakBtn(() => msg)),
      h('p', { class: 'mut' }, r.videoTitle || ''), h('div', { class: 'row', style: { justifyContent: 'center' } }, h('span', { class: 'spin' }), h('b', null, t('wait_status'))),
      h('div', { class: 'row mt', style: { justifyContent: 'center' } }, h('a', { class: 'btn ghost', href: '#/watch/' + r.videoId }, '← ' + t('wait_back')), state.meta?.expertPhone ? h('a', { class: 'btn ghost', href: 'tel:' + state.meta.expertPhone }, '📞 ' + state.meta.expertPhone) : null));
  }
  const room = encodeURIComponent(r.room); const name = encodeURIComponent(state.user.name);
  const src = `https://meet.jit.si/${room}#userInfo.displayName="${name}"&config.prejoinPageEnabled=false`;
  const note = h('textarea', { class: 'in-t', rows: 2, placeholder: t('app_notes'), style: { display: isExpert ? '' : 'none' } });
  const end = async () => { await api(`/expert/${rid}/end`, { method: 'POST', body: { notes: note.value } }); go(isExpert ? '/expert-desk' : '/quiz/' + r.videoId); };
  return h('div', null, h('h1', null, '📞 ' + t('expert_call')), h('p', { class: 'mut' }, `${r.videoTitle || ''} — ${t('expert_note')}`), h('div', { class: 'alert info' }, t('expert_wait') + ' ', state.meta?.expertPhone ? h('a', { href: 'tel:' + state.meta.expertPhone }, state.meta.expertPhone) : '', speakBtn(() => t('expert_call') + '. ' + t('expert_note'))),
    h('iframe', { src, allow: 'camera; microphone; fullscreen; display-capture', style: { width: '100%', height: '70vh', border: 0, borderRadius: '14px', background: '#000' }, title: 'Expert call' }), note,
    h('div', { class: 'row mt' }, h('button', { class: 'btn', onclick: end }, isExpert ? '✔ ' + t('end_call') : '✔ ' + t('end_call')), h('a', { class: 'btn ghost', href: src, target: '_blank', rel: 'noopener noreferrer' }, '↗ ' + t('join_call'))));
}
// ---------------- Expert desk + analytics ----------------
export async function renderExpertDesk() {
  const { requests, analytics } = await api('/expert/queue');
  return h('div', null, h('h1', null, '🎓 ' + t('expert_desk')), h('h2', null, t('queue')),
    requests.length ? h('div', { class: 'grid g2' }, requests.map(r => h('div', { class: 'card' }, h('div', { class: 'row' }, h('b', { class: 'sp' }, r.farmerName), h('span', { class: 'badge ' + (r.status === 'pending' ? 'red' : 'warn') }, r.status)), h('div', { class: 'small mut' }, `${r.district || ''}, ${r.state || ''} · ${r.mobile || ''} · ${r.language}`), h('div', null, r.videoTitle || r.videoId), h('div', { class: 'small' }, r.reason),
      h('button', { class: 'btn mt', onclick: async () => { await api(`/expert/${r.id}/accept`, { method: 'POST' }); go('/expert/' + r.id); } }, '📞 ' + t('accept'))))) : h('div', { class: 'empty card' }, t('none')),
    h('h2', { class: 'mt' }, '📊 ' + t('area_gap')), h('div', { class: 'card', style: { overflowX: 'auto' } }, h('table', null, h('thead', null, h('tr', null, [t('state'), t('farmers'), t('avg_trad'), t('avg_mod'), t('passed'), t('stuck'), t('main_gap')].map(x => h('th', null, x)))),
      h('tbody', null, analytics.length ? analytics.map(a => h('tr', null, h('td', null, a.area), h('td', null, a.farmers), h('td', null, a.tradAvg + '%'), h('td', null, a.modAvg + '%'), h('td', null, a.passed), h('td', null, a.stuck), h('td', null, a.gap))) : h('tr', null, h('td', { colspan: 7 }, t('none')))))));
}
