// Voice layer: text-to-speech (browser voices, with server TTS fallback), speech-to-text (Web Speech API, with
// optional server Whisper fallback), audio recording (MediaRecorder) and voice translation (spoken language -> app language).
import { lang as appLang, t, BCP, LANGS } from './i18n.js';
import { api, auth } from './api.js';

// ---------- Text to speech ----------
let voices = [];
const loadVoices = () => { voices = speechSynthesis.getVoices(); };
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.addEventListener?.('voiceschanged', loadVoices); }
const voiceFor = code => voices.find(v => v.lang.toLowerCase() === BCP[code].toLowerCase()) || voices.find(v => v.lang.toLowerCase().startsWith(code));
let token = 0, audioEl = null;
const chunk = (text, n = 170) => {
  const parts = text.replace(/\s+/g, ' ').match(/[^.!?।\n]+[.!?।]?/g) || [text]; const out = []; let cur = '';
  for (const p of parts) { if ((cur + p).length > n) { if (cur) out.push(cur.trim()); cur = p; while (cur.length > n) { out.push(cur.slice(0, n)); cur = cur.slice(n); } } else cur += p; }
  if (cur.trim()) out.push(cur.trim()); return out;
};
export function stopSpeaking() { token++; try { speechSynthesis.cancel(); } catch {} if (audioEl) { audioEl.pause(); audioEl = null; } }
export async function speak(text, code = appLang) {
  stopSpeaking(); const my = token; text = String(text || '').trim(); if (!text) return false;
  const v = 'speechSynthesis' in window && voiceFor(code);
  if (v) {
    for (const part of chunk(text, 220)) {
      if (my !== token) return false;
      const ok = await new Promise(res => {
        const u = new SpeechSynthesisUtterance(part); u.voice = v; u.lang = v.lang; u.rate = 0.92;
        u.onend = () => res(true); u.onerror = () => res(false); speechSynthesis.speak(u);
      });
      if (!ok) break;
    }
    return my === token;
  }
  // fallback: server TTS (Google) played as mp3 chunks
  for (const part of chunk(text)) {
    if (my !== token) return false;
    const ok = await new Promise(res => {
      const a = audioEl = new Audio('/api/tts?lang=' + code + '&text=' + encodeURIComponent(part));
      a.onended = () => res(true); a.onerror = () => res(false); a.play().catch(() => res(false));
    });
    if (!ok) return false;
  }
  return my === token;
}
// estimate how long narration would take when no voice is available (keeps lessons moving)
export const readingMs = text => Math.max(3500, text.length * 70);

// ---------- Speech to text + recording ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const sttSupported = () => !!SR || !!navigator.mediaDevices;
export async function translate(texts, to) {
  const r = await api('/translate', { method: 'POST', body: { texts, to } }); return r.texts;
}
/** Start listening. Returns {stop():Promise<{text,blob,url}>}. */
export async function startListening(code = appLang, { onInterim } = {}) {
  let stream = null, rec = null, chunks = [], finalText = '', sr = null;
  if (navigator.mediaDevices?.getUserMedia) {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { throw new Error('mic_denied'); }
    try { rec = new MediaRecorder(stream); rec.ondataavailable = e => e.data.size && chunks.push(e.data); rec.start(); } catch { rec = null; }
  }
  let srDone = Promise.resolve();
  if (SR) {
    sr = new SR(); sr.lang = BCP[code] || 'en-IN'; sr.continuous = true; sr.interimResults = true;
    srDone = new Promise(res => { sr.onend = res; sr.onerror = res; });
    sr.onresult = e => { let interim = ''; finalText = ''; for (const r of e.results) { if (r.isFinal) finalText += r[0].transcript + ' '; else interim += r[0].transcript; } onInterim?.((finalText + interim).trim()); };
    try { sr.start(); } catch {}
  } else if (!stream) throw new Error('mic_unsupported');
  return {
    async stop() {
      try { sr?.stop(); } catch {}
      const blobP = new Promise(res => { if (!rec || rec.state === 'inactive') return res(null); rec.onstop = () => res(chunks.length ? new Blob(chunks, { type: rec.mimeType || 'audio/webm' }) : null); rec.stop(); });
      await Promise.race([srDone, new Promise(r => setTimeout(r, 1500))]);
      const blob = await blobP; stream?.getTracks().forEach(tr => tr.stop());
      let text = finalText.trim();
      if (!text && blob && !SR) { // no browser STT: use server (Whisper) if configured
        try { const fd = new FormData(); fd.append('audio', blob, 'a.webm'); fd.append('lang', code); text = (await api('/stt', { method: 'POST', form: fd })).text || ''; } catch {}
      }
      return { text, blob, url: blob ? URL.createObjectURL(blob) : null };
    }
  };
}

