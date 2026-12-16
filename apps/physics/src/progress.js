// Per-student progress (stars per experiment) kept in this browser only.
// OLD was shared with Chemistry by mistake (one site, one storage): read it once, never write it.
const KEY = 'ssl.physics.v1', OLD = 'ssl.progress.v1';
export function loadProgress() {
  try { const { games, ...p } = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD) || '{}'); return p; } catch { return {}; }
}
export function saveProgress(id, stars) {
  try { const p = loadProgress(); p[id] = Math.max(p[id] || 0, stars); localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable */ }
}
export function starsFor(id) { return loadProgress()[id] || 0; }
