// Kill switch — service worker dinonaktifkan.
// File ini menggantikan SW cache-first lama: saat browser memeriksa update,
// SW lama langsung unregister, menghapus semua cache, dan memuat ulang halaman.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.respondWith((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: "window" });
    clients.forEach((c) => c.navigate(c.url));
  })());
});
