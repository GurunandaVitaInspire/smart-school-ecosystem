// Inside the liver: lobes, gallbladder, vessels, the liver's jobs, and a zoom into a lobule.
import { gsap } from 'gsap';
import { svg, el, loop, flow, label, zoomTo } from './kit.js';
import { L } from '../../shared/i18n.js';
import { sfx } from '../../shared/sound.js';
import { icon } from '../../shared/ink.js';

const JOBS = {
  clean: { icon: 'check', name: { en: 'Clean the blood', te: 'రక్తాన్ని శుభ్రం చేయడం', hi: 'खून साफ़ करना' }, text: { en: 'Harmful things (toxins) come in with the blood. Liver cells break them down and send them out with bile or urine.', te: 'హానికర పదార్థాలు (విషాలు) రక్తంతో వస్తాయి. కాలేయ కణాలు వాటిని విడగొట్టి, పైత్యరసం లేదా మూత్రం ద్వారా బయటకు పంపుతాయి.', hi: 'नुकसानदेह चीज़ें (विष) खून के साथ आती हैं। लिवर की कोशिकाएँ उन्हें तोड़कर पित्त या पेशाब के साथ बाहर भेज देती हैं।' } },
  bile: { icon: 'drop', name: { en: 'Make bile', te: 'పైత్యరసం తయారీ', hi: 'पित्त बनाना' }, text: { en: 'Bile flows to the gallbladder. When you eat, it squeezes bile into the intestine to break fat into tiny drops.', te: 'పైత్యరసం పిత్తాశయానికి వెళ్తుంది. మీరు తిన్నప్పుడు, అది పైత్యరసాన్ని ప్రేగులోకి పిండి, కొవ్వును చిన్న చుక్కలుగా విడగొడుతుంది.', hi: 'पित्त पित्ताशय में जाता है। जब आप खाना खाते हैं, तो पित्ताशय पित्त को आँत में निचोड़ता है, जिससे चिकनाई नन्ही बूँदों में टूट जाती है।' } },
  sugar: { icon: 'cell', name: { en: 'Store sugar', te: 'చక్కెర నిల్వ', hi: 'शक्कर जमा करना' }, text: { en: 'Extra glucose (sugar) is joined into long chains called glycogen and stored for later energy.', te: 'అదనపు గ్లూకోజ్ (చక్కెర) గ్లైకోజెన్ అనే పొడవైన గొలుసులుగా కలిపి, తర్వాత శక్తి కోసం నిల్వ చేయబడుతుంది.', hi: 'फ़ालतू ग्लूकोज़ (शक्कर) को जोड़कर लंबी ज़ंजीरें बनती हैं, जिन्हें ग्लाइकोजन कहते हैं। ये बाद की ऊर्जा के लिए जमा रहती हैं।' } },
  protein: { icon: 'pipette', name: { en: 'Make proteins', te: 'ప్రోటీన్ల తయారీ', hi: 'प्रोटीन बनाना' }, text: { en: 'The liver makes important proteins, like the ones that help blood clot when you get a cut.', te: 'దెబ్బ తగిలినప్పుడు రక్తం గడ్డకట్టడానికి సహాయపడే వంటి ముఖ్యమైన ప్రోటీన్లను కాలేయం తయారు చేస్తుంది.', hi: 'लिवर ज़रूरी प्रोटीन बनाता है, जैसे वे जो चोट लगने पर खून जमने में मदद करते हैं।' } },
};

