// Offline service worker, added by scripts/build.mjs to apps that have none (maths, chemistry, maps).
// Pages open from cache instantly (no waiting on a slow network); the network updates the cache in the background.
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

// The page posts 'warm' after it has loaded, so the full download never competes with first paint.
self.addEventListener('message', (e) => { if (e.data === 'warm') e.waitUntil(warm()); });

async function warm() {
  if (self.registration.waiting || self.registration.installing) return; // a newer version fills its own cache
  const c = await caches.open(CACHE);
  const urls = await (await fetch(BASE + 'precache.json', { cache: 'no-store' })).json();
  const todo = [];
  for (const u of urls) if (!(await c.match(u))) todo.push(u);
  // 4 at a time so a weak connection is not flooded; one failed file does not stop the rest.
  for (let i = 0; i < todo.length; i += 4) {
    await Promise.allSettled(todo.slice(i, i + 4).map((u) => c.add(new Request(u, { cache: 'reload' }))));
  }
}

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
  // ignoreSearch: pages ask for css/style.css?v=10, precache.json saved css/style.css
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetchAndStore(req)));
});
