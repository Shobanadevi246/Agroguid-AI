import { h, spinner, toast } from '../ui.js';
import { api } from '../api.js';

const fmt = d => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const REG = { regular: ['Regular', ''], overdue: ['Video overdue', 'warn'], inactive: ['Inactive 7+ days', 'red'], not_started: ['Assessment not done', 'gray'] };
const csv = (rows, name) => { const a = h('a', { href: URL.createObjectURL(new Blob([rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })), download: name }); a.click(); };

export async function render() {
  const d = await api('/admin/overview'); let tab = 'farmers', filter = 'all', q = '';
  const body = h('div'); const tabs = h('div', { class: 'tabs' });
  const stat = (n, label, cls = '') => h('div', { class: 'card stat ' + cls }, h('div', { class: 'n' }, n), h('div', { class: 'mut small' }, label));
  const stats = h('div', { class: 'grid g4 mb' }, stat(d.totals.farmers, 'Farmers signed up'), stat(d.totals.assessed, 'Completed assessment'), stat(d.totals.regular, 'Learning regularly', 'ok'), stat(d.totals.overdue + d.totals.inactive, 'Overdue / inactive', 'bad'), stat(d.totals.expertTotal, 'Expert requests'), stat(d.totals.expertPending, 'Expert requests pending', 'bad'));
  function draw() {
    tabs.replaceChildren(...[['farmers', '👩‍🌾 Farmers & learning activity'], ['experts', '🎓 Expert requests'], ['areas', '📊 Skill gap by area']].map(([k, l]) => h('button', { class: tab === k ? 'act' : '', onclick: () => { tab = k; draw(); } }, l)));
    body.replaceChildren(tab === 'farmers' ? farmers() : tab === 'experts' ? experts() : areas());
  }
  function farmers() {
    const rows = d.farmers.filter(f => (filter === 'all' || f.regularity === filter) && (!q || (f.name + f.mobile + f.place + f.state + f.email).toLowerCase().includes(q.toLowerCase())));
    const search = h('input', { class: 'in-t', placeholder: 'Search name, mobile, place...', value: q, style: { maxWidth: '280px' }, oninput: e => { q = e.target.value; clearTimeout(search._t); search._t = setTimeout(draw, 250); } });
    const sel = h('select', { class: 'in-t', style: { maxWidth: '220px' }, onchange: e => { filter = e.target.value; draw(); } }, h('option', { value: 'all' }, 'All farmers'), Object.entries(REG).map(([k, [l]]) => h('option', { value: k, selected: filter === k }, l)));
    setTimeout(() => { if (q) { search.focus(); search.setSelectionRange(q.length, q.length); } });
    return h('div', { class: 'card' }, h('div', { class: 'row mb' }, search, sel, h('span', { class: 'sp' }), h('span', { class: 'small mut' }, rows.length + ' shown'), h('button', { class: 'btn ghost sm', onclick: () => csv([['Name', 'Mobile', 'Email', 'Place', 'State', 'Signed up', 'Traditional %', 'Modern %', 'Videos passed', 'Videos assigned', 'Last active', 'Status'], ...rows.map(f => [f.name, f.mobile, f.email, f.place, f.state, f.signedUp, f.trad, f.modern, f.passed, f.total, f.lastActive, REG[f.regularity][0]])], 'farmers.csv') }, '⬇ CSV')),
      h('div', { class: 'tbl' }, h('table', null, h('thead', null, h('tr', null, ['Farmer', 'Mobile', 'Place', 'Signed up', 'Assessment', 'Videos passed', 'Last active', 'Status'].map(x => h('th', null, x)))),
        h('tbody', null, rows.length ? rows.map(f => h('tr', null, h('td', null, h('b', null, f.name), h('div', { class: 'small mut' }, f.email)), h('td', null, f.mobile ? h('a', { href: 'tel:' + f.mobile }, f.mobile) : '-'), h('td', null, `${f.place}, ${f.state}`), h('td', null, fmt(f.signedUp)),
          h('td', null, f.assessed ? `Trad ${f.trad}% · Modern ${f.modern}%` : '—'), h('td', null, f.total ? `${f.passed} / ${f.total}` : '—'), h('td', null, f.idleDays === 0 ? 'Today' : f.idleDays + ' day(s) ago'),
          h('td', null, h('span', { class: 'badge ' + REG[f.regularity][1] }, REG[f.regularity][0]), f.stuck ? h('span', { class: 'badge red', style: { marginLeft: '4px' } }, 'Needs expert') : null))) : [h('tr', null, h('td', { colspan: 8, class: 'empty' }, 'No farmers found'))]))));
  }
  function experts() {
    return h('div', { class: 'card' }, h('div', { class: 'row mb' }, h('h3', { class: 'sp', style: { margin: 0 } }, 'Farmers who asked for an agriculture expert'), h('button', { class: 'btn ghost sm', onclick: () => csv([['Farmer', 'Mobile', 'Email', 'Place', 'State', 'Language', 'Video', 'Reason', 'Status', 'Expert', 'Requested'], ...d.requests.map(r => [r.farmerName, r.mobile, r.email, r.place, r.state, r.language, r.video, r.reason, r.status, r.expert, r.at])], 'expert-requests.csv') }, '⬇ CSV')),
      h('div', { class: 'tbl' }, h('table', null, h('thead', null, h('tr', null, ['Farmer', 'Mobile', 'Place', 'Language', 'Video / topic', 'Reason', 'Status', 'Requested'].map(x => h('th', null, x)))),
        h('tbody', null, d.requests.length ? d.requests.map(r => h('tr', null, h('td', null, h('b', null, r.farmerName), h('div', { class: 'small mut' }, r.email || '')), h('td', null, r.mobile ? h('a', { class: 'btn sm', href: 'tel:' + r.mobile }, '📞 ' + r.mobile) : '-'), h('td', null, `${r.place || ''}, ${r.state || ''}`), h('td', null, r.language), h('td', null, r.video), h('td', { class: 'small' }, r.reason),
          h('td', null, h('span', { class: 'badge ' + (r.status === 'pending' ? 'red' : r.status === 'done' ? '' : 'warn') }, r.status + (r.expert ? ' · ' + r.expert : ''))), h('td', null, fmt(r.at)))) : [h('tr', null, h('td', { colspan: 8, class: 'empty' }, 'No expert requests yet'))]))));
  }
  function areas() {
    return h('div', { class: 'card' }, h('div', { class: 'tbl' }, h('table', null, h('thead', null, h('tr', null, ['Area (state / place)', 'Farmers', 'Traditional avg', 'Modern avg', 'Videos passed', 'Need help', 'Main gap'].map(x => h('th', null, x)))),
      h('tbody', null, d.areas.length ? d.areas.map(a => h('tr', null, h('td', null, a.area), h('td', null, a.farmers), h('td', null, a.tradAvg + '%'), h('td', null, a.modAvg + '%'), h('td', null, a.passed), h('td', null, a.stuck), h('td', null, a.gap))) : [h('tr', null, h('td', { colspan: 7, class: 'empty' }, 'No data yet'))]))));
  }
  draw();
  return h('div', null, h('div', { class: 'row mb' }, h('h1', { class: 'sp', style: { margin: 0 } }, '🛠 Admin Panel'), h('button', { class: 'btn ghost', onclick: () => location.reload() }, '↻ Refresh')), stats, tabs, body);
}
