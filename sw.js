/* Bump CACHE when any precached file changes. */
const CACHE = "mahjong-v4";

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/game.css",
  "./js/main.js",
  "./js/game.js",
  "./js/rules.js",
  "./js/deal.js",
  "./js/rng.js",
  "./js/storage.js",
  "./js/render.js",
  "./js/metrics.js",
  "./js/faces.js",
  "./js/holiday-faces.js",
  "./js/config.js",
  "./js/tilesets/classic.js",
  "./js/tilesets/holiday.js",
  "./js/tilesets/index.js",
  "./js/layouts/pyramid.js",
  "./js/layouts/index.js",
  "./assets/fonts/NotoSerifSC-subset.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(
    ASSETS.map((url) => new Request(url, { cache: "reload" })),
  )));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
    )),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        return await fetch(request, { cache: "no-cache" });
      } catch (error) {
        return (await cache.match("./index.html")) || (await cache.match("./"));
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    try {
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    } catch (error) {
      if (request.mode === "navigate") {
        return (await cache.match("./index.html")) || (await cache.match("./"));
      }
      throw error;
    }
  })());
});
