import { lang } from './i18n.js';
export const auth = {
  get token() { try { return localStorage.getItem('token'); } catch { return null; } },
  set token(v) { try { v ? localStorage.setItem('token', v) : localStorage.removeItem('token'); } catch {} },
  user: null
};
export async function api(path, { method = 'GET', body, form, lang: l } = {}) {
  const url = '/api' + path + (method === 'GET' ? (path.includes('?') ? '&' : '?') + 'lang=' + (l || lang) : '');
  const headers = {}; if (auth.token) headers.Authorization = 'Bearer ' + auth.token;
  let payload;
  if (form) payload = form; else if (body) { headers['content-type'] = 'application/json'; payload = JSON.stringify(body); }
  let r;
  try { r = await fetch(url, { method, headers, body: payload }); } catch (e) { const err = new Error('network'); err.network = true; throw err; }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const err = new Error(data.error || 'error'); err.status = r.status; err.data = data; if (r.status === 401 && auth.token) { auth.token = null; location.hash = '#/auth'; } throw err; }
  return data;
}
