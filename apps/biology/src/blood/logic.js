// Blood group rules (red cell transfusion compatibility and simple genetics).
export const TYPES = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−'];
export const abo = (tp) => tp.replace(/[+−]/, '');
export const rhPos = (tp) => tp.endsWith('+');
export const antigens = (tp) => {
  const a = abo(tp);
  const s = [];
  if (a.includes('A')) s.push('A');
  if (a.includes('B')) s.push('B');
  return s;
};
export function canGive(d, r) {
  const ra = antigens(r);
  if (!antigens(d).every((x) => ra.includes(x))) return false;
  if (rhPos(d) && !rhPos(r)) return false;
  return true;
}
export const givesTo = (d) => TYPES.filter((r) => canGive(d, r));
export const receivesFrom = (r) => TYPES.filter((d) => canGive(d, r));
/** Which antigen on the donor cells the patient reacts to ('A', 'B', 'D' or null). */
export function badAntigen(d, r) {
  const bad = antigens(d).find((x) => !antigens(r).includes(x));
  if (bad) return bad;
  if (rhPos(d) && !rhPos(r)) return 'D';
  return null;
}
export const gColor = (g) => ({ A: 'var(--gA)', B: 'var(--gB)', AB: 'var(--gAB)', O: 'var(--gO)' })[abo(g)];
export const GHEX = { A: 0xe3a02b, B: 0x2f8c7e, AB: 0x7a4fb0, O: 0x2e5aa8, D: 0xc2418f };
export const chip = (tp) => `<span class="chip" style="--c:${gColor(tp)}">${tp}</span>`;

// genetics
export const GENOS = { A: ['AA', 'AO'], B: ['BB', 'BO'], AB: ['AB'], O: ['OO'] };
export const REP = { A: 'AO', B: 'BO', AB: 'AB', O: 'OO' };
export const canonABO = (g) => g.split('').sort((x, y) => 'ABO'.indexOf(x) - 'ABO'.indexOf(y)).join('');
export const canonRh = (g) => g.split('').sort((x, y) => (x === 'D' ? 0 : 1) - (y === 'D' ? 0 : 1)).join('');
export const phABO = (g) => (g.includes('A') && g.includes('B') ? 'AB' : g.includes('A') ? 'A' : g.includes('B') ? 'B' : 'O');
export const phRh = (g) => (g.includes('D') ? 'Rh+' : 'Rh−');
export function possibleABO(m, f) {
  const s = new Set();
  GENOS[m].forEach((x) => GENOS[f].forEach((y) => x.split('').forEach((a) => y.split('').forEach((b) => s.add(phABO(a + b))))));
  return ['A', 'B', 'AB', 'O'].filter((g) => s.has(g));
}
export function dist(g1, g2, canon, ph) {
  const d = {};
  g1.split('').forEach((a) => g2.split('').forEach((b) => {
    const p = ph(canon(a + b));
    d[p] = (d[p] || 0) + 0.25;
  }));
  return d;
}
export const pct = (v) => (v * 100).toFixed(2).replace(/\.?0+$/, '') + '%';
