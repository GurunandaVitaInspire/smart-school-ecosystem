// Offline service worker, copied into apps that have none by scripts/build.mjs.
// Pages open from cache instantly (no waiting on a slow network); the network updates the cache in the background.
const CACHE = 'offline-__VERSION__';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.add('/')));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('offline-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page posts 'warm' after it has loaded, so the full download never competes with first paint.
self.addEventListener('message', (e) => { if (e.data === 'warm') e.waitUntil(warm()); });

async function warm() {
  const c = await caches.open(CACHE);
  const urls = await (await fetch('/precache.json', { cache: 'no-store' })).json();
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
  // Skip: other sites, live APIs, and media range requests (audio/video streaming needs real 206 replies).
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || req.headers.has('range')) return;

  if (req.mode === 'navigate') {
    // Stale-while-revalidate: cached page now, fresh copy saved for next time.
    e.respondWith((async () => {
      const hit = await caches.match(req, { ignoreSearch: true });
      const net = fetchAndStore(req).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || (await caches.match('/')) || Response.error(); // SPA routes fall back to the app shell
    })());
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetchAndStore(req)));
});
