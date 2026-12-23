const CACHE_NAME = 'serial-check-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './tesseract.min.js',
  './worker.min.js',
  './tesseract-core.wasm.js',
  './tesseract-core.wasm',
  './eng.traineddata'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(clients.claim());
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});