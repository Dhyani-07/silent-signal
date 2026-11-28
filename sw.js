// ---------- SERVICE WORKER: makes the app work offline ----------
const CACHE = "calc-v2";
const FILES = [
  "./", "./index.html", "./style.css",
  "./calculator.js", "./settings.js", "./alert.js", "./trigger.js",
  "./manifest.json", "./icon.svg"
];

// 1. Install: download every app file into the cache
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))
    )
  );
  self.skipWaiting();
});

// 2. Activate: delete old caches from earlier versions
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 3. Fetch: show the cached copy instantly, refresh it in the background
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req).then(cached => {
        const fresh = fetch(req)
          .then(res => { if (res.ok) cache.put(req, res.clone()); return res; })
          .catch(() => cached);
        return cached || fresh;
      })
    )
  );
});