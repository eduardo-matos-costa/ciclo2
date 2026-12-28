/* Service Worker leve (network-first com fallback em cache) para uso offline e instalação PWA */
var CACHE = 'promover-enem-20261228full';
var CORE = [
  './',
  './index.html',
  './professor.html',
  './manifest.json',
  './img/icon.svg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/apple-touch-icon.png',
  './css/style.css?v=20261228full',
  './css/mobile.css?v=20261228full',
  './js/mapa.js?v=20261228full',
  './js/motor.js?v=20261228full',
  './js/vendor/chart.umd.min.js?v=20261228full',
  './js/ui.js?v=20261228full',
  './js/onboarding.js?v=20261228full',
  './js/painel.js?v=20261228full',
  './js/missao.js?v=20261228full',
  './js/simulados.js?v=20261228full',
  './js/mobile.js?v=20261228full',
  './js/app.js?v=20261228full',
  './js/professor.js?v=20261228full'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(CORE); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (ev) {
  if (ev.request.method !== 'GET') return;
  var url = new URL(ev.request.url);
  if (url.origin !== self.location.origin) return;
  ev.respondWith(
    fetch(ev.request).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(ev.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(ev.request);
    })
  );
});
