/* 三七弦 · 大模型展廊 — 原生双端离线缓存 Service Worker (v2.6.4) */
const CACHE_NAME = 'sqx-client-v2-6-4';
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
  './native/core/updater.js',
  './native/core/cloud-sync.js',
  './native/core/apple-viz.js',
  './native/core/community-engine.js',
  './native/core/srs-engine.js',
  './native/shared/labs-studio.css',
  './native/shared/labs-studio.js',
  './native/shared/community-feed.css',
  './native/shared/community-feed.js',
  './native/shared/atlas-timeline.css',
  './native/shared/atlas-timeline.js',
  './native/review-fit.css',
  './native/desktop/review-focus.css',
  './native/desktop/review-practice.css',
  './native/mobile/review-today.css',
  './native/mobile/review-recall.css',
  './native/desktop/desktop-app.css',
  './native/desktop/desktop-library.css',
  './native/desktop/command-palette.js',
  './native/desktop/desktop-overview.js',
  './native/desktop/desktop-library.js',
  './native/desktop/arena-live-flow.js',
  './native/desktop/desktop-app.js',
  './native/mobile/mobile-shell.css',
  './native/mobile/mobile-modules.css',
  './native/mobile/mobile-today.css',
  './native/mobile/mobile-today-hub.css',
  './native/mobile/bubei-study.css',
  './native/mobile/mobile-pocket.css',
  './native/mobile/mobile-radar.css',
  './native/mobile/swipe-deck.js',
  './native/mobile/gesture-atlas.js',
  './native/mobile/tactile-lab.js',
  './native/mobile/bubei-study.js',
  './native/mobile/mobile-today-hub.js',
  './native/mobile/mobile-shell.js',
  './sqx-math.css',
  './sqx-avatar-ring.css',
  './data.js',
  './kb.js',
  './sqx-benchmarks-data.js',
  './sqx-arena-data.js',
  './sqx-interviews-data.js',
  './learning-data.js',
  './sqx-deep-data.js',
  './kb-component-inspector-data.js',
  './sqx-dilemmas-pack.js',
  './stories.js',
  './sqx-roadmap-data.js',
  './sqx-blog-data.js',
  './sqx-radar-community-pack.js',
  './sqx-bubei-corpus-pack.js',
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

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (
    url.pathname.startsWith('/downloads/') ||
    url.pathname.endsWith('latest.json') ||
    url.pathname.endsWith('tauri-updater.json')
  ) {
    return;
  }
  if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return;
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  const isAppShell =
    url.pathname.includes('/native/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css');

  if (isAppShell) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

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
