/* Fonti e approfondimenti — service worker.
   Cache versionata, strategia cache-first per pagine, CSS e icone.
   Offline: le pagine già visitate restano leggibili; per le altre,
   si torna alla home. Quando si aggiunge una voce, aumentare
   CACHE_NAME (es. "fonti-v2") così l'aggiornamento raggiunge tutti. */

const CACHE_NAME = "fonti-v21";

const DA_CACHE = [
  "/",
  "/index.html",
  "/archivio.html",
  "/metodo.html",
  "/voci/2027-01-02-una-storia-falsa-su-cinque.html",
  "/voci/2026-12-31-il-calendario-non-ha-colpe.html",
  "/voci/2026-12-30-tre-atti-industria-italiana.html",
  "/voci/2026-12-29-starship.html",
  "/voci/2026-12-28-lumiere.html",
  "/voci/2026-12-27-darwin.html",
  "/voci/2026-12-26-napoleone.html",
  "/voci/2026-12-25-carlo-magno.html",
  "/voci/2026-12-24-earthrise.html",
  "/voci/2026-12-23-herrick.html",
  "/voci/2026-12-22-celacanto.html",
  "/voci/2026-12-21-apollo-8.html",
  "/voci/2026-12-20-la-vita-e-meravigliosa.html",
  "/voci/2026-12-19-dickens.html",
  "/voci/2026-12-18-stradivari.html",
  "/voci/2026-12-17-wright.html",
  "/voci/2026-12-16-mallet.html",
  "/voci/2026-12-15-venera-7.html",
  "/voci/2026-12-14-amundsen.html",
  "/voci/2026-12-13-celestino-v.html",
  "/voci/2026-12-12-marconi.html",
  "/voci/2026-12-11-edoardo-viii.html",
  "/styles.css",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(DA_CACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomi) => Promise.all(nomi.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // Navigazioni: cache-first, poi rete (e salvataggio in cache);
  // se offline e pagina mai visitata, torna alla home.
  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(req).then(
        (risposta) =>
          risposta ||
          fetch(req)
            .then((rete) => {
              const copia = rete.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copia));
              return rete;
            })
            .catch(() => caches.match("/"))
      )
    );
    return;
  }

  // Stesse risorse del sito (CSS, icone, manifest): cache-first.
  if (new URL(req.url).origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(
        (risposta) =>
          risposta ||
          fetch(req).then((rete) => {
            const copia = rete.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copia));
            return rete;
          })
      )
    );
  }
});
