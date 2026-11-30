/* DriveSmart PH service worker: makes the app installable and keeps the app shell available.
   Pages, scripts and styles are fetched from the network first, so updates show up right away.
   Images are cached for speed. API calls are never cached. */
const VERSION = "drivesmart-v11";
const SHELL = ["/", "/index.html", "/css/style.css", "/js/data.js", "/js/ai.js", "/js/content.js", "/js/core.js", "/js/auth.js", "/js/sim.js", "/js/pages.js", "/js/chat.js", "/js/app.js",
  "/manifest.webmanifest", "/img/splash_logo.png", "/img/car1.png",
  "/fonts/plus-jakarta-sans-latin-400-normal.woff2", "/fonts/plus-jakarta-sans-latin-500-normal.woff2", "/fonts/plus-jakarta-sans-latin-600-normal.woff2",
  "/fonts/plus-jakarta-sans-latin-700-normal.woff2", "/fonts/plus-jakarta-sans-latin-800-normal.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;   // never touch API calls
  const isAsset = /^\/(img|icons|fonts)\//.test(url.pathname);
  if (isAsset) {                                           // cache first
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res;
    })));
    return;
  }
  e.respondWith(fetch(req).then((res) => {                 // network first, cache as a fallback
    const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res;
  }).catch(() => caches.match(req).then((hit) => hit || caches.match("/index.html"))));
});
