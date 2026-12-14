/* 三七弦 · 大模型展廊 — 原生双端离线缓存 Service Worker (v1.2.0) */
const CACHE_NAME = 'sqx-client-v1-2-0';
const CORE_ASSETS = [
  './',
  './manifest.webmanifest',
  './native/mobile.html',
  './native/desktop.html',
  './native/studio.html',
  './native/studio.css',
  './native/core/tokens.css',
  './native/core/haptics-audio.js',
  './native/core/spring-engine.js',
  './native/core/data-adapter.js',
  './native/desktop/desktop-app.css',
  './native/desktop/command-palette.js',
  './native/desktop/desktop-app.js',
  './native/mobile/mobile-shell.css',
  './native/mobile/mobile-modules.css',
  './native/mobile/mobile-today.css',
  './native/mobile/mobile-pocket.css',
  './native/mobile/mobile-radar.css',
  './native/mobile/swipe-deck.js',
  './native/mobile/gesture-atlas.js',
  './native/mobile/tactile-lab.js',
  './native/mobile/mobile-shell.js',
  './sqx-math.css',
  './sqx-avatar-ring.css',
  './data.js',
  './kb.js',
  './sqx-benchmarks-data.js',
  './sqx-arena-data.js',
  './sqx-interviews-data.js',
  './learning-data.js',
  './sqx-math.js',
  './sqx-avatar-ring.js',
  './icons/32x32.png',
  './icons/128x128.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((u) => cache.add(u)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: false }).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
