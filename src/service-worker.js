// LIFE VI service worker: keeps a copy of the app's own files so it opens offline. It never reads or sends user data.
// The build (vite.config.ts) writes the cache name and file list in, and fails if these two placeholders are missing.
const CACHE = 'life-vi-dev'; // becomes life-vi-<version>-<hash of the files>, so any change gets a fresh cache
const FILES = []; // becomes every file in the build

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Serve from the cache straight away and refresh it in the background, so updates land on the next launch
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    // ignoreVary: the build's tags are crossorigin, so a host that sends "Vary: Origin" would otherwise never match offline
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    const fresh = fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    });
    if (hit) {
      e.waitUntil(fresh.catch(() => {}));
      return hit;
    }
    return fresh.catch(() => (req.mode === 'navigate' ? cache.match('./index.html') : Response.error()));
  }));
});
