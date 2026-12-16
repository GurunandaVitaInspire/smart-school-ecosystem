// Builds every app into one folder, dist/, served by one Vercel project:
//   /            landing page with Teacher and Student cards (frontend/, plain files)
//   /teacher/    teacher tools (apps/teacher, plain files, no build)
//   /physics/ /chemistry/ /biology/   Vite apps
//   /maths/      plain files, no build
//   /maps/       Expo web export
// Usage: node scripts/build.mjs            (all apps)
//        node scripts/build.mjs biology    (one app; the rest of dist/ is kept)
import { execSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'dist');

// Link to the Google Sheet web app (google-sheet/README.md). Empty: no student login and nothing is recorded.
const SHEET_URL = process.env.SHEET_URL ?? '';

const apps = {
  home: { dir: 'frontend', to: '', copy: '.' },
  teacher: { copy: '.', back: 'teacher' },
  physics: { cmd: 'npm run build', back: 'student' },
  chemistry: { cmd: 'npm run build', offline: true, back: 'student' },
  biology: { cmd: 'npm run build', env: { BASE_PATH: '/biology/' }, back: 'student' },
  maths: { copy: '.', offline: true, back: 'student' },
  // boot: shown in the empty root until the app's 700 KB of code has run, so a first visit is never a white page
  maps: { cmd: 'npx expo export -p web', env: { EXPO_PUBLIC_BASE_PATH: '/maps' }, offline: true, back: 'student',
    bootCss: 'html{background:linear-gradient(#7cc4f2,#dcefff) fixed}.boot{margin:auto;font:700 18px/1.4 system-ui,sans-serif;color:#1e3a8a;text-align:center}',
    boot: '<div class="boot">Open Map Lab<br><small style="font-weight:500">Loading…</small></div>' },
};

// Apps without their own service worker get scripts/sw.js and a line in each page that registers it and checks
// for a newer one (a plain visit may not). The worker saves only the files the student actually opens: nothing
// downloads in the background, so a phone's connection goes to what is on screen.
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
function addOffline(dest, to) {
  // videos stream with range requests, which the worker never caches
  const files = walk(dest).filter((f) => !/\.(map|md|mp4|webm)$|[\\/]sw\.js$/.test(f));
  const register = `<script>if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("/${to}/sw.js").then(r=>r.update()).catch(()=>{}))</script>`;
  for (const f of files.filter((f) => f.endsWith('.html'))) {
    const html = readFileSync(f, 'utf8');
    if (!html.includes('serviceWorker.register')) writeFileSync(f, html.replace('</body>', `${register}</body>`));
  }
  const hash = createHash('sha1'); // changes whenever any file changes, so phones fetch the new version
  for (const f of files) hash.update(f).update(readFileSync(f));
  writeFileSync(join(dest, 'sw.js'), readFileSync(join(root, 'scripts/sw.js'), 'utf8').replace('__VERSION__', hash.digest('hex').slice(0, 10)));
}

const only = process.argv[2];
if (only && !apps[only]) throw new Error(`Unknown app "${only}". Pick one of: ${Object.keys(apps).join(', ')}`);
if (!only) rmSync(out, { recursive: true, force: true });

for (const [name, app] of Object.entries(apps)) {
  if (only && only !== name) continue;
  const dir = join(root, app.dir ?? join('apps', name));
  const to = app.to ?? name;
  const dest = join(out, to);
  const run = (cmd) => execSync(cmd, { cwd: dir, stdio: 'inherit', env: { ...process.env, ...app.env } });
  console.log(`\n=== ${name} → /${to}`);
  if (app.cmd) {
    run('npm ci --no-audit --no-fund');
    run(app.cmd);
  }
  const from = join(dir, app.copy ?? 'dist');
  const skip = new Set(['node_modules', '.claude', '.gitignore', 'README.md', ...(app.skip ?? [])].map((f) => join(from, f)));
  if (to) rmSync(dest, { recursive: true, force: true }); // no stale files on a one-app rebuild (the root is never wiped)
  mkdirSync(dest, { recursive: true });
  cpSync(from, dest, { recursive: true, filter: (src) => !skip.has(src) });
  // a build that wrote nowhere would otherwise deploy as a silent 404
  if (!existsSync(join(dest, 'index.html'))) throw new Error(`${name}: no index.html in dist/${to}`);
  // Chrome's Translate bubble fights the apps' own English/Telugu switch, so every page opts out of it.
  // (the landing page's folder is dist/ itself, which also holds every other app: touch only its own page)
  for (const f of (to ? walk(dest) : [join(dest, 'index.html')]).filter((f) => f.endsWith('.html'))) {
    let html = readFileSync(f, 'utf8');
    if (!/<html[^>]*translate=/.test(html))
      html = html.replace(/<html\b/, '<html translate="no"').replace(/<head>/i, '<head><meta name="google" content="notranslate">');
    // Google Fonts must not hold up the first paint on a slow phone: show system text, swap when loaded
    html = html.replace(/<link(?![^>]*\bmedia=)([^>]*fonts\.googleapis\.com\/css[^>]*rel="stylesheet")/g, `<link media="print" onload="this.media='all'"$1`);
    // a Back button that steps out screen by screen to the app's list on the landing page
    if (app.boot) html = html.replace('<div id="root"></div>', `<div id="root">${app.boot}</div>`).replace(/<\/head>/i, `<style>${app.bootCss}</style></head>`);
    // student login and play tracking: first in <head>, so it is ready before any game code runs
    if (app.back !== 'teacher' && !html.includes('ss.student')) {
      const track = readFileSync(join(root, 'scripts/track.js'), 'utf8').replace("'__SHEET_URL__'", () => JSON.stringify(SHEET_URL)).replace("'__APP__'", () => JSON.stringify(to && to[0].toUpperCase() + to.slice(1)));
      html = html.replace(/<head>/i, (m) => `${m}<script>${track}</script>`);
    }
    if (app.back && !html.includes('ss-back'))
      html = html.replace(/<\/head>/i, `<script>${readFileSync(join(root, 'scripts/back.js'), 'utf8').replaceAll('__HOME__', `/${to}/`).replaceAll('__LIST__', app.back)}</script></head>`);
    writeFileSync(f, html);
  }
  if (app.offline) addOffline(dest, to);
}
console.log('\nDone: dist/ holds the whole site.');
