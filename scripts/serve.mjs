// Serves the hub and every built app, each on its own port, from one Node process (no dependencies).
// Each app keeps its own origin because the apps use root-absolute paths and root-scoped service workers.
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, join, extname, sep } from 'node:path';
import apps from '../frontend/apps.js';

const root = resolve(import.meta.dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain',
};

const isFile = (p) => { try { return statSync(p).isFile(); } catch { return false; } };

function serve(dir, port, spa) {
  const base = resolve(root, dir);
  if (!isFile(join(base, 'index.html'))) { console.warn(`skip ${dir}: not built (run npm run build)`); return; }
  createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = resolve(base, '.' + path);
    if (file !== base && !file.startsWith(base + sep)) { res.writeHead(403); return res.end(); } // block ../ escapes
    if (!isFile(file)) file = isFile(join(file, 'index.html')) ? join(file, 'index.html')
      : isFile(file + '.html') ? file + '.html'
      : spa ? join(base, 'index.html') : null;
    if (!file) { res.writeHead(404); return res.end('Not found'); }
    const hashed = /[.-][A-Za-z0-9_-]{8,}\.(js|css|woff2?)$/.test(file) || file.includes(`${sep}_expo${sep}`);
    const br = /\bbr\b/.test(req.headers['accept-encoding'] || '') && isFile(file + '.br'); // precompressed by build.mjs
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
      'Access-Control-Allow-Origin': '*',
      'Vary': 'Accept-Encoding',
      ...(br && { 'Content-Encoding': 'br' }),
    });
    createReadStream(br ? file + '.br' : file).pipe(res);
  }).listen(port, () => console.log(`${dir.padEnd(36)} http://localhost:${port}`));
}

serve('frontend', 5170, false);
for (const a of apps) if (a.dir) serve(a.dir, a.port, a.spa);
console.log('\nOpen the hub: http://localhost:5170');
