// Ink illustration kit: icons, silhouettes (palm, birds, hut, student), paper grain, sun reveal.
import { gsap } from 'gsap';

/* ---------------- Icons (24×24, ink strokes) ---------------- */
const P = {
  home: '<path d="M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8"/><path d="M10 20v-5h4v5"/>',
  speak: '<path d="M9.5 3.5c-3 0-5.5 2.4-5.5 5.6 0 1.6.6 2.8 1.5 3.8V20h6v-2.5h2v-3l1.6-.6-1.3-2.6c.1-3.6-1.9-7.8-4.3-7.8Z"/><path d="M17 8.5a4 4 0 0 1 0 6M19.5 6a7.5 7.5 0 0 1 0 11"/>',
  speakoff: '<path d="M9.5 3.5c-3 0-5.5 2.4-5.5 5.6 0 1.6.6 2.8 1.5 3.8V20h6v-2.5h2v-3l1.6-.6-1.3-2.6c.1-3.6-1.9-7.8-4.3-7.8Z"/><path d="m17 9.5 4 4M21 9.5l-4 4"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  heart: '<path d="M12 20.5C5.5 16 3 12.6 3 9.2 3 6.6 5 4.5 7.6 4.5c1.8 0 3.3 1 4.4 2.6 1.1-1.6 2.6-2.6 4.4-2.6 2.6 0 4.6 2.1 4.6 4.7 0 3.4-2.5 6.8-9 11.3Z"/>',
  lungs: '<path d="M12 3v8M12 8.5c-1.5 0-2.5 1-3.2 2.2M12 8.5c1.5 0 2.5 1 3.2 2.2"/><path d="M8.6 6.5C5.6 7 3.5 11.5 3.5 16.2c0 2.6 1.4 3.6 3.6 3.3 2.3-.3 3-1.6 3-4.4V9.6c0-1.8-.6-3.3-1.5-3.1ZM15.4 6.5c3 .5 5.1 5 5.1 9.7 0 2.6-1.4 3.6-3.6 3.3-2.3-.3-3-1.6-3-4.4V9.6c0-1.8.6-3.3 1.5-3.1Z"/>',
  liver: '<path d="M3.2 10.5C3.6 7 7.6 6 13 6.2c4.6.2 8 1 7.8 2.8-.5 3.4-6.6 7.7-11.4 9.4C5.6 19.8 2.8 15 3.2 10.5Z"/><path d="M9.5 17.4c.6 1.6.4 2.6-.6 3.1"/>',
  kidney: '<path d="M8.5 4c-3.4 0-5 3.6-5 7.8 0 4.6 2.4 8.2 5.2 8.2 1.6 0 2.4-1.2 2-2.6-.4-1.3-1.6-1.8-1.6-3.4 0-1.6 1.7-2 1.7-4 0-2.4-.6-6-2.3-6ZM15.5 4c3.4 0 5 3.6 5 7.8 0 4.6-2.4 8.2-5.2 8.2-1.6 0-2.4-1.2-2-2.6.4-1.3 1.6-1.8 1.6-3.4 0-1.6-1.7-2-1.7-4 0-2.4.6-6 2.3-6Z"/>',
  body: '<circle cx="12" cy="4.6" r="2.2"/><path d="M8 21l1-7.5L7.5 9.5c1.2-1 2.8-1.5 4.5-1.5s3.3.5 4.5 1.5L15 13.5l1 7.5M12 13.5V21"/>',
  drop: '<path d="M12 3s-6.5 7.2-6.5 11.4a6.5 6.5 0 0 0 13 0C18.5 10.2 12 3 12 3Z"/><path d="M9 14.5a3 3 0 0 0 2.5 3"/>',
  cell: '<ellipse cx="12" cy="12" rx="9" ry="9"/><ellipse cx="12" cy="12" rx="4" ry="4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.4"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  puzzle: '<path d="M5 5h5a2 2 0 1 1 4 0h5v5a2 2 0 1 0 0 4v5h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 1 0-4Z"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 3.5v6.5M12 14v6.5M3.5 12H10M14 12h6.5"/>',
  bag: '<path d="M9 3h6M10 3v3M14 3v3"/><path d="M6.5 6h11a1.5 1.5 0 0 1 1.5 1.5V16a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V7.5A1.5 1.5 0 0 1 6.5 6Z"/><path d="M5 12h14"/>',
  dna: '<path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/><path d="M8.5 6h7M8.5 18h7M10 9.5h4M10 14.5h4"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 13V9M10 2.5h4M18.5 6.5 20 5"/>',
  india: '<path d="M10 3.5 7.5 6 8 9 5 11l1.5 3 3.5 1 2 5.5 1.5-2 1-4 3.5-3-.5-3L14 6l-1-2.5Z"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  back: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  skin: '<path d="M12 3.5c-2.5 0-4 1.8-4 4.2 0 2 1 3.4 2 4.2v1.6c-3 .6-5.5 2.4-5.5 5V20h15v-1.5c0-2.6-2.5-4.4-5.5-5v-1.6c1-.8 2-2.2 2-4.2 0-2.4-1.5-4.2-4-4.2Z"/>',
  bones: '<path d="M7.5 5.2a2 2 0 1 0-2.3 2.3l11.3 11.3a2 2 0 1 0 2.3-2.3Z"/><path d="M5.2 7.5a2 2 0 1 1 2.3-2.3M16.5 18.8a2 2 0 1 0 2.3-2.3"/>',
  tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8Z"/><circle cx="8" cy="9" r="1.4"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4.5h-4.5"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  read: '<path d="M4 6.5c2.5-1 5.5-1 8 .5 2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5Z"/><path d="M12 7v12.5"/>',
  inside: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6"/>',
  play: '<path d="M8 5.5v13l10-6.5Z"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  tree: '<path d="M12 21v-9M12 14l-3.5-3M12 12l3.5-3.5"/><path d="M12 3.5c3.6 0 6 2.6 6 5.5s-2 4.5-4 4.5h-4c-2 0-4-1.6-4-4.5s2.4-5.5 6-5.5Z"/>',
  mountain: '<path d="M2.5 19.5 9 8l4 6 2.5-3.5 6 9Z"/>',
  lake: '<path d="M3 15c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M3 19c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M6 11c0-3 3-6.5 6-6.5s6 3.5 6 6.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  family: '<circle cx="7" cy="6" r="2.2"/><circle cx="17" cy="6" r="2.2"/><circle cx="12" cy="13" r="1.8"/><path d="M3.5 20v-5.5C3.5 11 5 9.5 7 9.5s3 1 3.5 2.5M20.5 20v-5.5C20.5 11 19 9.5 17 9.5s-3 1-3.5 2.5M9.5 20v-2c0-1.5 1-2.5 2.5-2.5s2.5 1 2.5 2.5v2"/>',
  pipette: '<path d="m14.5 4.5 5 5M16.5 6.5l-9 9-2.5.5-1 2 1 1 2-1 .5-2.5 9-9"/>',
};
export function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

