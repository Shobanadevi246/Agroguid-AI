import { h, toast, spinner } from '../ui.js';
import { t, lang, LANGS, setLang } from '../i18n.js';
import { api, auth } from '../api.js';
import { renderPlayer } from '../player.js';
import { speakBtn } from '../ui.js';
import { state, go, onLeave } from '../main.js';

export async function render() {
  const guide = await api('/guides/signup').catch(() => null);
  let tab = 'signup'; const right = h('div', { class: 'card' });
  const left = h('div', { class: 'card' }, h('h2', null, t('how_signup')), h('p', { class: 'mut' }, t('how_signup_sub')));
  if (guide) { const p = renderPlayer(guide, { icon: '📲' }); left.append(p); onLeave(() => p._destroy()); }
  left.append(h('div', { class: 'row mt' }, h('b', null, t('language') + ':'), LANGS.map(([c, n]) => h('button', { class: 'btn sm ' + (c === lang ? '' : 'ghost'), onclick: async () => { await setLang(c); location.reload(); } }, n))),
    h('div', { class: 'row mt' }, speakBtn(() => guide ? guide.slides.map(s => s.title + '. ' + s.text).join(' ') : ''), h('span', { class: 'small mut' }, t('listen'))));
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  function draw() {
    tabs.replaceChildren(...[['signup', t('signup')], ['login', t('login')], ['qr', t('login_qr')]].map(([k, l]) => h('button', { class: tab === k ? 'act' : '', role: 'tab', onclick: () => { tab = k; draw(); } }, l)));
    right.replaceChildren(tabs, tab === 'signup' ? signupForm() : tab === 'login' ? loginForm() : qrForm());
  }
  draw();
  return h('div', { class: 'grid g2', style: { alignItems: 'start' } }, left, right);

  function field(name, label, type = 'text', extra = {}) {
    const inp = type === 'select' ? h('select', { class: 'in-t', name, id: 'f_' + name }, extra.options) : h('input', { class: 'in-t', name, id: 'f_' + name, type, autocomplete: extra.ac || 'off', inputmode: extra.im, placeholder: extra.ph || '', maxlength: extra.max });
    const err = h('div', { class: 'err' });
    return { el: h('div', null, h('label', { class: 'f', for: 'f_' + name }, label), inp, err), inp, err };
  }
  function signupForm() {
    const f = {
      name: field('name', t('full_name'), 'text', { ac: 'name' }), mobile: field('mobile', t('mobile'), 'tel', { im: 'numeric', max: 10, ac: 'tel-national' }), email: field('email', t('email'), 'email', { ac: 'email' }),
      place: field('place', t('place'), 'text'), state: field('state', t('state'), 'text'), country: field('country', t('country'), 'text'),
      language: field('language', t('language'), 'select', { options: LANGS.map(([c, n]) => h('option', { value: c, selected: c === lang }, n)) }),
      crop: field('crop', t('main_crop'), 'text'), password: field('password', t('password'), 'password', { ac: 'new-password' }), confirm: field('confirm', t('confirm_password'), 'password', { ac: 'new-password' })
    };
    f.country.inp.value = 'India';
    f.language.inp.addEventListener('change', async e => { await setLang(e.target.value); });
    const msgs = { name: 'v_name', mobile: 'v_mobile', email: 'v_email', place: 'v_place', state: 'v_state', country: 'v_country', password: 'v_password' };
    const form = h('form', { novalidate: true, onsubmit: async e => {
      e.preventDefault(); Object.values(f).forEach(x => { x.err.textContent = ''; x.inp.classList.remove('bad'); });
      const body = Object.fromEntries(Object.entries(f).map(([k, x]) => [k, x.inp.value])); const bad = []; delete body.confirm;
      if (body.name.trim().length < 2) bad.push('name'); if (!/^(\+?91)?[6-9]\d{9}$/.test(body.mobile.replace(/\s/g, ''))) bad.push('mobile'); if (!/^\S+@\S+\.\S+$/.test(body.email)) bad.push('email');
      ['place', 'state', 'country'].forEach(k => !body[k].trim() && bad.push(k)); if (body.password.length < 8) bad.push('password');
      bad.forEach(k => { f[k].err.textContent = t(msgs[k]); f[k].inp.classList.add('bad'); });
      if (f.confirm.inp.value !== body.password) { f.confirm.err.textContent = t('v_match'); f.confirm.inp.classList.add('bad'); bad.push('confirm'); }
      if (bad.length) { f[bad[0]].inp.focus(); return; }
      btn.disabled = true;
      try {
        const r = await api('/auth/signup', { method: 'POST', body }); auth.token = r.token; state.user = r.user; await setLang(r.user.language);
        showQR(r.qr);
      } catch (er) {
        btn.disabled = false; const k = er.data?.error;
        if (k === 'mobile_exists') { f.mobile.err.textContent = t(k); } else if (k === 'email_exists') { f.email.err.textContent = t(k); } else toast(t('err'), 'err');
      }
    } }, ['name', 'mobile', 'email', 'place', 'state', 'country', 'language', 'crop', 'password', 'confirm'].map(k => f[k].el));
    const btn = h('button', { class: 'btn mt', type: 'submit', style: { width: '100%' } }, t('create_account')); form.append(btn); return form;
  }
  function showQR(qr) {
    right.replaceChildren(h('div', { class: 'center qrbox' }, h('h2', null, '✅ ' + t('your_qr')), h('img', { src: qr, alt: 'QR' }), h('p', { class: 'mut' }, t('qr_help')),
      h('div', { class: 'row', style: { justifyContent: 'center' } }, h('a', { class: 'btn ghost', href: qr, download: 'AgroGuide-QR.png' }, '⬇ ' + t('download_qr')), h('button', { class: 'btn ghost', onclick: () => window.print() }, '🖨 ' + t('print')), h('button', { class: 'btn', onclick: () => go('/') }, t('go_home') + ' →')), speakBtn(() => t('your_qr') + '. ' + t('qr_help'))));
  }
  function loginForm() {
    const id = field('identifier', t('mobile_email'), 'text', { ac: 'username' }), pw = field('password', t('password'), 'password', { ac: 'current-password' });
    return h('form', { onsubmit: async e => { e.preventDefault(); try { const r = await api('/auth/login', { method: 'POST', body: { identifier: id.inp.value, password: pw.inp.value } }); finish(r); } catch (er) { pw.err.textContent = t(er.data?.error === 'too_many' ? 'too_many' : 'invalid_credentials'); } } },
      h('h2', null, t('welcome_back')), h('p', { class: 'mut' }, t('login_continue')), id.el, pw.el, h('button', { class: 'btn mt', style: { width: '100%' } }, t('login')), h('p', { class: 'small mut center' }, t('forgot')),
      h('div', { class: 'center mt' }, h('button', { type: 'button', class: 'btn ghost', onclick: () => { tab = 'qr'; draw(); } }, '▦ ' + t('login_qr'))));
  }
  async function finish(r) { auth.token = r.token; state.user = r.user; await setLang(r.user.language); go(r.user.role === 'admin' ? '/admin' : r.user.role === 'expert' ? '/expert-desk' : '/'); }
  function qrForm() {
    let token = null, scanner = null; const pw = field('password', t('password'), 'password', { ac: 'current-password' });
    const status = h('div', { class: 'small', style: { margin: '8px 0' } }); const reader = h('div', { id: 'qr-reader' });
    const loginBtn = h('button', { class: 'btn mt', style: { width: '100%' }, disabled: true, onclick: async () => { try { finish(await api('/auth/login', { method: 'POST', body: { qrToken: token, password: pw.inp.value } })); } catch { pw.err.textContent = t('invalid_credentials'); } } }, t('login'));
    const got = txt => { if (!/^AGROGUIDE:[a-f0-9]{48}$/.test(txt)) { status.textContent = '❌ ' + t('qr_bad'); return false; } token = txt; status.textContent = '✅ ' + t('qr_read'); loginBtn.disabled = false; pw.inp.focus(); return true; };
    const lib = () => new Promise((res, rej) => { if (window.Html5Qrcode) return res(); const s = document.createElement('script'); s.src = '/vendor/html5-qrcode/html5-qrcode.min.js'; s.onload = res; s.onerror = rej; document.head.append(s); });
    const stopCam = async () => { try { await scanner?.stop(); } catch {} scanner = null; };
    onLeave(stopCam);
    const start = h('button', { class: 'btn', type: 'button', onclick: async () => { await lib(); scanner = new Html5Qrcode('qr-reader'); try { await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: 240 }, async txt => { if (got(txt)) await stopCam(); }); } catch { status.textContent = '❌ ' + t('mic_denied'); } } }, '📷 ' + t('scan_qr'));
    const file = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' }, onchange: async e => { await lib(); const sc = new Html5Qrcode('qr-reader'); try { got(await sc.scanFile(e.target.files[0], false)); } catch { status.textContent = '❌ ' + t('qr_bad'); } } });
    return h('div', null, h('h2', null, t('login_qr')), h('div', { class: 'row' }, start, h('button', { class: 'btn ghost', type: 'button', onclick: () => file.click() }, '🖼 ' + t('upload_qr')), file), reader, status, pw.el, loginBtn);
  }
}
