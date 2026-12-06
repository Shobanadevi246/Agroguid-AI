const express = require('express'), path = require('path'), helmet = require('helmet'), compression = require('compression'), bcrypt = require('bcryptjs');
const cfg = require('./config'), db = require('./db'), content = require('./data/content');
const app = express();
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'", 'https://www.youtube.com', 'https://s.ytimg.com'], styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'blob:', 'https://i.ytimg.com'], mediaSrc: ["'self'", 'blob:', 'data:'],
    frameSrc: ['https://www.youtube.com', 'https://www.youtube-nocookie.com', 'https://meet.jit.si'],
    connectSrc: ["'self'"], scriptSrcAttr: ["'none'"]
  } },
  permissionsPolicy: undefined, crossOriginEmbedderPolicy: false
}));
app.use((req, res, next) => { res.setHeader('Permissions-Policy', 'microphone=(self), camera=(self "https://meet.jit.si"), geolocation=(self)'); next(); });
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.get('/healthz', (req, res) => res.send('ok'));
app.use('/api', require('./routes/api'));
app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));
app.use('/vendor/html5-qrcode', express.static(path.join(__dirname, '..', 'node_modules', 'html5-qrcode')));
app.use('/videos', express.static(path.join(__dirname, '..', 'public', 'videos'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '1h' }));
app.use((req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));

// seed expert accounts (change passwords in production!)
(async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'Admin@gmail.com').toLowerCase();
  if (!db.one('users', u => u.email === adminEmail))
    db.insert('users', { role: 'admin', name: 'Administrator', mobile: '', email: adminEmail, place: 'AgroGuide HQ', state: '', country: 'India', language: 'en', passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10), qrToken: require('crypto').randomBytes(24).toString('hex') });
  for (const e of content.experts) if (!db.one('users', u => u.email === e.email))
    db.insert('users', { role: 'expert', name: e.name, mobile: '', email: e.email, place: 'AgroGuide Expert Desk', state: '', country: 'India', language: e.languages[0], speciality: e.speciality, passwordHash: await bcrypt.hash(process.env.EXPERT_PASSWORD || 'Expert@123', 10), qrToken: require('crypto').randomBytes(24).toString('hex') });
})();
if (require.main === module) app.listen(cfg.port, () => console.log(`AgroGuide AI running on http://localhost:${cfg.port}  (LLM: ${cfg.anthropicKey ? 'on' : 'off - set ANTHROPIC_API_KEY'})`));
module.exports = app;
