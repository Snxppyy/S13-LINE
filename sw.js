// Service worker di S13 LINE (modello: build.py lo copia in sw.js): salva l'app sul telefono per usarla offline.
// La versione cambia da sola quando cambia un file, così il telefono scarica l'aggiornamento.
const CACHE = 's13-f8f4259333';
const FILES = [
  "./",
  "index.html",
  "privacy.html",
  "manifest.webmanifest",
  "css/app.css",
  "css/base.css",
  "css/privacy.css",
  "js/app.js",
  "js/calcolo.js",
  "js/foglio.js",
  "js/linee/s13-avvisi.js",
  "js/linee/s13-fermate.js",
  "js/linee/s13-orari.js",
  "js/mappa.js",
  "js/mappa/lecce-strade.js",
  "js/piedi.js",
  "js/privacy.js",
  "js/pwa.js",
  "js/tema.js",
  "js/testi.js",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/logo.png"
];
self.addEventListener('install', e => {
  // cache:'reload' = sempre dal sito, mai dalla memoria del browser: così la copia offline è davvero quella nuova.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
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
