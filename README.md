# Smart School Hub

One repo with every teacher and student app, plus a hub page that links to them.

```
frontend/          hub page (plain HTML, no build) + apps.js (the app list)
apps/              each app, unchanged from its own repo
scripts/build.mjs  installs and builds every app
scripts/serve.mjs  serves the hub and every built app (Node only, no dependencies)
```

| App | Side | Folder | Local port |
|---|---|---|---|
| Hub | | `frontend` | 5170 |
| Smart School Tools (report cards) | Teacher | `apps/smart-school` (static, no build) | 5176 |
| Physics Lab 3D | Student | `apps/physics-lab-activities` | 5171 |
| Smart Science Lab (chemistry) | Student | `apps/smart-science-lab` | 5172 |
| Math Trail | Student | `apps/maths` (static, no build) | 5173 |
| Bio Explorer | Student | `apps/biology` | 5174 |
| Open Map Lab | Student | `apps/open-map-lab` | 5175 |

## Run locally

```
npm run build   # first time, or after changing an app
npm start       # open http://localhost:5170
```

Build one app only: `node scripts/build.mjs biology` (use the `id` from `frontend/apps.js`).

Apps are served pre-built, not through dev servers, so pages open fast.

## Speed and offline

`npm run build` also:
- writes a Brotli copy (`.br`) of every text file. `serve.mjs` sends it to browsers that accept it (JS is about 4–5x smaller on the wire).
- adds `scripts/sw.js` as `/sw.js` plus a `precache.json` file list to apps without their own service worker (Chemistry, Maths, Maps, hub). Physics, Biology and Smart School Tools keep their own.

After the first visit, each app downloads all its files in the background, 4 at a time. Later visits open from the phone's cache instantly, and the app works with no internet.
Service workers need `https://` or `localhost`. They do not run on a plain `http://192.168.x.x` LAN address.
Each app keeps its own port because the apps use root paths (`/assets`, `/models`) and root service workers.

## Deploy on Vercel

Make one Vercel project per row, all importing this repo. Do not use the "Services" preset: every app needs its own domain root.

| Project | Root Directory | Framework preset |
|---|---|---|
| Hub | `./` | Other (settings come from `vercel.json`) |
| Physics | `apps/physics-lab-activities` | Vite |
| Chemistry | `apps/smart-science-lab` | Vite (add its env keys from `.env.example`) |
| Maths | `apps/maths` | Other, no build command |
| Smart School Tools | `apps/smart-school` | Other, no build command (add `BHASHINI_USER_ID` and `BHASHINI_ULCA_API_KEY` for the Telugu voice) |
| Biology | `apps/biology` | Vite |
| Maps | `apps/open-map-lab` | Other |

Then put each app's Vercel URL into `url` in `frontend/apps.js` and push. The hub redeploys and the cards link to the live apps.

## Add an app

1. Put its folder in `apps/` (no nested `.git` folder).
2. Add one entry in `frontend/apps.js`. The comment at the top of that file explains each field.
3. Run `node scripts/build.mjs <id>`, then `npm start`. The card shows up in the hub automatically.

`apps/smart-school` came in with `git subtree` from the old `smart-school` repo, so its history is kept. `apps/smart-school-tools` is the older React + FastAPI version and is not linked from the hub.
