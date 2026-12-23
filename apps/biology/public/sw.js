/* Bio Explorer service worker: makes the app fast on slow internet and usable offline. */
const CACHE = 'bio-explorer-v3';
const BASE = new URL(self.registration.scope).pathname; // '/' standalone, '/biology/' in the combined site

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bio-explorer') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/** Save files listed in precache.json. shellOnly skips the big 3D models and voice clips;
 *  lang saves only that language's voice clips (the other folders are fetched when first played). */
async function precacheAll(port, shellOnly = false, lang) {
  // answer before any download, so the page knows this helper heard it and does not ask again the old way
  port && port.postMessage({ done: 0, total: 1 });
  try {
    const res = await fetch(BASE + 'precache.json', { cache: 'no-store' });
    let { urls } = await res.json();
    if (shellOnly) urls = urls.filter((u) => !/^(models|voice)\//.test(u.slice(BASE.length)));
    else if (lang) urls = urls.filter((u) => !u.startsWith(BASE + 'voice/') || u.startsWith(`${BASE}voice/${lang}/`));
    const cache = await caches.open(CACHE);
    let done = 0, next = 0;
    // a few downloads at a time: one by one, each file waits a full round trip on slow networks
    const worker = async () => {
      while (next < urls.length) {
        const u = urls[next++];
        try {
          if (!(await cache.match(u))) {
            const r = await fetch(u);
            if (r.ok) await cache.put(u, r);
          }
        } catch (_) {}
        port && port.postMessage({ done: ++done, total: urls.length });
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    port && port.postMessage({ finished: true });
  } catch (err) {
    port && port.postMessage({ error: String(err) });
  }
}

self.addEventListener('message', (e) => {
  if (e.data === 'precache' || e.data?.type === 'precache') precacheAll(e.ports && e.ports[0], false, e.data?.lang);
  else if (e.data === 'precache-shell') e.waitUntil ? e.waitUntil(precacheAll(null, true)) : precacheAll(null, true);
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname === BASE + 'precache.json') return;

  // Pages: network first, so a page saved from an older deploy never asks for files that are gone (blank screen).
  // The saved copy is used only offline or when the network takes over 3 s.
  if (req.mode === 'navigate') {
    const key = url.pathname;
    e.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const fresh = fetch(req).then((r) => {
          if (r.ok) cache.put(key, r.clone());
          return r;
        });
        e.waitUntil(fresh.catch(() => {}));
        try {
          return await Promise.race([fresh, new Promise((_, no) => setTimeout(no, 3000))]);
        } catch {
          return (await cache.match(key, { ignoreSearch: true })) || (await cache.match(BASE)) || fresh;
        }
      })
    );
    return;
  }

  // Files: use the saved copy first. assets/ names change with their content, so a saved copy is
  // always right; other files (voice clips, 3D models, pictures) keep their name when re-made,
  // so they are also refreshed quietly in the background for next time.
  const save = (r) => {
    if (r.ok && (r.type === 'basic' || r.type === 'default')) {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return r;
  };
  e.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => {
      if (!hit) return fetch(req).then(save);
      // only re-save when the server's version tag changed, so unchanged models are not rewritten every visit
      if (!url.pathname.startsWith(BASE + 'assets/'))
        e.waitUntil(fetch(req).then((r) => (r.headers.get('etag') !== hit.headers.get('etag') ? save(r) : r)).catch(() => {}));
      return hit;
    })
  );
});
