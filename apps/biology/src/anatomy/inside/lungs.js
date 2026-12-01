// Inside the lungs: breathing airway tree, diaphragm, and a zoom into one alveolus.
import { gsap } from 'gsap';
import { svg, el, loop, flow, label, zoomTo } from './kit.js';
import { sfx } from '../../shared/sound.js';

const MARKUP = `
<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Inside the lungs">
  <defs>
    <radialGradient id="lgFill" cx=".45" cy=".35"><stop offset="0" stop-color="#ffc2cf" stop-opacity=".55"/><stop offset="1" stop-color="#e0607e" stop-opacity=".35"/></radialGradient>
    <linearGradient id="trach" x1="0" x2="1"><stop offset="0" stop-color="#c9d6e8"/><stop offset=".5" stop-color="#f4f8ff"/><stop offset="1" stop-color="#aebdd3"/></linearGradient>
    <radialGradient id="alvF" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe1e8"/><stop offset="1" stop-color="#f08aa2"/></radialGradient>
    <linearGradient id="capG" x1="0" x2="1"><stop offset="0" stop-color="#4a6cff"/><stop offset=".5" stop-color="#a04cd0"/><stop offset="1" stop-color="#ff2f4f"/></linearGradient>
    <radialGradient id="lgGlow"><stop offset="0" stop-color="#ff8fa8" stop-opacity=".5"/><stop offset=".6" stop-color="#ff8fa8" stop-opacity=".15"/><stop offset="1" stop-color="#ff8fa8" stop-opacity="0"/></radialGradient>
  </defs>
  <g id="main">
    <ellipse cx="300" cy="340" rx="250" ry="200" fill="url(#lgGlow)"/>
    <g id="lungsG">
      <path data-part="rlung" d="M262 196 C230 170 180 176 150 214 C110 262 92 340 86 420 C82 470 96 500 140 506 C190 512 240 500 268 486 C284 470 286 420 284 360 C282 300 280 240 262 196Z" fill="url(#lgFill)" stroke="#ff9db2" stroke-width="3"/>
      <path data-part="llung" d="M338 196 C370 170 420 176 450 214 C490 262 508 340 514 420 C518 470 504 500 460 506 C420 512 380 500 360 490 C346 480 344 470 352 450 C366 430 350 410 334 420 C318 380 318 300 322 250 C324 228 328 210 338 196Z" fill="url(#lgFill)" stroke="#ff9db2" stroke-width="3"/>
      <path d="M100 330 C150 320 210 300 270 270 M92 420 C150 400 220 380 276 390" stroke="#ff9db2" stroke-width="2.5" stroke-dasharray="7 6" fill="none" opacity=".8"/>
      <path d="M506 370 C460 350 400 320 332 280" stroke="#ff9db2" stroke-width="2.5" stroke-dasharray="7 6" fill="none" opacity=".8"/>
      <g id="tree" data-part="bronchioles" fill="none" stroke-linecap="round"></g>
      <g id="alv" data-part="alveoli"></g>
    </g>
    <path d="M330 470 C320 440 330 420 352 418 C372 420 382 440 376 462 C368 486 340 492 330 470Z" fill="#c8102e" opacity=".35"/>
    <g data-part="trachea">
      <rect x="282" y="20" width="36" height="190" rx="14" fill="url(#trach)" stroke="#8fa3c0" stroke-width="2"/>
      <g id="rings" stroke="#8fa3c0" stroke-width="3" opacity=".7"></g>
    </g>
    <g data-part="bronchi" fill="none" stroke-linecap="round">
      <path d="M300 200 C280 224 254 240 222 262" stroke="#8fa3c0" stroke-width="30"/>
      <path d="M300 200 C320 224 346 240 378 262" stroke="#8fa3c0" stroke-width="30"/>
      <path d="M300 200 C280 224 254 240 222 262" stroke="url(#trach)" stroke-width="24"/>
      <path d="M300 200 C320 224 346 240 378 262" stroke="url(#trach)" stroke-width="24"/>
    </g>
    <path id="dia" data-part="diaphragm" d="M60 540 C120 470 230 470 300 500 C370 470 480 470 540 540" fill="none" stroke="#c0485e" stroke-width="22" stroke-linecap="round"/>
    <g id="air"></g>
    <g id="labels"></g>
    <g id="zoomHint" style="cursor:pointer">
      <circle cx="132" cy="452" r="26" fill="none" stroke="#ffd36e" stroke-width="3" stroke-dasharray="6 5"><animateTransform attributeName="transform" type="rotate" from="0 132 452" to="360 132 452" dur="6s" repeatCount="indefinite"/></circle>
      <g transform="translate(132 452)" fill="none" stroke="#1c1b18" stroke-width="3"><circle cx="-3" cy="-3" r="9"/><path d="M4 4 L12 12" stroke-linecap="round"/></g>
    </g>
    <text id="breathTxt" x="300" y="590" text-anchor="middle" class="svg-label" font-size="26"></text>
  </g>
  <g id="detail" opacity="0" style="display:none">
    <rect x="-400" y="-400" width="1400" height="1400" fill="#faf6ec" opacity=".97"/>
    <path d="M300 -20 L300 130" stroke="#b9a98a" stroke-width="34" stroke-linecap="round"/>
    <path d="M300 130 C250 150 210 170 190 210 M300 130 C350 150 390 170 410 210 M300 130 L300 200" stroke="#b9a98a" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path id="capPath" data-part="capillary" d="M30 520 C80 420 120 330 150 300 C200 250 180 420 260 420 C330 420 280 280 340 270 C410 260 380 420 450 420 C510 420 520 330 570 260" fill="none" stroke="url(#capG)" stroke-width="30" stroke-linecap="round" opacity=".9"/>
    <g data-part="alveoli">
      <circle cx="190" cy="270" r="76" fill="url(#alvF)" stroke="#ffb4c4" stroke-width="3"/>
      <circle cx="300" cy="330" r="84" fill="url(#alvF)" stroke="#ffb4c4" stroke-width="3"/>
      <circle cx="410" cy="270" r="76" fill="url(#alvF)" stroke="#ffb4c4" stroke-width="3"/>
      <circle cx="240" cy="420" r="62" fill="url(#alvF)" stroke="#ffb4c4" stroke-width="3"/>
      <circle cx="360" cy="420" r="62" fill="url(#alvF)" stroke="#ffb4c4" stroke-width="3"/>
    </g>
    <g id="gas"></g>
    <g id="dLabels"></g>
  </g>
</svg>`;

