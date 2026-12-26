// Staff360 service worker: navigation handling is required for reliable PWA installability.
// Keep the network first so users receive the latest app; use cached pages only when offline.
const CACHE_NAME = "staff360-pwa-v3";
const APP_SHELL = [
  "/staff360/",
  "/staff360/app/",
  "/staff360/app/index.html",
  "/staff360/app/s360v2.css",
  "/staff360/app/staff360.css",
  "/staff360/offline.html",
  "/android-chrome-192x192.png",
  "/android-chrome-512x512.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(APP_SHELL.map(async path => {
      const response = await fetch(path, { cache: "reload" });
      if (response.ok) await cache.put(path, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("staff360-") && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Handle navigations throughout the Staff360 scope (including the install-banner page).
  if (request.mode === "navigate" && url.pathname.startsWith("/staff360/")) {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (url.pathname.startsWith("/staff360/app/")) {
          return (await caches.match("/staff360/app/index.html")) || (await caches.match("/staff360/offline.html"));
        }
        return (await caches.match("/staff360/")) || (await caches.match("/staff360/offline.html"));
      })
    );
    return;
  }

  // Cache-first for same-origin app assets, refreshed in the background on successful network.
  if (url.pathname.startsWith("/staff360/app/") && (url.pathname.endsWith(".js") || url.pathname.endsWith(".css"))) {
    event.respondWith(
      caches.match(request).then(async cached => {
        const network = fetch(request).then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        }).catch(() => null);
        return cached || await network || Response.error();
      })
    );
  }
});