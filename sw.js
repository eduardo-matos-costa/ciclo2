/* Service Worker leve: cache-first para assets versionados (?v=) e imagens; network-first para HTML/raiz */
var CACHE = 'promover-enem-20261231cloud15';
var CORE = [
  './',
  './index.html',
  './professor.html',
  './manifest.json',
  './img/icon.svg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/apple-touch-icon.png',
  './css/style.css?v=20261231cloud15',
  './css/mobile.css?v=20261231cloud15',
  './js/mapa.js?v=20261231cloud15',
  './js/motor.js?v=20261231cloud15',
  './js/vendor/chart.umd.min.js?v=20261231cloud15',
  './js/temas.js?v=20261231cloud15',
  './js/config-cloud.js?v=20261231cloud15',
  './js/supabase-lite.js?v=20261231cloud15',
  './js/cloud.js?v=20261231cloud15',
  './js/ui.js?v=20261231cloud15',
  './js/motivacao.js?v=20261231cloud15',
  './js/temas-redacao.js?v=20261231cloud15',
  './js/lembretes.js?v=20261231cloud15',
  './js/tutorial.js?v=20261231cloud15',
  './js/onboarding.js?v=20261231cloud15',
  './js/painel.js?v=20261231cloud15',
  './js/missao.js?v=20261231cloud15',
  './js/simulados.js?v=20261231cloud15',
  './js/dominio.js?v=20261231cloud15',
  './js/mobile.js?v=20261231cloud15',
  './js/app.js?v=20261231cloud15',
  './js/professor.js?v=20261231cloud15'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(CORE.map(function (item) {
        return fetch(new Request(item, { cache: 'reload' })).then(function (res) {
          if (!res || res.status !== 200) return;
          if (res.redirected) {
            return res.blob().then(function (body) {
              return cache.put(item, new Response(body, {
                status: res.status,
                statusText: res.statusText,
                headers: res.headers
              }));
            });
          }
          return cache.put(item, res);
        }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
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
  if (url.pathname.indexOf('/api/') === 0) return;

  var isImmutable = url.search.indexOf('v=') >= 0 || url.pathname.indexOf('/img/') >= 0;
  if (isImmutable) {
    ev.respondWith(
      caches.match(ev.request).then(function (hit) {
        if (hit) return hit;
        return fetch(ev.request).then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(CACHE).then(function (cache) { cache.put(ev.request, copy); });
          }
          return res;
        });
      })
    );
    return;
  }

  ev.respondWith(
    fetch(ev.request, ev.request.mode === 'navigate' ? { cache: 'no-cache' } : undefined).then(function (res) {
      if (res && res.status === 200 && !res.redirected) {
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
