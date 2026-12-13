import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';

// Dev only: snap.html posts each model picture here, saved as public/models/<name>.webp.
function snapSaver() {
  return {
    name: 'snap-saver', apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__snap', (req, res) => {
        const name = new URL(req.url, 'http://x').searchParams.get('name') || '';
        if (req.method !== 'POST' || !/^[\w-]+$/.test(name)) { res.statusCode = 400; return res.end(); }
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
          const dir = fileURLToPath(new URL('./public/models/', import.meta.url));
          mkdirSync(dir, { recursive: true });
          writeFileSync(dir + name + '.webp', Buffer.from(body.replace(/^data:image\/\w+;base64,/, ''), 'base64'));
          res.end('ok');
        });
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: './', // relative URLs: same build works at the domain root or under /chemistry/
    plugins: [react(), tailwindcss(), snapSaver()],
    optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'lucide-react', 'three', 'lucide', 'gsap'] },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    build: {
      target: 'es2020',
      chunkSizeWarningLimit: 1600,
      rollupOptions: {
        output: {
          // Stable vendor chunks (same as physics): they rarely change, so phones keep them across deploys.
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'three';
            if (id.includes('node_modules/gsap')) return 'gsap';
            if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          },
        },
      },
    },
  };
});
