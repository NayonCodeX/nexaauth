/* NexaAuth service worker — caches the app shell so the PWA works
 * offline and can be installed ("Add to Home Screen").
 * Icon PNGs are cached at runtime on first fetch (not precached here). */
const CACHE = 'nexaauth-v1';
const SHELL = ['index.html', 'app.js', 'style.css', 'manifest.json', 'icon.svg', 'html5-qrcode.min.js'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(hit => {
      if (hit) return hit;
      return fetch(event.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});
