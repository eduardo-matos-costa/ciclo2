/* Service Worker leve (network-first com fallback em cache) para uso offline e instalação PWA */
var CACHE = 'promover-enem-20261228fix';
var CORE = [
  './',
  './index.html',
  './professor.html',
  './manifest.json',
  './img/icon.svg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/apple-touch-icon.png',
  './css/style.css?v=20261228fix',
  './css/mobile.css?v=20261228fix',
  './js/mapa.js?v=20261228fix',
  './js/motor.js?v=20261228fix',
  './js/vendor/chart.umd.min.js?v=20261228fix',
  './js/ui.js?v=20261228fix',
  './js/onboarding.js?v=20261228fix',
  './js/painel.js?v=20261228fix',
  './js/missao.js?v=20261228fix',
  './js/simulados.js?v=20261228fix',
  './js/mobile.js?v=20261228fix',
  './js/app.js?v=20261228fix',
  './js/professor.js?v=20261228fix'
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