// ---------- Voice input widget ----------
import { h, toast } from './ui.js';
/**
 * Mic widget: record -> transcript -> (translate to app language if spoken in another) -> onText(text, {blob,url}).
 * opts.translateTo: language the result must be in (default app language). opts.showAudio: show playback of recording.
 */
export function voiceInput(onText, { showAudio = true, translateTo = appLang, spokenSelect = true, hint = '' } = {}) {
  let ctl = null, spoken = appLang;
  const status = h('span', { class: 'small mut' }, hint);
  const audio = h('audio', { controls: true, style: { display: 'none' } });
  const btn = h('button', { class: 'icon-btn', type: 'button', title: t('record'), 'aria-label': t('record') }, '🎤');
  const sel = spokenSelect ? h('select', { class: 'lang', title: t('spoken_in'), 'aria-label': t('spoken_in'), onchange: e => spoken = e.target.value }, LANGS.map(([c, n]) => h('option', { value: c, selected: c === appLang }, n))) : null;
  btn.addEventListener('click', async () => {
    if (ctl) {
      btn.disabled = true; const c = ctl; ctl = null; btn.classList.remove('rec'); btn.textContent = '🎤';
      const r = await c.stop(); btn.disabled = false;
      if (r.url && showAudio) { audio.src = r.url; audio.style.display = ''; }
      let text = r.text;
      if (!text) { status.textContent = t('not_understood'); return; }
      status.textContent = t('heard') + ': ' + text;
      if (spoken !== translateTo) { try { const [tx] = await translate([text], translateTo); status.textContent = t('heard') + ': ' + text + '  →  ' + tx; text = tx; } catch {} }
      onText(text, r);
      return;
    }
    try { ctl = await startListening(spoken, { onInterim: s => status.textContent = '🎙 ' + s }); }
    catch (e) { toast(t(e.message === 'mic_denied' ? 'mic_denied' : 'mic_unsupported'), 'err'); return; }
    btn.classList.add('rec'); btn.textContent = '⏹'; status.textContent = t('recording'); audio.style.display = 'none';
  });
  return h('div', { class: 'vin' }, btn, sel, status, showAudio ? audio : null);
}

// ---------- Spoken answer matching for MCQs ----------
const NUM = { 1: ['1', 'one', 'first', 'a', 'ஒன்று', 'ஒன்னு', 'முதல்', 'ஏ', 'एक', 'पहला', 'ए', 'ఒకటి', 'ఏ'], 2: ['2', 'two', 'second', 'b', 'bee', 'be', 'இரண்டு', 'பி', 'दो', 'दूसरा', 'बी', 'రెండు', 'బి'], 3: ['3', 'three', 'third', 'c', 'see', 'sea', 'மூன்று', 'சி', 'तीन', 'तीसरा', 'सी', 'మూడు', 'సి'], 4: ['4', 'four', 'fourth', 'd', 'dee', 'நான்கு', 'டி', 'चार', 'चौथा', 'डी', 'నాలుగు', 'డి'] };
const norm = s => s.toLowerCase().replace(/[.,!?।"'()]/g, ' ').replace(/\s+/g, ' ').trim();
const bigrams = s => { s = s.replace(/\s/g, ''); const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); } return m; };
const dice = (a, b) => { const A = bigrams(a), B = bigrams(b); let n = 0, tot = 0; A.forEach((v, k) => { tot += v; if (B.has(k)) n += Math.min(v, B.get(k)); }); B.forEach(v => tot += v); return tot ? 2 * n / tot : 0; };
/** returns option index or -1 */
export function matchSpoken(transcript, options) {
  const tr = norm(transcript); if (!tr) return -1;
  const words = tr.split(' ');
  // 1) explicit letter / number words ("option b", "2", "ஆப்ஷன் பி")
  const hits = [];
  for (const [n, list] of Object.entries(NUM)) if (words.some(w => list.includes(w)) && (words.length <= 4 || /option|ஆப்ஷன்|விருப்பம்|विकल्प|ऑप्शन|answer|பதில்|उत्तर/.test(tr))) hits.push(+n - 1);
  if (hits.length === 1) return hits[0];
  // 2) similarity to option text
  const sc = options.map(o => { const on = norm(o); return Math.max(dice(tr, on), on && tr.includes(on) ? 1 : 0); });
  const best = Math.max(...sc), idx = sc.indexOf(best), second = [...sc].sort((a, b) => b - a)[1] || 0;
  return best >= 0.4 && best - second >= 0.08 ? idx : -1;
}
