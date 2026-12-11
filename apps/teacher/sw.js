/* Smart School AI Tools — offline support.
   Pages and files are shown from the saved copy straight away and refreshed in the background,
   so every tap is quick, even on a weak network. Google Sheet links and WhatsApp always use the internet. */
const VERSION = 'ssat-202612110000';
const SHELL = ['./', 'index.html', 'guide.html', 'report-card.html', 'progress-card.html', 'subject-analysis.html', 'substitute-timetable.html', 'rank-sheets.html', 'class-dashboard.html', 'school-dashboard.html', 'attendance-tracker.html', 'dash-lib.js',
  'bridge.js', 'ssat-sheet.js', 'ssat-en.js', 'manifest.webmanifest', 'fonts/fonts.css', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'extra-work/', 'extra-work/index.html', 'extra-work/manifest.webmanifest', 'extra-work/icons/ew-192.png', 'extra-work/icons/ew-512.png', 'extra-work/icons/ew-apple-touch.png',
  'assets/ui.css', 'assets/voice.js', 'assets/parent-links.js', 'assets/holiday-guard.js', 'assets/logo.svg', 'assets/favicon.svg'];
const HEAVY = ['vendor/xlsx.full.min.js', 'vendor/html2pdf.bundle.min.js', 'vendor/jszip.min.js', 'vendor/html2canvas.min.js', 'vendor/jspdf.umd.min.js',
  ['anek-telugu-latin-400-normal.woff2', 'anek-telugu-latin-500-normal.woff2', 'anek-telugu-latin-600-normal.woff2', 'anek-telugu-latin-700-normal.woff2', 'anek-telugu-latin-ext-400-normal.woff2', 'anek-telugu-latin-ext-500-normal.woff2', 'anek-telugu-latin-ext-600-normal.woff2', 'anek-telugu-latin-ext-700-normal.woff2', 'anek-telugu-telugu-400-normal.woff2', 'anek-telugu-telugu-500-normal.woff2', 'anek-telugu-telugu-600-normal.woff2', 'anek-telugu-telugu-700-normal.woff2', 'baloo-2-latin-600-normal.woff2', 'baloo-2-latin-700-normal.woff2', 'baloo-2-latin-800-normal.woff2', 'baloo-2-latin-ext-600-normal.woff2', 'baloo-2-latin-ext-700-normal.woff2', 'baloo-2-latin-ext-800-normal.woff2', 'baloo-tammudu-2-latin-600-normal.woff2', 'baloo-tammudu-2-latin-700-normal.woff2', 'baloo-tammudu-2-latin-800-normal.woff2', 'baloo-tammudu-2-latin-ext-600-normal.woff2', 'baloo-tammudu-2-latin-ext-700-normal.woff2', 'baloo-tammudu-2-latin-ext-800-normal.woff2', 'baloo-tammudu-2-telugu-600-normal.woff2', 'baloo-tammudu-2-telugu-700-normal.woff2', 'baloo-tammudu-2-telugu-800-normal.woff2', 'hind-guntur-latin-400-normal.woff2', 'hind-guntur-latin-500-normal.woff2', 'hind-guntur-latin-600-normal.woff2', 'hind-guntur-latin-700-normal.woff2', 'hind-guntur-latin-ext-400-normal.woff2', 'hind-guntur-latin-ext-500-normal.woff2', 'hind-guntur-latin-ext-600-normal.woff2', 'hind-guntur-latin-ext-700-normal.woff2', 'hind-guntur-telugu-400-normal.woff2', 'hind-guntur-telugu-500-normal.woff2', 'hind-guntur-telugu-600-normal.woff2', 'hind-guntur-telugu-700-normal.woff2', 'hind-latin-400-normal.woff2', 'hind-latin-500-normal.woff2', 'hind-latin-600-normal.woff2', 'hind-latin-700-normal.woff2', 'hind-latin-ext-400-normal.woff2', 'hind-latin-ext-500-normal.woff2', 'hind-latin-ext-600-normal.woff2', 'hind-latin-ext-700-normal.woff2', 'noto-sans-latin-400-normal.woff2', 'noto-sans-latin-600-normal.woff2', 'noto-sans-latin-700-normal.woff2', 'noto-sans-latin-800-normal.woff2', 'noto-sans-latin-ext-400-normal.woff2', 'noto-sans-latin-ext-600-normal.woff2', 'noto-sans-latin-ext-700-normal.woff2', 'noto-sans-latin-ext-800-normal.woff2', 'noto-sans-telugu-latin-400-normal.woff2', 'noto-sans-telugu-latin-600-normal.woff2', 'noto-sans-telugu-latin-700-normal.woff2', 'noto-sans-telugu-latin-ext-400-normal.woff2', 'noto-sans-telugu-latin-ext-600-normal.woff2', 'noto-sans-telugu-latin-ext-700-normal.woff2', 'noto-sans-telugu-telugu-400-normal.woff2', 'noto-sans-telugu-telugu-600-normal.woff2', 'noto-sans-telugu-telugu-700-normal.woff2'].map(f => 'fonts/' + f)].flat();

const OWN_DIRS = ['assets', 'extra-work', 'fonts', 'icons', 'models', 'vendor'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('ssat-') && k !== VERSION) await caches.delete(k); // other apps on this domain keep their caches
    await self.clients.claim();
  })());
});
/* the home page asks for the big files (libraries, fonts) to be saved once, on a teacher's phone */
self.addEventListener('message', e => {
  if (e.data !== 'warm') return;
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    for (const u of HEAVY) { if (!(await c.match(u))) await c.add(new Request(u)).catch(() => {}); }
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;     // Google Sheets, WhatsApp, etc.
  // only this app's own files: root pages and its own folders. /api, /labs and the student apps (/physics/ ...) are left alone
  if (u.pathname.indexOf('/', 1) > 0 && !OWN_DIRS.includes(u.pathname.split('/')[1])) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }                                    // saved copy first, refresh quietly
    const res = await net;
    return res || (r.mode === 'navigate' ? await c.match('index.html') : null) || Response.error();
  })());
});