/* ---------------- Strip emojis from interface text ---------------- */
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍]/gu;
export const noEmoji = (s) => (typeof s === 'string' ? s.replace(EMOJI, '').replace(/\s{2,}/g, ' ').trim() : s);

/* ---------------- Paper grain (one small canvas tile) ---------------- */
export function paperGrain({ animated = false } = {}) {
  if (document.querySelector('.paper-grain')) return;
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const x = c.getContext('2d');
  const img = x.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = 70;
    img.data[i + 1] = 58;
    img.data[i + 2] = 40;
    img.data[i + 3] = Math.random() < 0.5 ? Math.random() * 22 : 0;
  }
  x.putImageData(img, 0, 0);
  x.strokeStyle = 'rgba(110,90,60,.12)';
  for (let i = 0; i < 22; i++) {
    x.beginPath();
    const sx = Math.random() * 180, sy = Math.random() * 180;
    x.moveTo(sx, sy);
    x.quadraticCurveTo(sx + Math.random() * 20 - 10, sy + Math.random() * 20 - 10, sx + Math.random() * 30 - 15, sy + Math.random() * 30 - 15);
    x.stroke();
  }
  const d = document.createElement('div');
  d.className = 'paper-grain' + (animated ? ' alive' : '');
  d.setAttribute('aria-hidden', 'true');
  d.style.backgroundImage = `url(${c.toDataURL()})`;
  document.body.appendChild(d);
}

/* ---------------- Clean up colour covers when a page comes back from the browser's back/forward cache ---------------- */
function clearCovers() {
  document.querySelectorAll('.sun-reveal').forEach((e) => e.remove());
  const dw = document.getElementById('dropWipe');
  if (dw) dw.hidden = true;
}
if (typeof window !== 'undefined') {
  addEventListener('pageshow', clearCovers);
  addEventListener('pagehide', () => setTimeout(clearCovers, 0));
  // the browser may cancel the cross-page fade (e.g. on Back); that is fine, so swallow the rejection
  const quiet = (e) => {
    const vt = e.viewTransition;
    if (vt) [vt.ready, vt.finished, vt.updateCallbackDone].forEach((p) => p && p.catch(() => {}));
  };
  addEventListener('pagereveal', quiet);
  addEventListener('pageswap', quiet);
}
export { clearCovers };

