// Kill switch for the service worker registered by the old Create React App
// site. Browsers that still have it installed will fetch this file, which
// clears its caches, unregisters itself, and reloads open tabs onto the new
// site. The new site never registers a service worker.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((client) => client.navigate(client.url));
    })()
  );
});
