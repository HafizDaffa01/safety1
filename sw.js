const CACHE = "safety1-vanila-v3";
const SHELL = ["./", "./index.html", "./style.css", "./js/logika.js", "./js/dom.js", "./data/meds.json", "./data/wound.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // Cache-first untuk app shell: setelah kunjungan pertama, P3K tetap jalan offline.
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) =>
      cached || fetch(e.request).then((r) => {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return r;
      }).catch(() => caches.match("./index.html"))
    )
  );
});
