// Service worker dell'app Orari S13: salva l'app sul telefono per usarla offline.
// La versione cambia da sola quando cambia un file, così il telefono scarica l'aggiornamento.
const CACHE = 's13-1a67261546';
const FILES = [
  "./",
  "index.html",
  "privacy.html",
  "manifest.webmanifest",
  "fonts/figtree-latin.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('s13-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Pagina: prima dalla copia salvata (istantanea e offline), l'aggiornamento arriva col nuovo service worker.
    e.respondWith(caches.match(req, { ignoreSearch: true })
      .then(r => r || caches.match('index.html'))
      .then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
