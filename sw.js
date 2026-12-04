// Planche Warriors: alles staat in de cache, zodat de app zonder internet werkt.
// Bij een nieuwe versie: het versienummer ophogen.
const CACHE = 'planche-warriors-v12';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './vendor/three.module.js',
  './fonts/onest-400.woff2', './fonts/onest-500.woff2', './fonts/onest-600.woff2', './fonts/onest-700.woff2', './fonts/onest-800.woff2',
  './fonts/shippori-600.woff2', './fonts/shippori-800.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// de pagina zelf: eerst online kijken naar een nieuwe versie, zonder internet de bewaarde versie
// de rest: eerst uit de cache, anders van het netwerk (en dan bewaren)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
