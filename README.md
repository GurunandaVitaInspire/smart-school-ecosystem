# Smart School

One repo, one Vercel project, one deploy. A landing page with **Teacher** and **Student** cards links to every app on the same site.

| Path | App | Folder | Source repo | Build |
|---|---|---|---|---|
| `/` | Landing page (Teacher / Student cards) | `frontend` | | none |
| `/teacher/` | Smart School AI Tools | `apps/teacher` | smart-school | none |
| `/physics/` | Physics Lab 3D | `apps/physics` | physics-lab-activities | Vite |
| `/chemistry/` | Smart Science Lab | `apps/chemistry` | smart-science-lab | Vite |
| `/maths/` | Math Trail | `apps/maths` | maths | none |
| `/biology/` | Bio Explorer | `apps/biology` | biology | Vite (`BASE_PATH=/biology/`) |
| `/maps/` | Open Map Lab | `apps/maps` | open-map-lab | Expo web (`EXPO_PUBLIC_BASE_PATH=/maps`) |

Each app was imported from its own GitHub repo and changed only so it works under its own path. Every app works offline after the first visit: teacher, physics and biology have their own service workers, and the build adds `scripts/sw.js` to maths, chemistry and maps. Each worker only touches its own cache.

## Recorded voice (English, Telugu and Hindi)

All five student games speak every line from recorded mp3 clips kept in each app's folder, in English, Telugu (mixed with English) and Hindi. Chemistry also shows its screen text in Hindi; the other four keep English text in Hindi mode; a line with no recording is read by the device's own voice. Each clip downloads the first time it is heard and then also plays offline. The scripts and timestamps used for recording stay in each app's source repo. To replace a line, save the new recording over the mp3 with the same name.

## Deploy on Vercel (once)

1. Vercel → **Add New → Project** → import this repo.
2. Root Directory `./`, Application Preset **Other** (not "Services"). Everything else comes from `vercel.json`.
3. **Deploy**. No environment variables are needed (one optional, see below): the site is all static files, with no server code. Every push to `main` redeploys the whole site.

## Student login and results

Set the `SHEET_URL` environment variable to a Google Sheet web app and students create an account and log in (school, class, section, roll number, password); their accounts, time and results go to that sheet. Without it there is no login and nothing is recorded. Setup: `google-sheet/README.md`. Code: `scripts/track.js`, added to every student page by the build.

## Run locally

```
npm run build                 # builds every app into dist/
node scripts/build.mjs maps   # rebuild one app only
python -m http.server 5170 -d dist
```

The local server does not do the `/maps` deep-link rewrite; Vercel does.

## Add an app

1. Put it in `apps/<name>/` and make its paths work under `/<name>/` (relative URLs, or a base-path setting).
2. Add one line to `apps` in `scripts/build.mjs` (`offline: true` if it has no service worker of its own).
   Student games: report results with `window.ssGame` (see the top of `scripts/track.js`).
3. Add a card to the `apps` list in `frontend/index.html`.
4. Add `frontend/thumbs/<name>.webp`, a 640×400 screenshot of the app's front page (the card shows it). Retake a thumbnail when an app's front page changes.
