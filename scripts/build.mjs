// Installs and builds every app, adds offline support where an app has none, and precompresses files.
// Usage: node scripts/build.mjs [app-id ...]   (ids from frontend/apps.js, plus 'frontend' for the hub)
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { resolve, join, relative, extname, sep } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import { createHash } from 'node:crypto';
import apps from '../frontend/apps.js';

const root = resolve(import.meta.dirname, '..');

const SKIP_DIRS = new Set(['node_modules', '.git', '.expo', '.qa']);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (SKIP_DIRS.has(e.name) ? [] : walk(join(d, e.name))) : [join(d, e.name)]);
const url = (dir, f) => '/' + relative(dir, f).split(sep).join('/');

const REGISTER = '<script>if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").then(()=>navigator.serviceWorker.ready).then(r=>r.active.postMessage("warm")).catch(()=>{}))</script>';

// Writes sw.js + precache.json (every file the app may need offline) and registers the worker in each page.
function addOffline(dir) {
  const files = walk(dir).filter((f) => !/\.(br|map|md)$|[\\/](sw\.js|precache\.json|package(-lock)?\.json|vercel\.json|LICENSE)$/.test(f));
  for (const f of files.filter((f) => f.endsWith('.html'))) {
    const html = readFileSync(f, 'utf8');
    if (!html.includes('serviceWorker')) writeFileSync(f, html.replace('</body>', `${REGISTER}</body>`));
  }
  const hash = createHash('sha1'); // changes whenever any file changes, so phones fetch the new version
  for (const f of files) hash.update(f).update(readFileSync(f));
  const version = hash.digest('hex').slice(0, 10);
  writeFileSync(join(dir, 'precache.json'), JSON.stringify(['/', ...files.map((f) => url(dir, f))]));
  writeFileSync(join(dir, 'sw.js'), readFileSync(join(root, 'scripts/sw.js'), 'utf8').replace('__VERSION__', version));
}

// Brotli copies (served by scripts/serve.mjs) cut text files to roughly a quarter on slow links.
const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.wasm', '.glb', '.gltf', '.txt', '.ttf', '.webmanifest']);
function compress(dir) {
  let before = 0, after = 0;
  for (const f of walk(dir)) {
    if (!TEXT.has(extname(f)) || statSync(f).size < 1024) continue;
    const buf = readFileSync(f);
    const br = brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: buf.length } });
    if (br.length > buf.length * 0.9) continue; // already compressed (e.g. Draco models)
    writeFileSync(f + '.br', br);
    before += buf.length; after += br.length;
  }
  console.log(`compressed ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
}

// --post: skip install/build and only add offline files (used by each app's own Vercel build).
const post = process.argv.includes('--post');
const only = process.argv.slice(2).filter((a) => a !== '--post');
const failed = [];
for (const app of apps) {
  if (!app.dir || (only.length && !only.includes(app.id))) continue;
  const cwd = resolve(root, app.dir.split('/').slice(0, 2).join('/')); // apps/<folder>
  console.log(`\n=== ${app.id}`);
  try {
    if (app.build && !post) {
      if (!existsSync(resolve(cwd, 'node_modules'))) execSync('npm ci', { cwd, stdio: 'inherit' });
      execSync(app.build, { cwd, stdio: 'inherit' });
    }
    const dir = resolve(root, app.dir);
    if (!app.ownSW) addOffline(dir);
    compress(dir);
  } catch (e) { console.error(e.message); failed.push(app.id); }
}
if (!only.length || only.includes('frontend')) {
  console.log('\n=== frontend (hub)');
  addOffline(resolve(root, 'frontend'));
  compress(resolve(root, 'frontend'));
}
if (failed.length) { console.error(`\nFailed: ${failed.join(', ')}`); process.exit(1); }
console.log('\nAll built. Run: npm start');
