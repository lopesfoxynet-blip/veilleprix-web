const C = 'veilleprix-v2';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(['./','./index.html','./offres.json','./icon-192.png','./icon-512.png'])).catch(()=>{}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isData = req.url.indexOf('offres.json') !== -1;
  const isNav = req.mode === 'navigate';
  if (isData || isNav) {
    e.respondWith(
      fetch(req).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(req, c)); return r; })
                .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});