/* ---------------- Sun reveal: a disc grows from a point to cover the page ---------------- */
export function sunReveal(x, y, color = 'var(--sun)', dur = 0.75) {
  const el = document.createElement('div');
  el.className = 'sun-reveal';
  el.style.setProperty('--c', color);
  document.body.appendChild(el);
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  const st = { r: 0 };
  setTimeout(() => el.remove(), dur * 1000 + 1500);
  return new Promise((res) =>
    gsap.to(st, {
      r,
      duration: dur,
      ease: 'power3.inOut',
      onUpdate: () => (el.style.clipPath = `circle(${st.r}px at ${x}px ${y}px)`),
      onComplete: () => res(el),
    })
  );
}
/** Shrink the disc away (used when a page opens after a reveal). */
export function sunOpen(color = 'var(--sun)', dur = 0.5) {
  const el = document.createElement('div');
  el.className = 'sun-reveal';
  el.style.setProperty('--c', color);
  el.style.clipPath = 'circle(150% at 50% 50%)';
  document.body.appendChild(el);
  const st = { r: Math.hypot(innerWidth, innerHeight) };
  gsap.to(st, {
    r: 0,
    duration: dur,
    ease: 'power3.inOut',
    delay: 0.05,
    onUpdate: () => (el.style.clipPath = `circle(${st.r}px at 50% 46%)`),
    onComplete: () => el.remove(),
  });
}

/* ---------------- Procedural palm tree (ink silhouette) ---------------- */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export function palm({ x = 0, y = 0, h = 300, lean = 0.18, fronds = 10, s = 1, color = 'var(--ink)', id = '' } = {}) {
  seed = Math.round(h * 13 + x * 7 + 11) || 7;
  const topX = x + h * lean, topY = y - h;
  // tapered, slightly curved trunk
  const cx = x + h * lean * 0.2, cy = y - h * 0.55;
  const w0 = 9 * s, w1 = 4.5 * s;
  const trunk = `M${x - w0} ${y} Q${cx - w0 * 0.7} ${cy} ${topX - w1} ${topY} L${topX + w1} ${topY} Q${cx + w0 * 0.7} ${cy} ${x + w0} ${y} Z`;
  // rings on the trunk
  let rings = '';
  for (let k = 0.08; k < 0.95; k += 0.07) {
    const t = k, it = 1 - t;
    const px = it * it * x + 2 * it * t * cx + t * t * topX;
    const py = it * it * y + 2 * it * t * cy + t * t * topY;
    const w = w0 + (w1 - w0) * t;
    rings += `M${(px - w).toFixed(1)} ${py.toFixed(1)} l${(w * 2).toFixed(1)} ${(-2 * s).toFixed(1)}`;
  }
  // fronds: a drooping midrib with leaflets
  let leaves = '';
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i / (fronds - 1) - 0.5) * Math.PI * 1.75 + (rnd() - 0.5) * 0.25;
    const L = h * (0.32 + rnd() * 0.1) * (Math.abs(Math.cos(a)) * 0.4 + 0.7);
    const droop = 0.55 + rnd() * 0.25;
    const ex = topX + Math.cos(a) * L, ey = topY + Math.sin(a) * L * 0.55 + L * droop * 0.45;
    const mx = topX + Math.cos(a) * L * 0.55, my = topY + Math.sin(a) * L * 0.55 - L * 0.12;
    leaves += `<path d="M${topX} ${topY} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${color}" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round"/>`;
    let lf = '';
    for (let k = 1; k < 13; k++) {
      const t = k / 13, it = 1 - t;
      const px = it * it * topX + 2 * it * t * mx + t * t * ex;
      const py = it * it * topY + 2 * it * t * my + t * t * ey;
      const dx = 2 * it * (mx - topX) + 2 * t * (ex - mx), dy = 2 * it * (my - topY) + 2 * t * (ey - my);
      const n = Math.hypot(dx, dy) || 1;
      const nx = -dy / n, ny = dx / n;
      const ll = L * 0.2 * Math.sin(t * Math.PI) + 3 * s;
      for (const sd of [1, -1]) {
        const tx = px + nx * ll * sd + (dx / n) * ll * 0.55, ty = py + ny * ll * sd + (dy / n) * ll * 0.55 + ll * 0.35;
        lf += `M${px.toFixed(1)} ${py.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${(px + (dx / n) * 5 * s).toFixed(1)} ${(py + (dy / n) * 5 * s).toFixed(1)}Z`;
      }
    }
    leaves += `<path d="${lf}" fill="${color}"/>`;
  }
  return `<g class="palm" ${id ? `id="${id}"` : ''} data-ox="${x}" data-oy="${y}"><path d="${trunk}" fill="${color}"/><path d="${rings}" stroke="var(--paper)" stroke-width="${1.2 * s}" opacity=".45" fill="none"/><g class="crown" data-tx="${topX.toFixed(1)}" data-ty="${topY}">${leaves}</g></g>`;
}