const MARKUP = `
<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" role="img">
  <defs>
    <linearGradient id="lvF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c46a4a"/><stop offset=".6" stop-color="#8e3a26"/><stop offset="1" stop-color="#5e2216"/></linearGradient>
    <pattern id="hex" width="28" height="24" patternUnits="userSpaceOnUse"><path d="M7 0h14l7 12-7 12H7L0 12Z" fill="none" stroke="#ffb08f" stroke-opacity=".22" stroke-width="1.4"/></pattern>
    <radialGradient id="gbF" cx=".4" cy=".3"><stop offset="0" stop-color="#a6e07f"/><stop offset="1" stop-color="#3f8a2e"/></radialGradient>
    <radialGradient id="lvGlow"><stop offset="0" stop-color="#ff7a3a" stop-opacity=".5"/><stop offset=".6" stop-color="#ff7a3a" stop-opacity=".15"/><stop offset="1" stop-color="#ff7a3a" stop-opacity="0"/></radialGradient>
  </defs>
  <g id="main">
    <ellipse cx="300" cy="260" rx="260" ry="160" fill="url(#lvGlow)"/>
    <path data-part="ivc" d="M250 6 L250 594" stroke="#2a47b0" stroke-width="36" stroke-linecap="round"/>
    <path d="M250 6 L250 594" stroke="#6f8dff" stroke-width="24" stroke-linecap="round" opacity=".8" pointer-events="none"/>
    <path d="M180 530 C220 570 330 575 392 540 C430 518 470 540 500 560 C540 590 580 560 560 530" fill="none" stroke="#e9a3a8" stroke-width="30" stroke-linecap="round" opacity=".85"/>
    <g data-part="rlobe"><path d="M70 230 C60 170 120 120 220 110 C270 105 310 104 335 108 C330 160 320 250 300 345 C270 362 220 382 170 380 C110 380 80 320 70 230Z" fill="url(#lvF)"/><path d="M70 230 C60 170 120 120 220 110 C270 105 310 104 335 108 C330 160 320 250 300 345 C270 362 220 382 170 380 C110 380 80 320 70 230Z" fill="url(#hex)" stroke="#ffb08f" stroke-opacity=".5" stroke-width="2"/></g>
    <g data-part="llobe"><path d="M335 108 C400 112 460 128 520 150 C560 165 570 190 545 215 C500 260 420 300 340 330 L300 345 C320 250 330 160 335 108Z" fill="url(#lvF)"/><path d="M335 108 C400 112 460 128 520 150 C560 165 570 190 545 215 C500 260 420 300 340 330 L300 345 C320 250 330 160 335 108Z" fill="url(#hex)" stroke="#ffb08f" stroke-opacity=".5" stroke-width="2"/></g>
    <path d="M335 108 C330 160 320 250 300 345" stroke="#ffd2c2" stroke-width="3" fill="none" opacity=".6"/>
    <g id="glyco"></g>
    <path data-part="gall" id="gall" d="M210 360 C190 380 186 430 210 450 C232 468 262 452 262 420 C262 392 245 372 232 360Z" fill="url(#gbF)" stroke="#c9f0a8" stroke-width="2"/>
    <g data-part="duct" fill="none" stroke-linecap="round"><path d="M285 372 C280 420 290 470 300 524 M236 365 C250 390 270 400 284 410" stroke="#3f8a2e" stroke-width="13"/><path d="M285 372 C280 420 290 470 300 524 M236 365 C250 390 270 400 284 410" stroke="#8fd66a" stroke-width="7"/></g>
    <path data-part="artery" d="M332 594 C332 520 322 450 312 378" fill="none" stroke="#ff3355" stroke-width="12" stroke-linecap="round"/>
    <g data-part="portal"><path d="M484 594 C452 520 382 470 334 422 C318 406 304 392 294 372" fill="none" stroke="#5a2a8a" stroke-width="26" stroke-linecap="round"/><path d="M484 594 C452 520 382 470 334 422 C318 406 304 392 294 372" fill="none" stroke="#9a5cff" stroke-width="18" stroke-linecap="round"/></g>
    <g id="lobuleHint" data-part="lobule" style="cursor:pointer">
      <path d="M140 230 l20 -12 l20 12 v24 l-20 12 l-20 -12Z" fill="#ffd36e" fill-opacity=".25" stroke="#ffd36e" stroke-width="3"/>
      <circle cx="160" cy="242" r="34" fill="none" stroke="#ffd36e" stroke-width="2.5" stroke-dasharray="6 5"><animateTransform attributeName="transform" type="rotate" from="0 160 242" to="360 160 242" dur="6s" repeatCount="indefinite"/></circle>
    </g>
    <g id="flows"></g>
    <g id="fx"></g>
    <g id="labels"></g>
  </g>
  <g id="detail" opacity="0" style="display:none">
    <rect x="-400" y="-400" width="1400" height="1400" fill="#faf6ec" opacity=".97"/>
    <g id="lob"></g>
    <g id="lobFlow"></g>
    <g id="dLabels"></g>
  </g>
</svg>`;

