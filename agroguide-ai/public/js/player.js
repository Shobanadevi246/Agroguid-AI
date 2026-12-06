// Video player. Order of preference for the farmer's language:
//  1) real video source configured for that language (YouTube or mp4) 2) narrated lesson (slides + voice) in that language.
// Reports progress (0-100) and completion so the Tracker agent can lock/unlock quizzes.
import { h } from './ui.js';
import { t, lang as appLang } from './i18n.js';
import { speak, stopSpeaking, readingMs } from './voice.js';

let ytReady = null;
const loadYT = () => ytReady || (ytReady = new Promise(res => { if (window.YT?.Player) return res(); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; window.onYouTubeIframeAPIReady = res; s.onerror = () => res(); document.head.append(s); }));

export function renderPlayer(video, { onProgress, onComplete, offlineBlob, lang = appLang, icon } = {}) {
  const root = h('div', { class: 'player' });
  let destroyed = false, done = false, lastPct = 0;
  const report = pct => { pct = Math.round(pct); if (pct > lastPct) { lastPct = pct; onProgress?.(pct); } if (pct >= 90 && !done) { done = true; onComplete?.(); } };
  const src = offlineBlob ? { type: 'mp4', url: URL.createObjectURL(offlineBlob) } : (video.sources?.[lang] || video.sources?.en);

  if (src?.type === 'mp4') {
    const v = h('video', { controls: true, preload: 'metadata', playsinline: true, src: src.url });
    v.addEventListener('timeupdate', () => v.duration && report(v.currentTime / v.duration * 100));
    v.addEventListener('ended', () => report(100)); root.append(v);
  } else if (src?.type === 'youtube') {
    const holder = h('div', { class: 'yt' }); root.append(holder);
    loadYT().then(() => {
      if (destroyed || !window.YT?.Player) return;
      const inner = h('div'); holder.append(inner);
      const p = new YT.Player(inner, { videoId: src.id, width: '100%', height: '100%', playerVars: { rel: 0, hl: lang, cc_lang_pref: lang, cc_load_policy: 1, playsinline: 1 }, events: {
        onStateChange: e => { if (e.data === 0) report(100); } } });
      const iv = setInterval(() => { if (destroyed) return clearInterval(iv); try { const d = p.getDuration(); if (d) report(p.getCurrentTime() / d * 100); } catch {} }, 2000);
    });
  } else {
    // ---- narrated lesson ----
    const slides = video.slides || []; let i = 0, playing = false, run = 0, timer = null;
    const big = h('div', { class: 'big' }, video.icon || icon || '🌱'), title = h('h3'), text = h('p');
    const stage = h('div', { class: 'stage' }, big, title, text);
    const fill = h('i'); const pbtn = h('button', { 'aria-label': 'play/pause', type: 'button' }, '▶');
    const lbl = h('span', { class: 'small' }), prev = h('button', { type: 'button', 'aria-label': t('prev') }, '⏮'), next = h('button', { type: 'button', 'aria-label': t('next') }, '⏭');
    const show = () => { const s = slides[i]; title.textContent = s.title; text.textContent = s.text; lbl.textContent = `${i + 1}/${slides.length}`; fill.style.width = (i / slides.length * 100) + '%'; };
    async function play() {
      const my = ++run; playing = true; pbtn.textContent = '⏸';
      while (playing && my === run && i < slides.length) {
        show(); const s = slides[i]; const full = s.title + '. ' + s.text;
        const t0 = Date.now(); const ok = await speak(full, lang);
        if (my !== run || destroyed) return;
        if (!ok) { const wait = readingMs(full) - (Date.now() - t0); if (wait > 0) await new Promise(r => { timer = setTimeout(r, wait); }); if (my !== run || destroyed) return; }
        i++; report(i / slides.length * 100);
      }
      if (my === run && i >= slides.length) { playing = false; pbtn.textContent = '↻'; fill.style.width = '100%'; i = 0; report(100); }
    }
    const pause = () => { run++; playing = false; clearTimeout(timer); stopSpeaking(); pbtn.textContent = '▶'; };
    pbtn.addEventListener('click', () => playing ? pause() : play());
    prev.addEventListener('click', () => { const w = playing; pause(); i = Math.max(0, i - 1); show(); if (w) play(); });
    next.addEventListener('click', () => { const w = playing; pause(); i = Math.min(slides.length - 1, i + 1); show(); if (w) play(); });
    root.append(stage, h('div', { class: 'bar' }, prev, pbtn, next, h('div', { class: 'prog' }, fill), lbl));
    if (slides.length) show();
    root._pause = pause;
  }
  root._destroy = () => { destroyed = true; stopSpeaking(); root._pause?.(); };
  return root;
}
