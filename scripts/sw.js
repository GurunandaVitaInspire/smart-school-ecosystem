// Offline service worker, added by scripts/build.mjs to apps that have none (maths, chemistry, maps).
// It saves each file the first time the student opens it (no background download), so repeat visits are fast
// and the parts already opened work without internet.
const BASE = new URL(self.registration.scope).pathname; // this app's folder, e.g. '/maths/'
const PREFIX = `offline-${BASE}`;
const CACHE = PREFIX + '__VERSION__';

// Take over at once: an older worker (which showed saved pages first) must not keep control. Pages load
// network first below, so a freshly loaded page never asks for files the new deploy removed.
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.add(BASE)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      // only this app's old copies: the other apps on this site keep theirs
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function fetchAndStore(req) {
  const res = await fetch(req);
  if (res.ok && res.type === 'basic') (await caches.open(CACHE)).put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Skip: other sites and apps, live APIs, and media range requests (audio/video streaming needs real 206 replies).
  if (req.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(BASE) || req.headers.has('range')) return;

  if (req.mode === 'navigate') {
    // Network first: a saved page from an older deploy would ask for files that no longer exist (blank screen).
    // The saved copy is used only offline or when the network takes over 3 s.
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const net = fetchAndStore(req);
      e.waitUntil(net.catch(() => {}));
      try {
        return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]);
      } catch {
        return (await c.match(req, { ignoreSearch: true })) || (await c.match(BASE)) || net; // app routes (maps) fall back to the app shell
      }
    })());
    return;
  }
  // ignoreSearch: a file saved as css/style.css?v=10 still answers a request without the ?v=10
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetchAndStore(req)));
});
