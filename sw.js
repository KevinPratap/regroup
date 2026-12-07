const CACHE = 'regroup-v15';
const FILES = ['./', 'index.html', 'qrcode.js', 'manifest.json', 'icon.svg'];
// cache: 'reload' skips the browser's HTTP cache, so an update never saves stale files.
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('regroup-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Cache first: at the venue a half-dead network must never stall the page.
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).catch(err => {
    if (e.request.mode === 'navigate') return caches.match('./');
    throw err;
  })));
});
