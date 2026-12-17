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

/** Save files listed in precache.json. shellOnly skips the big 3D models and voice clips. */
async function precacheAll(port, shellOnly = false) {
  try {
    const res = await fetch(BASE + 'precache.json', { cache: 'no-store' });
    let { urls } = await res.json();
    if (shellOnly) urls = urls.filter((u) => !/^(models|voice)\//.test(u.slice(BASE.length)));
    const cache = await caches.open(CACHE);
    let done = 0;
    for (const u of urls) {
      try {
        if (!(await cache.match(u))) {
          const r = await fetch(u);
          if (r.ok) await cache.put(u, r);
        }
      } catch (_) {}
      done++;
      port && port.postMessage({ done, total: urls.length });
    }
    port && port.postMessage({ finished: true });
  } catch (err) {
    port && port.postMessage({ error: String(err) });
  }
}

self.addEventListener('message', (e) => {
  if (e.data === 'precache') precacheAll(e.ports && e.ports[0]);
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

  // Files (scripts, styles, fonts, 3D models): use the saved copy first.
  // Names in assets/ change with their content; the rest (voice, models) keep theirs, so the saved copy is renewed for next time.
  const renew = async () => {
    const r = await fetch(url.pathname);
    if (r.status === 200) await (await caches.open(CACHE)).put(url.pathname, r);
  };
  e.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then(
      (hit) => {
        if (hit && !url.pathname.startsWith(BASE + 'assets/')) e.waitUntil(renew().catch(() => {}));
        return (
          hit ||
          fetch(req).then((r) => {
            if (r.ok && (r.type === 'basic' || r.type === 'default')) {
              const copy = r.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return r;
          })
        );
      }
    )
  );
});
