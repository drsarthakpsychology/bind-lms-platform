/*
 * One job: with no internet, opening VIBHA in a browser shows the last known
 * day (/offline.html) instead of the browser's error page. Pages, lectures and
 * questions are never kept here, so nothing old can ever be served online.
 * What the offline page shows is written by the Today page into this browser
 * only (src/components/offline/keep-today.tsx) and wiped at sign out.
 */
const CACHE = "vibha-offline-1";
const PAGE = "/offline.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(PAGE, { cache: "reload" }))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (e) => {
  // Only a whole page being opened. Everything else goes to the network as if this file were not here.
  if (e.request.mode !== "navigate" || e.request.method !== "GET") return;
  e.respondWith(
    (async () => {
      try {
        return (await e.preloadResponse) || (await fetch(e.request));
      } catch {
        return (await caches.match(PAGE)) || Response.error();
      }
    })(),
  );
});
