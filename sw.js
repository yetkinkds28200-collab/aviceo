const C = 'aviceo-v07';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C).then(c => c.addAll([
      './',
      './index.html',
      './manifest.json',
      './icon-192.png',
      './icon-512.png'
    ])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(
      ks.filter(k => k.startsWith('aviceo-') && k !== C)
        .map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' &&
      new URL(e.request.url).origin === location.origin) {
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.open(C).then(c =>
          c.match(e.request).then(r =>
            r || (e.request.mode === 'navigate'
              ? c.match('./index.html')
              : Response.error())
          )
        )
      )
    );
  }
});
