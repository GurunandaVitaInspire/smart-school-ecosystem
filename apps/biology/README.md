# Bio Explorer — ZPHS Gurajanapalli

Interactive biology for students (Telugu, English and Hindi: text and recorded voice), by V. V. Ramana Murthy, ZPHS Gurajanapalli.

**Design idea — "Life is a living landscape" (జీవం ఒక సజీవ భూగోళం):** the body drawn as geography on cream paper with black ink and one coral sun. Heart = the sun, lungs = twin trees, liver = red-earth hill, kidneys = twin lakes, blood = a red river. Fonts: Fraunces + Noto Serif Telugu (headings), Anek Telugu (text), Gurajada (hand notes). No emojis — hand-drawn ink icons and faces.

- **/** — poster home: a student silhouette filled with a village landscape, a beating sun, swaying palms. Tap the sun (or Begin) → the sun grows into the "Choose a world" stage: two expanding panels, *The red river* (blood groups) and *The living land* (human body).
- **/anatomy/** — opens on *Four lands inside you* (heart, liver, kidneys, lungs as expanding poster panels), then the 3D body drawn like an ink anatomical sketch: heart, liver, kidneys and lungs inside a hologram body with skeleton and flowing blood vessels. Tap an organ to focus it (with labelled part pins), take the **body journey** (heart → liver → kidneys → lungs riding a red blood cell), or **go inside** each organ for an animated cut-away (heart chambers and valves with heart-rate modes and a story mode; breathing lungs with an alveolus zoom; liver jobs with a lobule zoom; kidney with filling bladder and a nephron zoom). Includes a timed quiz and an organ-placement puzzle.
- **/blood/** — Blood Group Adventure, upgraded: cinematic intro, a living 3D bloodstream behind every section, blood-drop page transitions, 3D cell lab with a transfusion test (antibodies clump incompatible donor cells), typing detective with pipettes, donation wheel with flowing cells, Blood Bank Hero with timer, heart monitor and combos, family genes with flying genes, timed quiz, India facts with flip cards.

Stars and badges are shared across both apps and saved on the device.

## Run locally

```powershell
npm install
npm run dev
```

## Build

```powershell
npm run build
```

Output goes to `dist/` (static files only).

## Deploy to Vercel

Push this folder to a GitHub repository and import it in Vercel. Vercel detects Vite automatically; `vercel.json` sets the build command (`npm run build`), the output folder (`dist`) and long caching for the 3D models and bundled files. Or, from this folder: `npx vercel` (asks you to log in).

## Slow or no internet

- Three.js, GSAP and the Telugu font are bundled — no CDN calls.
- The 3D models are Draco-compressed (about 1.5 MB for all four) and the decoder is served from `/draco/`.
- A service worker caches everything after the first visit; the hub's **Save for offline** button downloads the whole app (about 15 MB in Telugu, 19 MB in English or 22 MB in Hindi, most of it the recorded voice of the chosen language) so it works with no internet.
- Weaker phones automatically get fewer particles, lower resolution and simpler materials.
