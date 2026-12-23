// Inside the kidney: cortex, pyramids, pelvis, ureter and bladder, plus a zoom into one nephron.
import { gsap } from 'gsap';
import { svg, el, loop, flow, label, zoomTo } from './kit.js';
import { L } from '../../shared/i18n.js';
import { sfx } from '../../shared/sound.js';
import { confetti } from '../../shared/fx.js';

const MARKUP = `
<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" role="img">
  <defs>
    <linearGradient id="kCx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e07a84"/><stop offset="1" stop-color="#9c3346"/></linearGradient>
    <pattern id="kStripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><rect width="8" height="8" fill="#8e2a3c"/><rect width="3" height="8" fill="#b5475a"/></pattern>
    <linearGradient id="kUr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#f2c230"/></linearGradient>
    <clipPath id="bladClip"><path d="M236 500 C236 466 364 466 364 500 C372 556 326 588 300 588 C274 588 228 556 236 500Z"/></clipPath>
    <radialGradient id="kGlow"><stop offset="0" stop-color="#ff5a7a" stop-opacity=".5"/><stop offset=".6" stop-color="#ff5a7a" stop-opacity=".15"/><stop offset="1" stop-color="#ff5a7a" stop-opacity="0"/></radialGradient>
  </defs>
  <g id="main">
    <ellipse cx="400" cy="240" rx="200" ry="200" fill="url(#kGlow)"/>
    <path d="M70 0 L70 600" stroke="#c8102e" stroke-width="30"/>
    <path d="M118 0 L118 600" stroke="#2c4cb8" stroke-width="32"/>
    <path data-part="rartery" d="M70 226 C150 226 220 236 268 248" fill="none" stroke="#ff3355" stroke-width="18" stroke-linecap="round"/>
    <path data-part="rvein" d="M268 276 C220 286 160 292 118 292" fill="none" stroke="#4a6fe0" stroke-width="20" stroke-linecap="round"/>
    <path data-part="cortex" d="M300 70 C380 40 500 70 530 170 C555 250 540 350 480 400 C430 440 350 440 310 400 C290 380 300 350 290 320 C285 300 262 290 262 262 C262 232 285 222 290 200 C300 170 270 100 300 70Z" fill="url(#kCx)" stroke="#ffb3be" stroke-width="3"/>
    <g data-part="medulla" id="pyr"></g>
    <g id="branches" stroke="#ff4d64" stroke-width="3" fill="none" opacity=".8"></g>
    <path data-part="pelvis" d="M262 256 C290 226 322 198 352 210 C364 232 364 272 352 292 C322 304 290 288 262 272Z" fill="#f6d86b" fill-opacity=".9" stroke="#fff1a8" stroke-width="2"/>
    <path data-part="ureter" d="M266 268 C240 320 250 420 292 492" fill="none" stroke="#f2c230" stroke-width="14" stroke-linecap="round"/>
    <g data-part="bladder">
      <path d="M236 500 C236 466 364 466 364 500 C372 556 326 588 300 588 C274 588 228 556 236 500Z" fill="#efe4cc" stroke="#1c1b18" stroke-width="3"/>
      <rect id="urine" x="220" y="600" width="160" height="140" fill="url(#kUr)" clip-path="url(#bladClip)"/>
    </g>
    <g id="nephHint" data-part="nephron" style="cursor:pointer">
      <path d="M470 150 c14 -16 30 -4 22 10 c-8 14 -26 6 -18 -6 M492 160 L500 220 C504 240 520 240 520 220 L516 170" fill="none" stroke="#ffd36e" stroke-width="3"/>
      <circle cx="494" cy="185" r="44" fill="none" stroke="#ffd36e" stroke-width="2.5" stroke-dasharray="6 5"><animateTransform attributeName="transform" type="rotate" from="0 494 185" to="360 494 185" dur="6s" repeatCount="indefinite"/></circle>
    </g>
    <g id="flows"></g>
    <g id="labels"></g>
    <text id="pee" x="300" y="462" text-anchor="middle" font-size="26" opacity="0" font-family="Fraunces Variable, serif" font-style="italic" fill="#1c1b18">full!</text>
  </g>
  <g id="detail" opacity="0" style="display:none">
    <rect x="-400" y="-400" width="1400" height="1400" fill="#faf6ec" opacity=".97"/>
    <g data-part="tubule" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path id="tubP" d="M214 196 C250 210 230 250 270 258 C310 266 290 300 330 306 L340 330 L340 520 C340 566 392 566 392 520 L392 320 C400 280 440 300 452 262 C462 224 498 240 520 214" stroke="#f0c070" stroke-width="26"/>
      <path d="M214 196 C250 210 230 250 270 258 C310 266 290 300 330 306 L340 330 L340 520 C340 566 392 566 392 520 L392 320 C400 280 440 300 452 262 C462 224 498 240 520 214" stroke="#faf6ec" stroke-width="14"/>
    </g>
    <g data-part="collect"><path id="colP" d="M520 40 L520 596" stroke="#f0c070" stroke-width="30" stroke-linecap="round"/><path d="M520 40 L520 596" stroke="#faf6ec" stroke-width="18"/></g>
    <path id="capP" d="M0 120 C60 120 96 128 124 142 C150 120 200 110 210 150 C220 190 160 200 140 170 C120 140 170 100 200 112 C300 80 420 120 470 180 C500 230 430 330 420 420 C415 480 300 500 300 420 C300 350 250 330 200 350 C150 370 90 384 0 384" fill="none" stroke="#c8102e" stroke-width="10" stroke-linecap="round" opacity=".75"/>
    <g data-part="glom"><circle cx="170" cy="150" r="40" fill="#c8102e" opacity=".35"/><path d="M140 150 c10 -30 40 -30 40 0 c0 20 -30 20 -24 -6 c6 -24 40 -16 34 8 c-6 20 -36 24 -40 4" fill="none" stroke="#ff4d64" stroke-width="7"/></g>
    <path data-part="bowman" d="M128 118 C150 80 220 84 232 132 C240 172 222 196 214 196 M128 182 C140 206 176 214 200 206" fill="none" stroke="#ffd0a0" stroke-width="12" stroke-linecap="round"/>
    <g id="nflows"></g>
    <g id="dLabels"></g>
  </g>
</svg>`;