/** Branching airway tree from a start point; returns tip positions. */
function grow(layer, x, y, ang, len, depth, tips, w) {
  const x2 = x + Math.cos(ang) * len;
  const y2 = y + Math.sin(ang) * len;
  el('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`, stroke: '#1c1b18', 'stroke-width': w, opacity: 0.85 }, layer);
  if (depth === 0) {
    tips.push([x2, y2]);
    return;
  }
  const spread = 0.42 + depth * 0.04;
  grow(layer, x2, y2, ang - spread, len * 0.74, depth - 1, tips, Math.max(1.4, w * 0.68));
  grow(layer, x2, y2, ang + spread, len * 0.74, depth - 1, tips, Math.max(1.4, w * 0.68));
}

export default function mountLungs(stage, kit, ctx) {
  const root = svg(MARKUP);
  stage.appendChild(root);
  const tree = root.querySelector('#tree');
  const tips = [];
  grow(tree, 222, 262, Math.PI * 0.62, 62, 4, tips, 10);
  grow(tree, 222, 262, Math.PI * 0.95, 46, 3, tips, 8);
  grow(tree, 378, 262, Math.PI * 0.38, 62, 4, tips, 10);
  grow(tree, 378, 262, Math.PI * 0.05, 46, 3, tips, 8);
  const alv = root.querySelector('#alv');
  tips.forEach(([x, y], i) => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + i;
      el('circle', { cx: x + Math.cos(a) * 4, cy: y + Math.sin(a) * 4, r: 4.2, fill: '#ffd0da', stroke: '#ff8fa8', 'stroke-width': 1 }, alv);
    }
  });
  const rings = root.querySelector('#rings');
  for (let y = 34; y < 200; y += 14) el('path', { d: `M284 ${y} Q300 ${y + 5} 316 ${y}`, fill: 'none' }, rings);
  kit.bind(root);

  // air particles: oxygen going in, carbon dioxide coming out
  const air = root.querySelector('#air');
  const paths = [];
  const pick = [3, 9, 18, 26, 33, 40].map((i) => tips[i % tips.length]);
  pick.forEach(([x, y], i) => {
    const side = x < 300 ? -1 : 1;
    const bx = side < 0 ? 222 : 378;
    paths.push(el('path', { d: `M300 10 L300 200 C${300 + side * 20} 224 ${bx + side * -30} 240 ${bx} 262 Q${(bx + x) / 2 + (i % 2 ? 18 : -18)} ${(262 + y) / 2} ${x} ${y}`, fill: 'none' }, air));
  });
  const o2 = paths.map((p) => flow(air, p, { n: 3, r: 9, fill: '#5fd2ff', stroke: '#0b5f86', dur: 2.6, text: 'O₂', fade: true }));
  const co2 = paths.map((p) => flow(air, p, { n: 2, r: 10, fill: '#9aa3b5', stroke: '#3d4454', dur: 2.6, text: 'CO₂', fade: true }));

  // detail (alveolus zoom)
  const detail = root.querySelector('#detail');
  const gas = root.querySelector('#gas');
  const capPath = root.querySelector('#capPath');
  const rbc = flow(gas, capPath, { n: 14, r: 11, fill: '#7b6cff', stroke: '#2a1c7a', dur: 7 });
  const gO2 = [];
  const gCO2 = [];
  const sacs = [[190, 270], [300, 330], [410, 270], [240, 420], [360, 420]];
  sacs.forEach(([x, y], i) => {
    gO2.push(el('path', { d: `M${x} ${y - 20} Q${x + 30} ${y + 30} ${x + (i % 2 ? 60 : -40)} ${y + 90}`, fill: 'none' }, gas));
    gCO2.push(el('path', { d: `M${x + (i % 2 ? -50 : 50)} ${y + 95} Q${x - 20} ${y + 40} ${x + 6} ${y - 10}`, fill: 'none' }, gas));
  });
  const fO2 = gO2.map((p) => flow(gas, p, { n: 2, r: 13, fill: '#5fd2ff', stroke: '#0b5f86', dur: 2.4, text: 'O₂' }));
  const fCO2 = gCO2.map((p) => flow(gas, p, { n: 1, r: 14, fill: '#9aa3b5', stroke: '#3d4454', dur: 2.4, text: 'CO₂' }));

  // labels
  const lab = root.querySelector('#labels');
  const dLab = root.querySelector('#dLabels');
  function paintLabels() {
    lab.innerHTML = '';
    label(lab, { x: 318, y: 90, tx: 420, ty: 90, text: kit.name('trachea'), size: 20, anchor: 'start' });
    label(lab, { x: 345, y: 236, tx: 450, ty: 160, text: kit.name('bronchi'), size: 20 });
    label(lab, { x: 150, y: 300, tx: 100, ty: 160, text: kit.name('rlung'), size: 20 });
    label(lab, { x: 470, y: 300, tx: 520, ty: 250, text: kit.name('llung'), size: 20 });
    label(lab, { x: 300, y: 500, tx: 300, ty: 560, text: kit.name('diaphragm'), size: 20 });
    dLab.innerHTML = '';
    label(dLab, { x: 410, y: 230, tx: 500, ty: 120, text: kit.name('alveoli'), size: 26 });
    label(dLab, { x: 520, y: 330, tx: 520, ty: 520, text: kit.name('capillary'), size: 26 });
  }
  paintLabels();

  // breathing
  const lungsG = root.querySelector('#lungsG');
  lungsG.style.transformBox = 'fill-box';
  lungsG.style.transformOrigin = '50% 30%';
  const dia = root.querySelector('#dia');
  const breathTxt = root.querySelector('#breathTxt');
  let breath = 0; // 0..1 inhale amount
  let inhaling = true;
  let guided = true;
  let ph = 0;
  const RATE = 1 / 8; // one full breath every 8 s
  const paintBreath = () => (breathTxt.textContent = inhaling ? ctx.t('breatheIn') + ' ↓' : ctx.t('breatheOut') + ' ↑');

  // controls
  const btnIn = document.createElement('button');
  btnIn.className = 'btn';
  btnIn.style.setProperty('--c', '#5fd2ff');
  const btnZoom = document.createElement('button');
  btnZoom.className = 'btn ghost';
  ctx.ctrl.append(btnIn, btnZoom);
  const paintCtrl = () => {
    btnIn.textContent = ctx.t('breatheIn');
    btnZoom.textContent = zoomed ? ctx.t('zoomOut') : ctx.t('zoomIn');
  };
  // Hold the button to breathe in, let go to breathe out; guided breathing resumes after a pause.
  let holding = false;
  let resume = 0;
  btnIn.style.touchAction = 'none';
  btnIn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    holding = true;
    guided = false;
    clearTimeout(resume);
    sfx('breath');
  });
  const release = () => {
    if (!holding) return;
    holding = false;
    clearTimeout(resume);
    resume = setTimeout(() => {
      guided = true;
      ph = breath > 0.5 ? 0.5 : 0;
    }, 5000);
  };
  btnIn.addEventListener('pointerup', release);
  btnIn.addEventListener('pointercancel', release);
  btnIn.addEventListener('pointerleave', release);

  let zoomed = false;
  async function setZoom(on) {
    zoomed = on;
    sfx('whoosh');
    paintCtrl();
    if (on) {
      detail.style.display = '';
      await zoomTo(root, [102, 422, 60, 60], 0.9);
      root.setAttribute('viewBox', '0 0 600 600');
      gsap.fromTo(detail, { opacity: 0 }, { opacity: 1, duration: 0.5 });
      gsap.from('#detail g', { scale: 0.5, transformOrigin: '300px 330px', duration: 0.8, ease: 'back.out(1.6)' });
      kit.show('alveoli', { silent: true });
    } else {
      await gsap.to(detail, { opacity: 0, duration: 0.35 });
      detail.style.display = 'none';
      root.setAttribute('viewBox', '102 422 60 60');
      await zoomTo(root, [0, 0, 600, 600], 0.9);
    }
  }
  btnZoom.onclick = () => setZoom(!zoomed);
  root.querySelector('#zoomHint').addEventListener('click', () => setZoom(true));
  kit.onShow((id) => {
    if (id === 'capillary' && !zoomed) setZoom(true);
  });
  paintCtrl();
  paintBreath();

  const stop = loop((dt) => {
    if (guided) {
      ph = (ph + dt * RATE) % 1;
      const was = inhaling;
      inhaling = ph < 0.5;
      breath = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
      if (was !== inhaling) paintBreath();
    } else {
      const was = inhaling;
      inhaling = holding;
      breath = Math.max(0, Math.min(1, breath + (holding ? dt * 0.45 : -dt * 0.45)));
      if (was !== inhaling) paintBreath();
    }
    lungsG.style.transform = `scale(${1 + breath * 0.07}, ${1 + breath * 0.09})`;
    const dy = breath * 34;
    dia.setAttribute('d', `M60 ${540 + dy * 0.4} C120 ${470 + dy} 230 ${470 + dy} 300 ${500 + dy * 0.8} C370 ${470 + dy} 480 ${470 + dy} 540 ${540 + dy * 0.4}`);
    o2.forEach((f) => (f.show(inhaling), f.step(dt, inhaling ? 1 : 0)));
    co2.forEach((f) => (f.show(!inhaling), f.step(dt, inhaling ? 0 : -1)));
    if (zoomed) {
      rbc.step(dt, 1);
      // red cells turn from blue to red as they pass the air sacs
      rbc.dots.forEach((d) => {
        const c = d.g.firstChild;
        const u = d.u;
        c.setAttribute('fill', u < 0.3 ? '#6f7dff' : u < 0.55 ? '#b04cd0' : '#ff3355');
      });
      fO2.forEach((f) => f.step(dt, 1));
      fCO2.forEach((f) => f.step(dt, 1));
    }
  });

  return {
    destroy() {
      stop();
      clearTimeout(resume);
    },
    relang() {
      paintLabels();
      paintCtrl();
      paintBreath();
    },
  };
}
