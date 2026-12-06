import { h, speakBtn, toast } from '../ui.js';
import { t, lang } from '../i18n.js';
import { api } from '../api.js';
import { renderPlayer } from '../player.js';
import { downloadVideo, isDownloaded, offPut, keyOf } from '../offline.js';
import { onLeave, go } from '../main.js';

export async function render(sid, tid) {
  const sec = await api('/sections/' + sid);
  let cur = sec.topics.find(x => x.id === tid) || sec.topics[0]; let player = null;
  const main = h('div'); const nav = h('nav');
  const stopPlayer = () => { player?._destroy(); player = null; }; onLeave(stopPlayer);
  const topicText = tp => `${tp.title}. ${tp.intro}. ${tp.points.join('. ')}`;
  async function draw() {
    stopPlayer();
    nav.replaceChildren(...sec.topics.map(tp => h('button', { class: cur.id === tp.id ? 'act' : '', onclick: () => { cur = tp; history.replaceState(null, '', `#/section/${sid}/${tp.id}`); draw(); } }, h('span', null, tp.icon), tp.title)));
    const vid = cur.video ? await api('/videos/' + cur.video) : null;
    const body = h('div', { class: 'card' }, h('div', { class: 'row' }, h('span', { style: { fontSize: '2rem' } }, cur.icon), h('h2', { class: 'sp', style: { margin: 0 } }, cur.title), speakBtn(() => topicText(cur), { label: true }),
        h('button', { class: 'btn ghost sm noprint', onclick: () => window.print() }, '⬇ ' + t('download_pdf'))),
      h('p', { style: { fontSize: '1.05rem' } }, cur.intro), h('ul', null, cur.points.map(p => h('li', null, p))),
      cur.benefits ? h('div', null, h('h3', null, t('benefits')), h('ul', null, cur.benefits.map(b => h('li', null, '✓ ' + b)))) : null);
    if (vid) {
      const v = vid.slides ? vid : await api('/videos/' + vid.id);
      const dl = h('button', { class: 'btn ghost sm noprint' }, '⬇ ' + t('download_offline'));
      isDownloaded(v.id).then(d => { if (d) { dl.textContent = '✓ ' + t('downloaded'); dl.disabled = true; } });
      dl.addEventListener('click', async () => { dl.disabled = true; dl.textContent = t('downloading'); try { await downloadVideo(v.id); dl.textContent = '✓ ' + t('downloaded'); toast(t('downloaded'), 'ok'); } catch { dl.disabled = false; dl.textContent = '⬇ ' + t('download_offline'); toast(t('err'), 'err'); } });
      player = renderPlayer(v, { onProgress: p => api('/progress/video/' + v.id + '/watch', { method: 'POST', body: { pct: p } }).catch(() => {}), onComplete: () => api('/progress/video/' + v.id + '/watch', { method: 'POST', body: { pct: 100, completed: true } }).then(r => { if (r.status === 'watched') toast(t('video_done'), 'ok', 6000, true); }).catch(() => {}) });
      body.append(h('h3', { class: 'mt' }, '▶ ' + t('related_video') + ': ' + v.title), player, h('div', { class: 'row mt' }, dl));
    } else if (cur.id === 'schemes') body.append(h('a', { class: 'btn mt', href: '#/schemes' }, t('schemes') + ' →'));
    else if (cur.id === 'weather') body.append(h('a', { class: 'btn mt', href: '#/farm' }, t('weather') + ' →'));
    main.replaceChildren(body);
  }
  await draw();
  const head = h('div', { class: 'card mb' }, h('div', { class: 'row' }, h('span', { style: { fontSize: '2.4rem' } }, sec.icon), h('div', { class: 'sp' }, h('h1', { style: { margin: 0 } }, sec.title), h('div', { class: 'mut' }, sec.subtitle)), speakBtn(() => `${sec.title}. ${sec.intro}`, { label: true })), h('p', { class: 'mut small', style: { margin: '6px 0 0' } }, '🔊 ' + t('explain_section')));
  const all = h('div', { class: 'card mt noprint' }, h('h3', null, t('section_videos')), h('div', { class: 'grid g3' }, sec.videos.map(v => h('a', { class: 'card', style: { textDecoration: 'none', color: 'inherit' }, href: '#/watch/' + v.id }, h('span', { style: { fontSize: '1.8rem' } }, v.icon), h('div', null, h('b', null, v.title)), h('div', { class: 'small mut' }, v.summary)))));
  return h('div', null, head, h('div', { class: 'side' }, h('div', null, h('h3', null, t('topics')), nav), main), all);
}