/* ---------------- Birds (gull silhouettes that flap) ---------------- */
export function bird(x, y, s = 1, color = 'var(--ink)') {
  return `<g class="bird" transform="translate(${x} ${y}) scale(${s})"><path class="wing" d="M-22 0 C-14 -10 -6 -10 0 0 C6 -10 14 -10 22 0 C14 -5 6 -4 0 3 C-6 -4 -14 -5 -22 0Z" fill="${color}"/></g>`;
}

/* ---------------- Village hut ---------------- */
export function hut(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 -48 L0 -96 L62 -48 Z" fill="var(--ink)"/><rect x="-52" y="-50" width="104" height="50" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/><rect x="-10" y="-34" width="20" height="34" fill="var(--ink)"/><path d="M-52 -50 L62 -50" stroke="var(--ink)" stroke-width="3"/></g>`;
}

/* ---------------- Student looking up (profile silhouette: head tilted back + shoulders) ---------------- */
export const STUDENT_HEAD =
  'M170 296 C142 276 128 240 132 206 C134 178 144 158 158 148 C156 134 170 120 186 122 C194 108 214 102 228 110 C242 98 262 102 272 116 C286 114 300 124 302 140 C310 150 314 162 314 172 C315 180 318 186 322 190 C324 194 322 198 320 201 L336 224 C338 228 336 232 330 232 C328 236 328 240 326 242 C330 246 330 250 326 252 C328 256 326 260 322 262 C324 268 322 276 314 280 C302 284 290 288 282 294 L276 322 L196 322 Z';
export const STUDENT_BODY =
  'M196 300 L284 290 C286 316 292 338 306 350 C338 364 382 382 404 410 C414 424 418 450 420 520 L26 520 C28 470 38 430 60 404 C84 378 120 360 152 336 C170 324 184 312 196 300 Z';
export const HEAD_TILT = '';
// Silhouette traced from the teacher's reference photo (profile with tousled hair), mirrored to face the sun.
export const STUDENT_PATH =
  'M269.6 110.0 L259.2 112.6 L251.3 117.9 L243.4 117.9 L240.8 121.8 L236.9 120.5 L227.7 125.7 L223.8 129.6 L210.7 158.5 L206.8 162.4 L205.5 168.9 L193.7 186.0 L187.1 199.1 L185.8 206.9 L180.6 210.9 L174.0 212.2 L163.5 206.9 L167.5 212.2 L171.4 213.5 L168.8 216.1 L171.4 217.4 L164.8 220.0 L160.9 226.6 L163.5 246.2 L164.8 248.8 L167.5 247.5 L160.9 234.4 L162.2 227.9 L166.2 222.7 L177.9 217.4 L179.3 220.0 L175.3 224.0 L179.3 224.0 L176.6 241.0 L183.2 252.8 L181.9 264.6 L174.0 269.8 L175.3 280.3 L172.7 282.9 L176.6 284.2 L170.1 292.1 L164.8 290.8 L172.7 292.1 L179.3 285.5 L187.1 298.6 L183.2 301.2 L181.9 299.9 L180.6 302.6 L176.6 301.2 L175.3 303.9 L167.5 301.2 L163.5 305.2 L157.0 305.2 L164.8 313.0 L163.5 315.7 L160.9 314.3 L163.5 317.0 L174.0 323.5 L181.9 324.8 L181.9 330.1 L179.3 332.7 L167.5 328.8 L177.9 334.0 L171.4 335.3 L180.6 335.3 L181.9 336.6 L177.9 339.2 L179.3 344.5 L183.2 343.2 L185.8 345.8 L183.2 347.1 L187.1 347.1 L189.7 351.0 L181.9 352.3 L170.1 358.9 L157.0 377.2 L130.8 392.9 L96.7 406.0 L60.1 424.4 L33.9 450.6 L26.0 484.6 L26.0 520.0 L446.5 520.0 L429.5 480.7 L419.0 466.3 L398.0 448.0 L371.8 433.5 L374.4 425.7 L374.4 415.2 L339.1 382.5 L340.4 379.8 L353.5 379.8 L358.7 377.2 L364.0 370.7 L366.6 355.0 L379.7 327.4 L388.8 296.0 L390.2 276.4 L387.5 267.2 L400.6 246.2 L404.6 244.9 L404.6 239.7 L398.0 233.1 L398.0 216.1 L400.6 214.8 L401.9 209.6 L405.9 205.6 L408.5 206.9 L409.8 204.3 L409.8 191.2 L412.4 191.2 L413.7 182.0 L409.8 174.2 L411.1 170.3 L408.5 167.6 L411.1 165.0 L407.2 161.1 L408.5 159.8 L404.6 154.5 L400.6 138.8 L398.0 136.2 L394.1 138.8 L383.6 129.6 L366.6 129.6 L360.0 124.4 L340.4 120.5 L332.5 113.9 L327.3 115.2 L323.3 111.3 L284.1 112.6 L269.6 110.0 Z';
