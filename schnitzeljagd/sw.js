// Erst Netz, dann Speicher: Änderungen kommen sofort an, im Funkloch läuft das Spiel weiter.
const NAME = 'schnitzeljagd-3';
const DATEIEN = ['./', 'style.css', 'icon.svg', 'gras.svg', 'manifest.webmanifest', 'js/app.js', 'js/geo.js', 'js/strecke.js', 'js/eltern.js',
  'karte/spielkarte.webp', 'karte/wengern.webp', 'fonts/baloo-2.woff2', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('schnitzeljagd-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), da = await c.match(e.request, { ignoreSearch: true });
    const netz = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!da) return netz;
    netz.catch(() => {});
    // Bei schlechtem Empfang nicht ewig warten
    return Promise.race([netz.catch(() => da), new Promise(ok => setTimeout(() => ok(da), 2500))]);
  })());
});
