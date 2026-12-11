// GPA Offline cashier: opens fast from the home screen; always tries the network first so updates land right away.
const CACHE = 'gpa-shop-v2';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/shop.html'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gpa-shop-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/shop')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && u.pathname === '/shop.html') { const c = r.clone(); caches.open(CACHE).then(x => x.put('/shop.html', c)); } return r; }).catch(() => caches.match('/shop.html')));
});
