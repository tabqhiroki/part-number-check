const CACHE_NAME = 'serial-check-v8';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './tesseract.min.js',
  './worker.min.js',
  './tesseract-core.wasm.js',
  './tesseract-core.wasm',
  './eng.traineddata',
  './parts.csv'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // parts.csv はネットから最新を取得し、オフライン時のみキャッシュを使用
  if (url.pathname.endsWith('parts.csv')) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./parts.csv', clone));
          return res;
        })
        .catch(() => caches.match('./parts.csv'))
    );
    return;
  }

  // その他のアプリ本体ファイルはキャッシュ優先で高速起動
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});
