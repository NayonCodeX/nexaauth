/* NexaAuth service worker — offline installability for the web app.
   Caches ONLY the static app shell (HTML/CSS/JS/manifest/icon).
   Your TOTP secrets live in localStorage on the device and are NEVER
   put in this cache, never sent anywhere, and never touched here. */
var CACHE = 'nexaauth-v1';
var FILES = ['index.html', 'app.js', 'style.css', 'manifest.json', 'icon.svg'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(FILES); }).catch(function () {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  // Only handle same-origin shell files; the QR-scanner CDN and any
  // other cross-origin request always go to the network untouched.
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      return cached || fetch(event.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); }).catch(function () {});
        return res;
      }).catch(function () { return caches.match('index.html'); });
    })
  );
});
