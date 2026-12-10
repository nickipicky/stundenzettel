/* Offline-Speicher für den Stundennachweis.
   Die App startet sofort aus dem Speicher (auch ohne Netz im Schwimmbad) und lädt im Hintergrund
   die neueste Fassung nach. Eine neue Fassung ist also ab dem übernächsten Öffnen da.
   Die Eingaben selbst liegen im Browser-Speicher der Seite, nicht hier. */
const CACHE = 'stundennachweis-1';
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(namen => Promise.all(namen.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  let ablegen = Promise.resolve();
  const netz = fetch(req).then(r => {
    if (r.ok) { const kopie = r.clone(); ablegen = caches.open(CACHE).then(c => c.put(req, kopie)); }
    return r;
  }).catch(() => null);
  e.waitUntil(netz.then(() => ablegen).catch(() => {}));
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(alt => alt || netz.then(r => r || Response.error())));
});
