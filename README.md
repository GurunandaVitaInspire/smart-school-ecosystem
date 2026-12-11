# Smart School

One repo, one Vercel project, one deploy. Every teacher and student app is served from the same site.

| Path | App | Folder | Build |
|---|---|---|---|
| `/` | Smart School AI Tools (teacher landing + tools) | `apps/teacher` | none (plain files) |
| `/physics/` | Physics Lab 3D | `apps/physics` | Vite |
| `/chemistry/` | Smart Science Lab | `apps/chemistry` | Vite |
| `/maths/` | Math Trail | `apps/maths` | none (plain files) |
| `/biology/` | Bio Explorer | `apps/biology` | Vite (`BASE_PATH=/biology/`) |
| `/maps/` | Open Map Lab | `apps/maps` | Expo web (`EXPO_PUBLIC_BASE_PATH=/maps`) |
| `/api/*` | Server functions (Telugu voice, ElevenLabs) | `api/` → re-exports from `apps/teacher/api`, `apps/chemistry/api` | Vercel functions |

The teacher landing page has a **Student labs** section that links to every student app.

Every app works offline after the first visit. Teacher, physics and biology have their own service workers; the build adds `scripts/sw.js` to maths, chemistry and maps (`offline: true` in `scripts/build.mjs`). Each worker only touches its own cache.

## Deploy on Vercel (once)

1. Vercel → **Add New → Project** → import this GitHub repo.
2. Leave Root Directory as `./` and Framework as **Other**. Everything else comes from `vercel.json`.
3. Optional, for voice features: add these in **Settings → Environment Variables**
   - `BHASHINI_USER_ID`, `BHASHINI_ULCA_API_KEY` (teacher Telugu voice)
   - `BHASHINI_API_KEY`, `ELEVENLABS_API_KEY` (chemistry voice)
4. Click **Deploy**. Every later push to `main` redeploys the whole site.

## Run locally

```
npm run build                 # builds every app into dist/
node scripts/build.mjs maps   # rebuild one app only
python -m http.server 5170 -d dist
```

The local server does not run `/api` functions or the `/maps` deep-link rewrite; Vercel does both.

## Add an app

1. Put it in `apps/<name>/` and make its paths work under `/<name>/` (relative URLs, or a base-path setting).
2. Add one line to `apps` in `scripts/build.mjs`.
3. Add a card to the Student labs section in `apps/teacher/index.html`.
