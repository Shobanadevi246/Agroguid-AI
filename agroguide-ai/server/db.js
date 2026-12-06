// Tiny JSON-file database (no native modules). Swap for MongoDB/Postgres in production
// by re-implementing these few methods; the rest of the app only uses this interface.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'storage');
fs.mkdirSync(DIR, { recursive: true });
const FILE = path.join(DIR, 'db.json');
const COLLECTIONS = ['users', 'plans', 'attempts', 'diary', 'posts', 'applications', 'expertRequests', 'events'];
let data = {};
try { data = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { data = {}; }
COLLECTIONS.forEach(c => data[c] = data[c] || []);
let timer = null;
function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, FILE);
  }, 150);
}
process.on('exit', () => { try { fs.writeFileSync(FILE, JSON.stringify(data)); } catch {} });
['SIGINT', 'SIGTERM'].forEach(s => process.on(s, () => process.exit(0)));
const id = () => crypto.randomBytes(8).toString('hex');
module.exports = {
  id,
  all: c => data[c],
  find: (c, fn) => data[c].filter(fn),
  one: (c, fn) => data[c].find(fn),
  insert(c, doc) { doc.id = doc.id || id(); doc.createdAt = doc.createdAt || new Date().toISOString(); data[c].push(doc); save(); return doc; },
  update(c, fn, patch) { const d = data[c].find(fn); if (d) { Object.assign(d, patch, { updatedAt: new Date().toISOString() }); save(); } return d; },
  remove(c, fn) { data[c] = data[c].filter(d => !fn(d)); save(); },
  touch: save
};
