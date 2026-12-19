const CACHE_NAME = 'digital-muslim-shell-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './styles/tokens.css',
  './styles/base.css',
  './styles/components.css',
  './js/icons.js',
  './js/utils.js',
  './js/store.js',
  './js/api.js',
  './js/app.js',
  './js/data/juz-map.js',
  './js/data/holidays.js',
  './js/data/asmaul-husna.js',
  './js/data/dzikir.js',
  './js/data/ayatul-khirzi.js',
  './js/pages/home.js',
  './js/pages/tasbih.js',
  './js/pages/dzikir.js',
  './js/pages/quran.js',
  './js/pages/qibla.js',
  './js/pages/prayer.js',
  './js/pages/asmaul-husna.js',
  './js/pages/calendar.js',
  './js/pages/ayatul-khirzi.js',
  './js/pages/progress.js',
  './js/pages/more.js',
  './js/pages/settings.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('digital-muslim-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      });
    })
  );
});