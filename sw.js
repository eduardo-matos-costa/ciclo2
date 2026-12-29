/* Service Worker leve (network-first com fallback em cache) para uso offline e instalação PWA */
var CACHE = 'promover-enem-20261229temas1';
var CORE = [
  './',
  './index.html',
  './professor.html',
  './manifest.json',
  './img/icon.svg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/apple-touch-icon.png',
  './css/style.css?v=20261229temas1',
  './css/mobile.css?v=20261229temas1',
  './js/mapa.js?v=20261229temas1',
  './js/motor.js?v=20261229temas1',
  './js/vendor/chart.umd.min.js?v=20261229temas1',
  './js/temas.js?v=20261229temas1',
  './js/ui.js?v=20261229temas1',
  './js/temas-redacao.js?v=20261229temas1',
  './js/lembretes.js?v=20261229temas1',
  './js/tutorial.js?v=20261229temas1',
  './js/onboarding.js?v=20261229temas1',
  './js/painel.js?v=20261229temas1',
  './js/missao.js?v=20261229temas1',
  './js/simulados.js?v=20261229temas1',
  './js/dominio.js?v=20261229temas1',
  './js/mobile.js?v=20261229temas1',
  './js/app.js?v=20261229temas1',
  './js/professor.js?v=20261229temas1'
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

self.addEventListener('notificationclick', function (ev) {
  ev.notification.close();
  var target = (ev.notification.data && ev.notification.data.url) || './index.html#/';
  var targetUrl = new URL(target, self.location.href).href;
  ev.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
      for (var i = 0; i < lista.length; i++) {
        var client = lista[i];
        try {
          if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
            return client.focus().then(function () {
              if (client.url !== targetUrl && 'navigate' in client) {
                return client.navigate(targetUrl).catch(function () {});
              }
            });
          }
        } catch (e) {}
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
