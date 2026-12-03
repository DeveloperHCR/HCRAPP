const CACHE = 'hcrapp-v3';
const CORE = [
  './',
  './pages/home.html',
  './pages/dashboard.html',
  './pages/search.html',
  './pages/tools.html',
  './pages/settings.html',
  './pages/projects.html',
  './pages/downloads.html',
  './pages/about.html',
  './pages/status.html',
  './pages/videos.html',
  './pages/devx-billing.html',
  './manifest.json',
  './assets/css/platform.css',
  './assets/images/hacker-artwork.svg',
  './js/platform.js',
  './js/about-admin.js',
  './js/billing.js',
  './js/main.js?v=20261121-mobile',
  './js/navigation.js',
  './js/language.js',
  './js/tools.js',
  './js/settings.js',
  './js/regex-worker.js',
  './assets/images/developerhcr-logo.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('hcrapp-') && key !== CACHE).map(key => caches.delete(key))
  )));
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      const fallback = await caches.match('./pages/home.html');
      return fallback || Response.error();
    }));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