export default function mountKidney(stage, kit, ctx) {
  const root = svg(MARKUP);
  stage.appendChild(root);

  // pyramids fanned around the pelvis
  const pyr = root.querySelector('#pyr');
  const br = root.querySelector('#branches');
  const cx = 330, cy = 250;
  for (let i = 0; i < 7; i++) {
    const a = -1.25 + i * 0.42;
    const w = 0.15;
    const p = (ang, rx, ry) => [cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry];
    const [x1, y1] = p(a - w, 175, 150), [x2, y2] = p(a + w, 175, 150), [tx, ty] = p(a, 62, 52);
    el('path', { d: `M${x1} ${y1} Q${(x1 + x2) / 2 + Math.cos(a) * 12} ${(y1 + y2) / 2 + Math.sin(a) * 12} ${x2} ${y2} L${tx} ${ty}Z`, fill: 'url(#kStripe)', stroke: '#ffb3be', 'stroke-opacity': 0.4 }, pyr);
    const [bx, by] = p(a + 0.21, 150, 130), [mx, my] = p(a + 0.21, 70, 60);
    el('path', { d: `M${mx} ${my} L${bx} ${by}` }, br);
  }
  kit.bind(root);

  // flows
  const fl = root.querySelector('#flows');
  const P = (d) => el('path', { d, fill: 'none' }, fl);
  const artP = P('M70 0 L70 226 C150 226 220 236 268 248 C320 230 380 180 452 150');
  const wasteP = P('M452 160 C420 200 380 230 340 248 C300 258 282 262 266 268 C240 320 250 420 292 492 L300 540');
  const veinP = P('M440 330 C380 302 320 286 268 276 C220 286 160 292 118 292 L118 0');
  const fArt = flow(fl, artP, { n: 12, r: 7, fill: '#ff4d64', stroke: '#7d0a1d', dur: 5 });
  // every third artery dot carries waste (yellow)
  fArt.dots.forEach((d, i) => i % 3 === 0 && d.g.firstChild.setAttribute('fill', '#ffd36e'));
  const fWaste = flow(fl, wasteP, { n: 6, r: 6, fill: '#ffe680', stroke: '#8a6a10', dur: 5 });
  const fVein = flow(fl, veinP, { n: 10, r: 7, fill: '#6f8dff', stroke: '#1c2e86', dur: 5 });

  // labels
  const lab = root.querySelector('#labels');
  const dLab = root.querySelector('#dLabels');
  function paintLabels() {
    root.querySelector('#pee').textContent = L({ en: 'full!', hi: 'भर गया!' });
    lab.innerHTML = '';
    label(lab, { x: 420, y: 80, tx: 470, ty: 30, text: kit.name('cortex'), size: 20 });
    label(lab, { x: 420, y: 300, tx: 540, ty: 440, text: kit.name('medulla'), size: 18, anchor: 'end' });
    label(lab, { x: 330, y: 250, tx: 300, ty: 150, text: kit.name('pelvis'), size: 18 });
    label(lab, { x: 160, y: 228, tx: 190, ty: 190, text: kit.name('rartery'), size: 18 });
    label(lab, { x: 180, y: 290, tx: 200, ty: 350, text: kit.name('rvein'), size: 18 });
    label(lab, { x: 258, y: 400, tx: 150, ty: 430, text: kit.name('ureter'), size: 18 });
    label(lab, { x: 360, y: 540, tx: 470, ty: 560, text: kit.name('bladder'), size: 18 });
    dLab.innerHTML = '';
    label(dLab, { x: 170, y: 150, tx: 120, ty: 40, text: kit.name('glom'), size: 22 });
    label(dLab, { x: 228, y: 130, tx: 300, ty: 60, text: kit.name('bowman'), size: 22 });
    label(dLab, { x: 340, y: 450, tx: 230, ty: 560, text: kit.name('tubule'), size: 20 });
    label(dLab, { x: 520, y: 380, tx: 520, ty: 30, text: kit.name('collect'), size: 22 });
  }
  paintLabels();

  // bladder fills up
  const urine = root.querySelector('#urine');
  const pee = root.querySelector('#pee');
  let level = 0.15;
  let full = false;
  const emptyBtn = document.createElement('button');
  emptyBtn.className = 'btn';
  
  emptyBtn.hidden = true;
  emptyBtn.onclick = () => {
    sfx('whoosh');
    gsap.to({ v: level }, {
      v: 0,
      duration: 1.4,
      ease: 'power2.in',
      onUpdate() {
        level = this.targets()[0].v;
      },
      onComplete: () => {
        full = false;
        emptyBtn.hidden = true;
        pee.setAttribute('opacity', 0);
        confetti({ count: 50, colors: ['#ffe680', '#5fd2ff', '#ffffff'] });
        sfx('good');
      },
    });
  };

  // nephron zoom
  const detail = root.querySelector('#detail');
  const nf = root.querySelector('#nflows');
  const tubP = root.querySelector('#tubP');
  const colP = root.querySelector('#colP');
  const capP = root.querySelector('#capP');
  const fCap = flow(nf, capP, { n: 16, r: 7, fill: '#ff4d64', stroke: '#7d0a1d', dur: 8 });
  const fTub = flow(nf, tubP, { n: 15, r: 6.5, fill: '#5fd2ff', stroke: '#0b5f86', dur: 8 });
  fTub.dots.forEach((d, i) => d.g.firstChild.setAttribute('fill', ['#5fd2ff', '#ffffff', '#ffd36e'][i % 3]));
  const fCol = flow(nf, colP, { n: 7, r: 7, fill: '#ffd36e', stroke: '#8a6a10', dur: 5 });
  const reab = [
    'M262 256 C262 220 300 150 330 108',
    'M320 300 C380 260 430 220 460 190',
    'M340 420 C360 420 390 430 420 420',
    'M392 360 C400 360 420 380 425 390',
  ].map((d) => flow(nf, el('path', { d, fill: 'none' }, nf), { n: 2, r: 5.5, fill: '#ffffff', stroke: '#3a7a3a', dur: 1.8 }));

  let zoomed = false;
  const btnZoom = document.createElement('button');
  btnZoom.className = 'btn';
  
  ctx.ctrl.append(btnZoom, emptyBtn);
  const legend = document.createElement('span');
  legend.className = 'muted';
  legend.style.cssText = 'font-size:14px;font-weight:600;align-self:center';
  ctx.ctrl.append(legend);
  const paintCtrl = () => {
    btnZoom.textContent = zoomed ? ctx.t('zoomOut') : ctx.t('zoomIn') + ' · ' + kit.name('nephron');
    emptyBtn.textContent = ctx.t('emptyIt');
    legend.innerHTML = zoomed
      ? L({ en: '<span class="leg"><i style="background:#5fd2ff"></i>water</span><span class="leg"><i style="background:#fff"></i>sugar</span><span class="leg"><i style="background:#ffd36e"></i>waste (urea)</span>', te: '<span class="leg"><i style="background:#5fd2ff"></i>నీరు</span><span class="leg"><i style="background:#fff"></i>చక్కెర</span><span class="leg"><i style="background:#ffd36e"></i>వ్యర్థం (యూరియా)</span>', hi: '<span class="leg"><i style="background:#5fd2ff"></i>पानी</span><span class="leg"><i style="background:#fff"></i>शक्कर</span><span class="leg"><i style="background:#ffd36e"></i>गंदगी (यूरिया)</span>' })
      : L({ en: '<span class="leg"><i style="background:#ff4d64"></i>blood in</span><span class="leg"><i style="background:#ffe680"></i>waste out</span><span class="leg"><i style="background:#6f8dff"></i>clean blood</span>', te: '<span class="leg"><i style="background:#ff4d64"></i>లోపలికి రక్తం</span><span class="leg"><i style="background:#ffe680"></i>వ్యర్థం</span><span class="leg"><i style="background:#6f8dff"></i>శుభ్రమైన రక్తం</span>', hi: '<span class="leg"><i style="background:#ff4d64"></i>अंदर आता खून</span><span class="leg"><i style="background:#ffe680"></i>बाहर जाती गंदगी</span><span class="leg"><i style="background:#6f8dff"></i>साफ़ खून</span>' });
  };
  async function setZoom(on) {
    zoomed = on;
    sfx('whoosh');
    paintCtrl();
    if (on) {
      detail.style.display = '';
      await zoomTo(root, [464, 155, 60, 60], 0.9);
      root.setAttribute('viewBox', '0 0 600 600');
      gsap.fromTo(detail, { opacity: 0 }, { opacity: 1, duration: 0.5 });
      gsap.from(detail.querySelectorAll('g,path'), { scale: 0.6, opacity: 0, transformOrigin: '300px 300px', duration: 0.7, stagger: 0.03, ease: 'back.out(1.4)' });
      kit.show('nephron', { silent: true });
    } else {
      await gsap.to(detail, { opacity: 0, duration: 0.35 });
      detail.style.display = 'none';
      root.setAttribute('viewBox', '464 155 60 60');
      await zoomTo(root, [0, 0, 600, 600], 0.9);
    }
  }
  btnZoom.onclick = () => setZoom(!zoomed);
  kit.onShow((id) => {
    const deep = ['nephron', 'glom', 'bowman', 'tubule', 'collect'].includes(id);
    if (deep && !zoomed) setZoom(true);
    else if (id && !deep && zoomed) setZoom(false);
  });
  paintCtrl();

  const stop = loop((dt) => {
    fArt.step(dt);
    fVein.step(dt);
    fWaste.step(dt, full ? 0.2 : 1);
    if (!full) {
      level = Math.min(1, level + dt * 0.035);
      if (level >= 1) {
        full = true;
        emptyBtn.hidden = false;
        pee.setAttribute('opacity', 1);
        sfx('pop');
        kit.paintCard(`<b>${kit.name('bladder')}</b><p>${ctx.t('bladderFull')}</p>`);
      }
    }
    urine.setAttribute('y', 590 - level * 118);
    if (zoomed) {
      fCap.step(dt);
      fTub.step(dt);
      fCol.step(dt);
      reab.forEach((f) => f.step(dt));
    }
  });

  return {
    destroy() {
      stop();
    },
    relang() {
      paintLabels();
      paintCtrl();
    },
  };
}