export const studentShape = (fill) => `<path d="${STUDENT_PATH}" fill="${fill}"/>`;

/* ---------------- Ink faces (mother, father, baby, patients) with moods ---------------- */
const HAIR = {
  bun: '<circle cx="50" cy="16" r="11" fill="var(--ink)"/><path d="M20 50 C18 26 32 18 50 18 C68 18 82 26 80 50 C74 38 64 32 50 32 C36 32 26 38 20 50Z" fill="var(--ink)"/>',
  short: '<path d="M22 48 C20 26 34 16 52 17 C70 18 82 30 79 48 C74 36 66 31 54 32 C44 26 30 34 22 48Z" fill="var(--ink)"/>',
  curl: '<path d="M44 20 c-6 -8 4 -14 8 -6 c2 -8 12 -4 8 3" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>',
  long: '<path d="M18 74 C12 40 26 17 50 17 C74 17 88 40 82 74 C78 60 76 44 72 38 C62 36 40 32 28 40 C24 48 22 62 18 74Z" fill="var(--ink)"/>',
  grey: '<path d="M22 46 C22 28 36 19 50 19 C64 19 78 28 78 46 C70 36 30 36 22 46Z" fill="#b9b2a6"/>',
};
export function face({ hair = 'short', mood = 'calm', bindi = false, mustache = false, skin = '#d9a57a' } = {}) {
  const eyes =
    mood === 'happy'
      ? '<path d="M36 52 q4 -5 8 0 M56 52 q4 -5 8 0" stroke="var(--ink)" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : mood === 'sick'
        ? '<path d="M35 51 h9 M56 51 h9" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>'
        : '<circle cx="40" cy="51" r="3" fill="var(--ink)"/><circle cx="60" cy="51" r="3" fill="var(--ink)"/>';
  const mouth = {
    happy: '<path d="M38 63 q12 12 24 0" stroke="var(--ink)" stroke-width="2.8" fill="var(--sun-deep)" stroke-linecap="round"/>',
    sick: '<path d="M39 67 q4 -4 8 0 t8 0 t8 0" stroke="var(--ink)" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    sad: '<path d="M39 69 q11 -9 22 0" stroke="var(--ink)" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M63 56 q3 6 0 9 q-3 -3 0 -9Z" fill="#7fb6e0"/>',
    calm: '<path d="M41 65 q9 6 18 0" stroke="var(--ink)" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  }[mood];
  const extra =
    (mood === 'sick' ? '<ellipse cx="33" cy="60" rx="5" ry="3" fill="var(--sun)" opacity=".5"/><ellipse cx="67" cy="60" rx="5" ry="3" fill="var(--sun)" opacity=".5"/><rect x="58" y="66" width="22" height="5" rx="2.5" fill="#fff" stroke="var(--ink)" stroke-width="1.6" transform="rotate(-18 58 66)"/><circle cx="58" cy="67" r="2.4" fill="var(--sun)"/>' : '') +
    (bindi ? '<circle cx="50" cy="40" r="2.6" fill="var(--sun)"/>' : '') +
    (mustache ? '<path d="M38 60 q6 -5 12 0 q6 -5 12 0" stroke="var(--ink)" stroke-width="3.4" fill="none" stroke-linecap="round"/>' : '');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="30" fill="${skin}" stroke="var(--ink)" stroke-width="2.4"/>${HAIR[hair] || ''}${eyes}${mouth}${extra}</svg>`;
}
export const PATIENTS = [
  { hair: 'short', skin: '#c98d62' },
  { hair: 'long', skin: '#d9a57a', bindi: true },
  { hair: 'grey', skin: '#b97f55', mustache: true },
  { hair: 'curl', skin: '#e0b48a' },
  { hair: 'bun', skin: '#c98d62', bindi: true },
  { hair: 'short', skin: '#a8714b', mustache: true },
  { hair: 'grey', skin: '#d9a57a' },
];
