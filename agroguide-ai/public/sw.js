// Service worker: caches the app shell so AgroGuide opens offline; downloaded lessons live in IndexedDB.
const CACHE = 'agroguide-shell-v1';
const SHELL = ['/', '/css/app.css', '/js/main.js', '/js/api.js', '/js/i18n.js', '/js/ui.js', '/js/voice.js', '/js/player.js', '/js/offline.js', '/js/chatbot.js',
  '/js/pages/auth.js', '/js/pages/home.js', '/js/pages/section.js', '/js/pages/assess.js', '/js/pages/farm.js', '/js/pages/schemes.js', '/js/pages/community.js', '/js/pages/misc.js', '/js/pages/admin.js', '/icons/icon.svg', '/manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('/'))));
});
