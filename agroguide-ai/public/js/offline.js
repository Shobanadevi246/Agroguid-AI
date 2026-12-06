// IndexedDB store for offline lessons (video JSON in the farmer's language + optional mp4 blob + topic content)
const open = () => new Promise((res, rej) => { const r = indexedDB.open('agroguide', 1); r.onupgradeneeded = () => r.result.createObjectStore('items'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const s = db.transaction('items', mode).objectStore('items'); const q = fn(s); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); };
export const offPut = (k, v) => tx('readwrite', s => s.put(v, k));
export const offGet = k => tx('readonly', s => s.get(k));
export const offDel = k => tx('readwrite', s => s.delete(k));
export const offAll = async () => { const db = await open(); return new Promise(res => { const out = []; const c = db.transaction('items').objectStore('items').openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out.push({ key: cur.key, ...cur.value }); cur.continue(); } else res(out); }; c.onerror = () => res(out); }); };
import { api } from './api.js';
import { lang } from './i18n.js';
export const keyOf = (id, l = lang) => `${id}:${l}`;
export async function downloadVideo(id, l = lang) {
  const video = await api('/videos/' + id, { lang: l });
  let blob = null; const src = video.sources?.[l] || video.sources?.en;
  if (src && src.type === 'mp4') { try { blob = await (await fetch(src.url)).blob(); } catch {} }
  await offPut(keyOf(id, l), { id, lang: l, video, blob, savedAt: Date.now() });
  return true;
}
export const isDownloaded = async (id, l = lang) => !!(await offGet(keyOf(id, l)));
