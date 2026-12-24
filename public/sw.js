const CACHE_NAME = 'qsf-shell-v24';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
  '/qsk/qsk-themes.css',
  '/qsk/QSK_Master_Data_Explorer.html',
  '/qsk/grammar-dict.js',
  '/qsk/qsk-spellcheck-data.js',
  '/qsk/qsk-spellcheck.js',
  '/qsk/xlsx.full.min.js',
  '/qsk/exceljs.min.js',
  '/diesel/Diesel_Tank_Report_v5.html',
  '/material/index.html',
  '/material/manifest.webmanifest',
  '/material/icon.svg',
  '/material/icon-192.png',
  '/material/icon-512.png',
  '/material/apple-touch-icon.png',
  '/material/items/bolt.js',
  '/material/items/hose.js',
  '/material/items/nut.js',
  '/material/items/screw.js',
  '/material/items/sandpaper.js',
  '/material/items/hosejoint.js',
  '/material/items/pipe.js',
  '/material/items/bearing.js',
  '/material/items/elbow.js',
  '/material/items/tee.js',
  '/material/items/reducer.js',
  '/material/items/nipple.js',
  '/material/items/union.js',
  '/material/items/ubolt.js',
  '/material/items/cable.js',
  '/material/items/washer.js',
  '/material/items/stauffclamp.js',
  '/material/items/shaftkey.js',
  '/material/items/drillbit.js',
  '/material/items/tboltclamp.js'
];

// Install event: pre-cache static app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS);
    }).then(() => self.skipWaiting())
  );
});

// Activate event: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event: network-first for pages and scripts (saved copy only when offline)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Always network-only for Supabase requests, non-GET requests, or Vite dev/module paths
  if (
    url.hostname.includes('supabase.co') ||
    event.request.method !== 'GET' ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  const isPageOrScript = event.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.js') || event.request.destination === 'script';

  if (isPageOrScript) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            if (event.request.mode === 'navigate') {
              return caches.match('/index.html').then((r) => r || caches.match('/')).then((r) => r || Response.error());
            }
            return Response.error();
          });
        })
    );
  } else if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          fetch(event.request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
            }
          }).catch(() => {});
          return cachedResponse;
        }

        return fetch(event.request).then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          return networkResponse;
        }).catch(() => Response.error());
      })
    );
  }
});
