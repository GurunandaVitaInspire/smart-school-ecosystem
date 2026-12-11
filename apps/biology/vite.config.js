import { resolve } from 'node:path';
import { readdirSync, statSync } from 'node:fs';
import { defineConfig } from 'vite';

const root = import.meta.dirname;
// '/' standalone; the combined site builds with BASE_PATH=/biology/
const base = process.env.BASE_PATH || '/';

// Lists every built file so the service worker can save the whole app for offline use.
function precacheManifest() {
  return {
    name: 'precache-manifest',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const walk = (dir, base = '') =>
        readdirSync(dir).flatMap((f) => {
          const p = resolve(dir, f);
          return statSync(p).isDirectory() ? walk(p, base + f + '/') : [base + f];
        });
      const pub = walk(resolve(root, 'public')).filter(
        (f) => f !== 'sw.js' && f !== 'draco/draco_decoder.js'
      );
      // Skip files the app never loads on modern phones (old font formats, unused subsets,
      // and the Draco copies three.js bundles by default; we load the decoder from /draco/).
      const skip = (f) => /\.woff$|vietnamese|assets\/draco_/.test(f);
      const all = [...new Set([...files, ...pub])].filter((f) => !skip(f)).map((f) => base + f.replace(/\\/g, '/'));
      const urls = [...new Set([base, base + 'anatomy/', base + 'blood/', ...all.map((u) => u.replace(/index\.html$/, ''))])];
      this.emitFile({
        type: 'asset',
        fileName: 'precache.json',
        source: JSON.stringify({ version: Date.now(), urls }),
      });
    },
  };
}

export default defineConfig({
  base,
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        anatomy: resolve(root, 'anatomy/index.html'),
        blood: resolve(root, 'blood/index.html'),
      },
    },
  },
  plugins: [precacheManifest()],
});
