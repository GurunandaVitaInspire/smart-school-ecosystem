// Dev only: see snap.html.
import { Stage } from './three/engine.js';
import * as M from './three/models.js';
import { ELEMENTS, BY_Z, EXTRA_METALS } from './data/elements.js';
import { GAME1, GAME3, GAME5, IONS, LATIN_BOARDS } from './data/questions.js';
import { themeState } from './theme-state.js';

themeState.light = true; document.dispatchEvent(new Event('themechange')); // light-theme materials: their glows also read well on the dark theme
const todo = new Map();
const add = (make) => { const m = make(); const n = m?.userData.snap; if (n && !todo.has(n)) todo.set(n, make); };
for (const e of ELEMENTS) { add(() => M.atomModel(e)); add(() => M.sampleModel(e.sym)); }
for (const sym of Object.keys(EXTRA_METALS)) add(() => M.sampleModel(sym));
for (const b of LATIN_BOARDS) for (const p of b.pairs) add(() => M.sampleModel(p.sym));
for (const [k, ion] of Object.entries(IONS)) for (const show of [true, false]) add(() => M.ionModel(k, ion.c, show));
for (const q of [...GAME1, ...GAME3, ...GAME5]) for (const rev of [false, true]) if (q.stage) add(() => M.modelFor(q.stage, rev, BY_Z, IONS));
for (const c of ['#ffcc33', '#d9dde3', '#cd7f32']) add(() => M.trophyModel(c));
add(() => M.mysteryOrb());

const stage = new Stage(document.getElementById('box'), { autoRotate: 0 });
const frame = () => new Promise((r) => requestAnimationFrame(r));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
window.__snap = { total: todo.size, done: 0, failed: [] };
for (const [name, make] of todo) {
  stage.set(make());
  stage.rot.y = stage.model.userData.wobble ? 0 : 0.5; // a slight turn reads as 3D
  await wait(1400); // pop-in finishes
  await frame();
  const url = await new Promise((res) => requestAnimationFrame(() => res(document.getElementById('gl').toDataURL('image/webp', 0.86))));
  const r = await fetch(`/__snap?name=${encodeURIComponent(name)}`, { method: 'POST', body: url });
  if (!r.ok) window.__snap.failed.push(name);
  window.__snap.done++;
}
window.__snap.finished = true;
