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

// <audio> asks for byte ranges and needs a 206 reply, but the cache holds only whole files: save the whole clip, answer with the part.
async function clipRange(req) {
  const saved = await (await caches.open(CACHE)).match(req.url, { ignoreSearch: true });
  const res = saved || (await fetchAndStore(new Request(req.url)));
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')) || [];
  if (!res.ok || !from) return res;
  const all = await res.arrayBuffer();
  const part = all.slice(+from, to ? +to + 1 : undefined);
  if (!part.byteLength) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${all.byteLength}` } });
  return new Response(part, {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${from}-${+from + part.byteLength - 1}/${all.byteLength}`,
      'Content-Length': part.byteLength,
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Skip: other sites and apps, live APIs, and range requests for anything but mp3 (video streaming needs real 206 replies).
  if (req.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
  if (req.headers.has('range')) {
    if (url.pathname.endsWith('.mp3')) e.respondWith(clipRange(req));
    return;
  }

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
