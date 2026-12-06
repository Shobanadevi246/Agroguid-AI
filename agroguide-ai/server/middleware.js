const jwt = require('jsonwebtoken');
const cfg = require('./config');
const db = require('./db');
exports.sign = u => jwt.sign({ uid: u.id, role: u.role }, cfg.jwtSecret, { expiresIn: '30d' });
exports.auth = (roles) => (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : req.query.token;
  try {
    const p = jwt.verify(token, cfg.jwtSecret);
    const user = db.one('users', u => u.id === p.uid);
    if (!user) throw new Error('no user');
    if (roles && !roles.includes(user.role)) return res.status(403).json({ error: 'Forbidden' });
    req.user = user; next();
  } catch { res.status(401).json({ error: 'Please login' }); }
};
exports.wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(e => { console.error(e); res.status(500).json({ error: e.message || 'Server error' }); });
exports.publicUser = u => { const { passwordHash, qrToken, ...rest } = u; return rest; };
