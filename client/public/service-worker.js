// The site no longer works offline. This replaces the old service worker in the
// browsers of returning visitors: it clears the old cache and removes itself.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: "window" });
      pages.forEach((page) => page.navigate(page.url));
    })()
  );
});