export default function mountLiver(stage, kit, ctx) {
  const root = svg(MARKUP);
  stage.appendChild(root);
  kit.bind(root);

  const fl = root.querySelector('#flows');
  const P = (d) => el('path', { d, fill: 'none' }, fl);
  const portalP = P('M484 594 C452 520 382 470 334 422 C304 392 284 330 262 250 C254 200 250 150 250 8');
  const arteryP = P('M332 594 C332 520 322 450 312 378 C300 320 272 260 252 200 L250 8');
  const bileP = P('M200 250 C240 320 270 350 285 372 C280 420 290 470 300 524 C320 540 360 548 392 540');
  const gallP = P('M200 250 C240 320 270 350 285 380 C276 398 252 388 236 366 C222 384 218 410 226 430');
  const ivcP = P('M250 594 L250 8');
  const fPortal = flow(fl, portalP, { n: 10, r: 7, fill: '#b48cff', stroke: '#4b237a', dur: 6 });
  const fArt = flow(fl, arteryP, { n: 7, r: 6, fill: '#ff4d64', stroke: '#7d0a1d', dur: 5 });
  const fBile = flow(fl, bileP, { n: 7, r: 5.5, fill: '#9be36f', stroke: '#2e6a1f', dur: 6 });
  const fGall = flow(fl, gallP, { n: 4, r: 5.5, fill: '#9be36f', stroke: '#2e6a1f', dur: 5 });
  const fIvc = flow(fl, ivcP, { n: 12, r: 7, fill: '#6f8dff', stroke: '#1c2e86', dur: 6 });
  let bileBoost = 1;

  // labels
  const lab = root.querySelector('#labels');
  const dLab = root.querySelector('#dLabels');
  function paintLabels() {
    lab.innerHTML = '';
    label(lab, { x: 120, y: 300, tx: 70, ty: 430, text: kit.name('rlobe'), size: 20 });
    label(lab, { x: 460, y: 190, tx: 480, ty: 90, text: kit.name('llobe'), size: 20 });
    label(lab, { x: 220, y: 430, tx: 110, ty: 480, text: kit.name('gall'), size: 20 });
    label(lab, { x: 250, y: 40, tx: 140, ty: 40, text: kit.name('ivc'), size: 20 });
    label(lab, { x: 430, y: 520, tx: 520, ty: 470, text: kit.name('portal'), size: 18 });
    label(lab, { x: 330, y: 560, tx: 420, ty: 590, text: kit.name('artery'), size: 18 });
    label(lab, { x: 292, y: 480, tx: 170, ty: 590, text: kit.name('duct'), size: 18 });
    dLab.innerHTML = '';
    label(dLab, { x: 300, y: 300, tx: 300, ty: 40, text: lang3('Central vein', 'కేంద్ర సిర', 'केंद्रीय शिरा'), size: 24 });
    label(dLab, { x: 470, y: 200, tx: 540, ty: 120, text: lang3('Portal triad', 'పోర్టల్ త్రయం', 'पोर्टल त्रय'), size: 22 });
    label(dLab, { x: 230, y: 380, tx: 140, ty: 560, text: lang3('Liver cells', 'కాలేయ కణాలు', 'लिवर कोशिकाएँ'), size: 22 });
  }
  const lang3 = (en, te, hi) => L({ en, te, hi });
  paintLabels();

  /* ----- Liver jobs ----- */
  const fx = root.querySelector('#fx');
  const glyco = root.querySelector('#glyco');
  let glycoCount = 0;
  function travel(path, node, dur, from = 0, to = 1) {
    const len = path.getTotalLength();
    const st = { u: from };
    return gsap.to(st, {
      u: to,
      duration: dur,
      ease: 'none',
      onUpdate: () => {
        const p = path.getPointAtLength(st.u * len);
        node.setAttribute('transform', `translate(${p.x},${p.y})`);
      },
    });
  }
  const token = (txt, fill, r = 12) => {
    const g = el('g', {}, fx);
    el('circle', { r, fill, stroke: '#0008', 'stroke-width': 2 }, g);
    const tx = el('text', { 'text-anchor': 'middle', dy: r * 0.38, 'font-size': r * 1.1 }, g);
    tx.textContent = txt;
    return g;
  };
  function runJob(key) {
    sfx('pop');
    kit.paintCard(`<b>${L(JOBS[key].name)}</b><p>${L(JOBS[key].text)}</p>`);
    if (key === 'clean') {
      for (let i = 0; i < 5; i++) {
        const tk = token('✕', '#7a4fb0', 13);
        const tl = gsap.timeline({ delay: i * 0.35 });
        tl.add(travel(portalP, tk, 2.2, 0, 0.62));
        tl.add(() => {
          sfx('zap');
          tk.querySelector('circle').setAttribute('fill', '#9be36f');
          tk.querySelector('text').textContent = '✓';
        });
        tl.to(tk, { scale: 1.6, duration: 0.15, yoyo: true, repeat: 1, transformOrigin: 'center' });
        tl.add(travel(bileP, tk, 2.2, 0.15, 1));
        tl.to(tk, { opacity: 0, duration: 0.3, onComplete: () => tk.remove() });
      }
    } else if (key === 'bile') {
      bileBoost = 4;
      const gall = root.querySelector('#gall');
      gsap.fromTo(gall, { scale: 1 }, { scale: 0.78, duration: 0.4, yoyo: true, repeat: 5, transformOrigin: '50% 30%', ease: 'sine.inOut' });
      for (let i = 0; i < 6; i++) {
        const fat = token('', '#ffd36e', 16);
        fat.setAttribute('transform', `translate(${330 + i * 22},${548 + (i % 2) * 8})`);
        gsap.to(fat, { scale: 0.3, opacity: 0, delay: 1 + i * 0.25, duration: 0.8, transformOrigin: 'center', onComplete: () => fat.remove() });
      }
      setTimeout(() => (bileBoost = 1), 4000);
    } else if (key === 'sugar') {
      for (let i = 0; i < 6; i++) {
        const g = token('', '#ffe9a8', 10);
        gsap.timeline({ delay: i * 0.3 }).add(travel(portalP, g, 1.8, 0, 0.55)).add(() => {
          g.remove();
          const n = glycoCount++;
          const x = 110 + (n % 12) * 15;
          const y = 190 + Math.floor(n / 12) * 15 + (n % 2) * 4;
          const hx = el('path', { d: `M${x - 6} ${y} l3 -5h6l3 5-3 5h-6Z`, fill: '#ffe9a8', stroke: '#c79a2a', 'stroke-width': 1 }, glyco);
          gsap.from(hx, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' });
          if (glycoCount > 60) {
            glyco.innerHTML = '';
            glycoCount = 0;
          }
        });
      }
    } else if (key === 'protein') {
      for (let i = 0; i < 6; i++) {
        const g = token('', '#ffffff', 9);
        const tl = gsap.timeline({ delay: i * 0.3 });
        tl.add(travel(ivcP, g, 1.6, 0.55, 1));
        tl.to(g, { opacity: 0, duration: 0.2, onComplete: () => g.remove() });
      }
    }
  }
  const jobBtns = Object.keys(JOBS).map((k) => {
    const b = document.createElement('button');
    b.className = 'btn ghost';
    b.dataset.k = k;
    b.onclick = () => runJob(k);
    return b;
  });
  const btnZoom = document.createElement('button');
  btnZoom.className = 'btn';
  
  ctx.ctrl.append(...jobBtns, btnZoom);
  const paintCtrl = () => {
    jobBtns.forEach((b) => (b.innerHTML = `${icon(JOBS[b.dataset.k].icon)}<span>${L(JOBS[b.dataset.k].name)}</span>`));
    btnZoom.textContent = zoomed ? ctx.t('zoomOut') : ctx.t('zoomIn');
  };

  /* ----- Lobule zoom ----- */
  const detail = root.querySelector('#detail');
  const lob = root.querySelector('#lob');
  const lobFlow = root.querySelector('#lobFlow');
  const C = [300, 300];
  const R = 210;
  const corners = Array.from({ length: 6 }, (_, i) => [C[0] + Math.cos((i / 6) * Math.PI * 2 - Math.PI / 2) * R, C[1] + Math.sin((i / 6) * Math.PI * 2 - Math.PI / 2) * R]);
  el('path', { d: 'M' + corners.map((p) => p.join(' ')).join(' L') + 'Z', fill: '#7a2e1c', stroke: '#ffb08f', 'stroke-width': 3 }, lob);
  const lobPaths = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const ex = C[0] + Math.cos(a) * R * 0.9, ey = C[1] + Math.sin(a) * R * 0.9;
    for (let k = 1; k < 7; k++) {
      const x = C[0] + (ex - C[0]) * (k / 7);
      const y = C[1] + (ey - C[1]) * (k / 7);
      el('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 5, fill: '#c46a4a', stroke: '#ffb08f', 'stroke-opacity': 0.4, transform: `rotate(${(a * 180) / Math.PI} ${x} ${y})` }, lob);
    }
    lobPaths.push(el('path', { d: `M${ex} ${ey} L${C[0]} ${C[1]}` }, lobFlow));
  }
  corners.forEach(([x, y]) => {
    el('circle', { cx: x - 10, cy: y, r: 9, fill: '#ff3355' }, lob);
    el('circle', { cx: x + 10, cy: y, r: 11, fill: '#9a5cff' }, lob);
    el('circle', { cx: x, cy: y + 14, r: 7, fill: '#8fd66a' }, lob);
  });
  el('circle', { cx: C[0], cy: C[1], r: 26, fill: '#3d63d8', stroke: '#a8bcff', 'stroke-width': 3 }, lob);
  const fLobBlood = lobPaths.map((p, i) => flow(lobFlow, p, { n: 3, r: 6, fill: i % 2 ? '#ff4d64' : '#b48cff', stroke: '#0006', dur: 3.2 }));
  const fLobBile = lobPaths.filter((_, i) => i % 2 === 0).map((p) => flow(lobFlow, p, { n: 2, r: 5, fill: '#9be36f', stroke: '#2e6a1f', dur: 3.2 }));

  let zoomed = false;
  async function setZoom(on) {
    zoomed = on;
    sfx('whoosh');
    paintCtrl();
    if (on) {
      detail.style.display = '';
      await zoomTo(root, [130, 212, 60, 60], 0.9);
      root.setAttribute('viewBox', '0 0 600 600');
      gsap.fromTo(detail, { opacity: 0 }, { opacity: 1, duration: 0.5 });
      gsap.from(lob, { scale: 0.4, rotate: -30, transformOrigin: '300px 300px', duration: 0.9, ease: 'back.out(1.4)' });
      kit.show('lobule', { silent: true });
    } else {
      await gsap.to(detail, { opacity: 0, duration: 0.35 });
      detail.style.display = 'none';
      root.setAttribute('viewBox', '130 212 60 60');
      await zoomTo(root, [0, 0, 600, 600], 0.9);
    }
  }
  btnZoom.onclick = () => setZoom(!zoomed);
  kit.onShow((id) => {
    if (id === 'lobule' && !zoomed) setZoom(true);
    else if (id && id !== 'lobule' && zoomed) setZoom(false);
  });
  paintCtrl();

  const stop = loop((dt) => {
    fPortal.step(dt);
    fArt.step(dt);
    fIvc.step(dt);
    fBile.step(dt, bileBoost);
    fGall.step(dt, bileBoost > 1 ? 0 : 1);
    if (zoomed) {
      fLobBlood.forEach((f) => f.step(dt, 1));
      fLobBile.forEach((f) => f.step(dt, -1));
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
