// Builds every app into one folder, dist/, served by one Vercel project:
//   /            teacher site (apps/teacher, plain files, no build)
//   /physics/ /chemistry/ /biology/   Vite apps
//   /maths/      plain files, no build
//   /maps/       Expo web export
// Usage: node scripts/build.mjs            (all apps)
//        node scripts/build.mjs biology    (one app; the rest of dist/ is kept)
import { execSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'dist');

const apps = {
  teacher: { to: '', copy: '.', skip: ['api'] },
  physics: { cmd: 'npm run build' },
  chemistry: { cmd: 'npm run build' },
  biology: { cmd: 'npm run build', env: { BASE_PATH: '/biology/' } },
  maths: { copy: '.' },
  maps: { cmd: 'npx expo export -p web', env: { EXPO_PUBLIC_BASE_PATH: '/maps' } },
};

const only = process.argv[2];
if (only && !apps[only]) throw new Error(`Unknown app "${only}". Pick one of: ${Object.keys(apps).join(', ')}`);
if (!only) rmSync(out, { recursive: true, force: true });

for (const [name, app] of Object.entries(apps)) {
  if (only && only !== name) continue;
  const dir = join(root, 'apps', name);
  const to = app.to ?? name;
  const dest = join(out, to);
  const run = (cmd) => execSync(cmd, { cwd: dir, stdio: 'inherit', env: { ...process.env, ...app.env } });
  console.log(`\n=== ${name} → /${to}`);
  if (app.cmd) {
    run('npm ci --no-audit --no-fund');
    run(app.cmd);
  }
  const from = join(dir, app.copy ?? 'dist');
  const skip = new Set(['node_modules', '.gitignore', 'README.md', ...(app.skip ?? [])].map((f) => join(from, f)));
  mkdirSync(dest, { recursive: true });
  cpSync(from, dest, { recursive: true, filter: (src) => !skip.has(src) });
  // a build that wrote nowhere would otherwise deploy as a silent 404
  if (!existsSync(join(dest, 'index.html'))) throw new Error(`${name}: no index.html in dist/${to}`);
}
console.log('\nDone: dist/ holds the whole site.');
