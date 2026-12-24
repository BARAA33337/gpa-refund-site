// GPA brand portal as an installed app: keeps the shell for offline starts and opens the right screen from a notification.
// The API is never cached — numbers always come fresh from the GPA server.
const CACHE = 'gpa-account-v260';
const SHELL = ['/account.html', '/site.css', '/gpa-logo.png', '/gpa-coin.png', '/app-icon-512.png', '/app-icon-192.png', '/app-icon-180.png', '/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !SHELL.includes(u.pathname)) return;
  // network first, cached copy when offline
  // always ask the server first (no browser cache), so an update reaches the installed app at once
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
// a notification from the GPA server (Web Push) — shows even when the app is closed
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'GPA', body: e.data ? e.data.text() : '' }; }
  const icon = typeof d.count === 'number' && self.navigator && 'setAppBadge' in self.navigator ? (d.count > 0 ? self.navigator.setAppBadge(d.count) : self.navigator.clearAppBadge()).catch(() => {}) : Promise.resolve(); // the number on the app icon
  e.waitUntil(Promise.all([icon, self.registration.showNotification(d.title || 'GPA', { body: d.body || '', icon: '/icon-512.png', badge: '/icon-512.png', tag: d.tag || 'gpa', renotify: true, data: { link: d.link || '#notes' } })]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || '#notes';
  if (/^https:\/\//.test(String(link))) return e.waitUntil(self.clients.openWindow(link)); // e.g. follow us on Instagram
  const url = '/account.html' + (String(link).startsWith('#') ? link : '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.includes('/account.html')); if (c) { c.navigate(url); return c.focus(); } return self.clients.openWindow(url); }));
});
