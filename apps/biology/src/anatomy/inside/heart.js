// Inside the heart: a living cut-away with four chambers, valves and blood flow.
import { svg, el, loop, flow, label, seg } from './kit.js';
import { L, lang } from '../../shared/i18n.js';
import { sfx, soundOn, narrate, isSpeaking } from '../../shared/sound.js';

const STORY = [
  { p: 'vc', en: 'Used blood from the body comes back through the two vena cavas.', te: 'శరీరం నుండి వాడిన రక్తం రెండు మహాసిరల ద్వారా తిరిగి వస్తుంది.', hi: 'शरीर से इस्तेमाल हो चुका खून दो महाशिराओं (वेना केवा) से वापस आता है।' },
  { p: 'ra', en: 'It fills the right atrium, the top-right room of the heart.', te: 'అది గుండె కుడి పై గది అయిన కుడి కర్ణికను నింపుతుంది.', hi: 'यह दाएँ अलिंद को भरता है, जो दिल का ऊपर दाईं तरफ़ वाला कमरा है।' },
  { p: 'valve', en: 'A valve opens like a door and the blood drops into the right ventricle.', te: 'ఒక కవాటం తలుపులా తెరుచుకుని, రక్తం కుడి జఠరికలోకి దిగుతుంది.', hi: 'एक वाल्व दरवाज़े की तरह खुलता है और खून दाएँ निलय में उतर जाता है।' },
  { p: 'pa', en: 'The right ventricle squeezes. Blood goes up the pulmonary artery to the lungs to get oxygen.', te: 'కుడి జఠరిక సంకోచిస్తుంది. రక్తం పుపుస ధమని ద్వారా ఆక్సిజన్ కోసం ఊపిరితిత్తులకు వెళ్తుంది.', hi: 'दायाँ निलय सिकुड़ता है। खून पल्मोनरी धमनी से होकर ऑक्सीजन लेने फेफड़ों में जाता है।' },
  { p: 'pv', en: 'Fresh red blood returns from the lungs through the pulmonary veins.', te: 'తాజా ఎర్రని రక్తం పుపుస సిరల ద్వారా ఊపిరితిత్తుల నుండి తిరిగి వస్తుంది.', hi: 'ताज़ा लाल खून पल्मोनरी शिराओं से होकर फेफड़ों से लौटता है।' },
  { p: 'la', en: 'It fills the left atrium.', te: 'అది ఎడమ కర్ణికను నింపుతుంది.', hi: 'यह बाएँ अलिंद को भरता है।' },
  { p: 'lv', en: 'Then it drops into the strong left ventricle, which has the thickest wall.', te: 'తర్వాత అత్యంత మందమైన గోడ ఉన్న బలమైన ఎడమ జఠరికలోకి దిగుతుంది.', hi: 'फिर यह ताकतवर बाएँ निलय में उतरता है, जिसकी दीवार सबसे मोटी है।' },
  { p: 'aorta', en: 'The left ventricle squeezes hard and pushes the blood into the aorta, out to the whole body!', te: 'ఎడమ జఠరిక బలంగా సంకోచించి, రక్తాన్ని మహాధమనిలోకి, శరీరమంతటికీ నెడుతుంది!', hi: 'बायाँ निलय ज़ोर से सिकुड़ता है और खून को महाधमनी में, और वहाँ से पूरे शरीर में धकेलता है!' },
];

const MARKUP = `
<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" role="img">
  <defs>
    <linearGradient id="hMus" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9475a"/><stop offset=".6" stop-color="#a4243a"/><stop offset="1" stop-color="#6d1224"/></linearGradient>
    <radialGradient id="hBlue" cx=".4" cy=".35"><stop offset="0" stop-color="#7ea2ff"/><stop offset="1" stop-color="#2c4cb8"/></radialGradient>
    <radialGradient id="hRed" cx=".4" cy=".35"><stop offset="0" stop-color="#ff7b8c"/><stop offset="1" stop-color="#c8102e"/></radialGradient>
    <linearGradient id="vBlue" x1="0" x2="1"><stop offset="0" stop-color="#2a47b0"/><stop offset=".5" stop-color="#6f95ff"/><stop offset="1" stop-color="#2a47b0"/></linearGradient>
    <linearGradient id="vRed" x1="0" x2="1"><stop offset="0" stop-color="#a50f28"/><stop offset=".5" stop-color="#ff5a70"/><stop offset="1" stop-color="#a50f28"/></linearGradient>
    <radialGradient id="hGlow"><stop offset="0" stop-color="#ff3355" stop-opacity=".5"/><stop offset=".6" stop-color="#ff3355" stop-opacity=".15"/><stop offset="1" stop-color="#ff3355" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="320" cy="360" rx="230" ry="210" fill="url(#hGlow)"/>
  <g id="vessels" fill="none" stroke-linecap="round">
    <g data-part="aorta">
      <path d="M352 318 C350 250 342 175 332 140 C318 90 360 52 410 62 C455 66 505 95 505 160 L505 300" stroke="#7d0a1d" stroke-width="46"/>
      <path d="M352 318 C350 250 342 175 332 140 C318 90 360 52 410 62 C455 66 505 95 505 160 L505 300" stroke="url(#hRed)" stroke-width="38"/>
      <path d="M372 66 L366 14 M410 60 L414 8 M450 72 L466 22" stroke="#c8102e" stroke-width="16"/>
    </g>
    <g data-part="pa">
      <path d="M296 372 C290 320 288 260 296 214 C300 190 310 176 322 170 M322 170 C280 160 200 160 104 178 M322 170 C380 176 440 180 560 176" stroke="#1d2f86" stroke-width="40"/>
      <path d="M296 372 C290 320 288 260 296 214 C300 190 310 176 322 170 M322 170 C280 160 200 160 104 178 M322 170 C380 176 440 180 560 176" stroke="#5a7cf0" stroke-width="32"/>
    </g>
    <g data-part="pv">
      <path d="M592 252 C540 252 480 256 440 262 M592 300 C540 300 480 296 440 290" stroke="#8a0b20" stroke-width="24"/>
      <path d="M592 252 C540 252 480 256 440 262 M592 300 C540 300 480 296 440 290" stroke="#ff5a70" stroke-width="17"/>
    </g>
    <g data-part="vc">
      <path d="M214 26 L214 240 M226 594 L226 352" stroke="#1d2f86" stroke-width="48"/>
      <path d="M214 26 L214 240 M226 594 L226 352" stroke="url(#vBlue)" stroke-width="40"/>
    </g>
  </g>
  <g id="heartBody">
    <path id="hOuter" d="M175 215 C140 265 140 360 185 440 C230 515 320 565 375 548 C450 520 495 440 488 345 C482 270 455 222 405 205 C365 193 335 210 305 218 C265 200 210 195 175 215Z" fill="url(#hMus)" stroke="#ff8a9a" stroke-opacity=".5" stroke-width="3"/>
    <path d="M190 300 C200 380 240 470 330 530" stroke="#ffb3be" stroke-opacity=".18" stroke-width="10" fill="none"/>
    <path class="atrium" data-part="ra" d="M190 240 C176 270 178 322 200 348 C224 370 262 356 270 324 C278 288 262 248 236 234 C222 228 202 228 190 240Z" fill="url(#hBlue)"/>
    <path class="ventricle" data-part="rv" d="M222 382 C236 364 266 360 290 368 L300 378 C304 425 302 470 330 512 C298 506 250 474 228 444 C212 422 212 400 222 382Z" fill="url(#hBlue)"/>
    <path class="atrium" data-part="la" d="M348 238 C372 222 420 226 440 248 C456 270 450 300 426 312 C400 320 366 314 352 296 C338 280 336 254 348 238Z" fill="url(#hRed)"/>
    <path class="ventricle" data-part="lv" d="M338 348 C362 334 408 336 426 356 C446 386 436 444 408 482 C390 506 366 516 352 512 C346 480 332 420 332 382Z" fill="url(#hRed)"/>
    <path data-part="septum" d="M316 330 C322 400 328 460 344 518" stroke="#6a1020" stroke-width="20" fill="none" stroke-linecap="round"/>
    <g id="valves" data-part="valve" stroke="#fff4d6" stroke-width="7" stroke-linecap="round"></g>
  </g>
  <g id="flows"></g>
  <g id="labels"></g>
</svg>`;

// Hinge points of each valve; AV valves open downwards, the others open upwards.
const VALVES = [
  { l: [224, 360], r: [270, 356], dir: 1, av: true },
  { l: [360, 326], r: [414, 326], dir: 1, av: true },
  { l: [280, 304], r: [312, 304], dir: -1, av: false },
  { l: [338, 322], r: [366, 322], dir: -1, av: false },
];

export default function mountHeart(stage, kit, ctx) {
  const root = svg(MARKUP);
  stage.appendChild(root);
  kit.bind(root);

  // valves
  const vg = root.querySelector('#valves');
  const leaflets = [];
  for (const v of VALVES) {
    const mid = [(v.l[0] + v.r[0]) / 2, (v.l[1] + v.r[1]) / 2];
    for (const side of ['l', 'r']) {
      const h = v[side];
      const ln = el('line', { x1: h[0], y1: h[1], x2: mid[0], y2: mid[1] }, vg);
      leaflets.push({ ln, h, sign: side === 'l' ? 1 : -1, v });
    }
  }

  // blood flows
  const fl = root.querySelector('#flows');
  const mk = (d) => el('path', { d, fill: 'none', stroke: 'none' }, fl);
  const blueA = mk('M214 30 L214 250 C220 300 236 340 248 372 C258 410 274 440 292 430 C300 400 296 340 294 290 C292 240 296 200 322 170 C280 160 200 160 100 180');
  const blueB = mk('M226 590 L226 360 C232 352 244 360 250 378 C260 414 276 444 292 430 C300 400 296 340 294 290 C292 240 296 200 322 170 C370 176 440 180 560 176');
  const redA = mk('M590 252 C540 252 480 256 440 262 C410 280 392 310 386 340 C380 390 392 450 372 492 C352 470 344 420 346 360 C350 300 344 200 332 140 C318 90 360 52 410 62 C455 66 505 95 505 160 L505 300');
  const redB = mk('M590 300 C540 300 480 296 440 290 C412 300 394 322 388 348 C382 396 392 450 372 492 C352 470 344 420 346 360 C350 300 344 200 332 140 C318 90 360 52 410 62 C455 66 505 95 505 160 L505 300');
  const flows = [
    flow(fl, blueA, { n: 12, r: 8, fill: '#6f8dff', stroke: '#1c2e86', dur: 5 }),
    flow(fl, blueB, { n: 12, r: 8, fill: '#6f8dff', stroke: '#1c2e86', dur: 5 }),
    flow(fl, redA, { n: 13, r: 8, fill: '#ff4d64', stroke: '#7d0a1d', dur: 5 }),
    flow(fl, redB, { n: 13, r: 8, fill: '#ff4d64', stroke: '#7d0a1d', dur: 5 }),
  ];

  // labels
  const lab = root.querySelector('#labels');
  function paintLabels() {
    lab.innerHTML = '';
    label(lab, { x: 205, y: 120, tx: 120, ty: 120, text: kit.name('vc'), size: 20 });
    label(lab, { x: 420, y: 112, text: kit.name('aorta'), size: 20 });
    label(lab, { x: 160, y: 166, tx: 120, ty: 230, text: kit.name('pa'), size: 20 });
    label(lab, { x: 560, y: 300, tx: 560, ty: 345, text: kit.name('pv'), size: 20 });
    label(lab, { x: 200, y: 300, tx: 100, ty: 330, text: kit.name('ra'), size: 20 });
    label(lab, { x: 250, y: 440, tx: 140, ty: 500, text: kit.name('rv'), size: 20 });
    label(lab, { x: 396, y: 280, text: kit.name('la'), size: 18 });
    label(lab, { x: 386, y: 430, text: kit.name('lv'), size: 18 });
  }
  paintLabels();

  // controls: heart rate, sound, story
  let bpm = 72;
  let lubDub = false;
  const rateOpts = () => [
    { v: 72, label: ctx.t('beatRest') },
    { v: 100, label: ctx.t('beatWalk') },
    { v: 150, label: ctx.t('beatRun') },
  ];
  const rate = seg(rateOpts(), bpm, (v) => {
    bpm = v;
    ctx.onBeat && ctx.onBeat(v);
    paintBpm();
  });
  const bpmBox = document.createElement('span');
  bpmBox.className = 'btn ghost';
  bpmBox.style.pointerEvents = 'none';
  const paintBpm = () => (bpmBox.innerHTML = `<b style="font-variant-numeric:tabular-nums;min-width:3ch;display:inline-block">${bpm}</b><small style="font-weight:600;opacity:.75">${ctx.t('bpm')}</small>`);
  paintBpm();
  const sndBtn = document.createElement('button');
  sndBtn.className = 'btn ghost';
  const paintSnd = () => (sndBtn.textContent = L({ en: 'Lub-dub ' + (lubDub ? 'on' : 'off'), hi: 'लब-डब ' + (lubDub ? 'चालू' : 'बंद') }));
  paintSnd();
  sndBtn.onclick = () => {
    lubDub = !lubDub;
    paintSnd();
  };
  const storyBtn = document.createElement('button');
  storyBtn.className = 'btn';
  
  ctx.ctrl.append(rate, bpmBox, sndBtn, storyBtn);

  let story = -1;
  let storyTimer = 0;
  let storyAt = 0;
  const paintStory = () => (storyBtn.textContent = story >= 0 ? ctx.t('pause') : ctx.t('play'));
  function storyStep() {
    const s = STORY[story];
    kit.show(s.p, { silent: true });
    kit.paintCard(`<b>${ctx.t('steps', { n: story + 1, t: STORY.length })} · ${kit.name(s.p)}</b><p>${L(s)}</p>`);
    storyAt = performance.now();
    narrate({ ...s, clips: ['story.' + story] }, lang);
  }
  function stopStory() {
    clearInterval(storyTimer);
    story = -1;
    paintStory();
  }
  storyBtn.onclick = () => {
    sfx('tap');
    if (story >= 0) return stopStory();
    story = 0;
    storyStep();
    paintStory();
    storyTimer = setInterval(() => {
      // at least 4.2 s a step, and let the voice finish (20 s cap in case a device voice never reports its end)
      const shown = performance.now() - storyAt;
      if (shown < 4200 || (isSpeaking() && shown < 20000)) return;
      story++;
      if (story >= STORY.length) return stopStory();
      storyStep();
    }, 300);
  };
  paintStory();

  // animation
  const atria = [...root.querySelectorAll('.atrium')];
  const vents = [...root.querySelectorAll('.ventricle')];
  const outer = root.querySelector('#hOuter');
  [...atria, ...vents, outer].forEach((n) => {
    n.style.transformBox = 'fill-box';
    n.style.transformOrigin = 'center';
  });
  let ph = 0;
  let lastP = 0;
  const stop = loop((dt) => {
    ph += (dt * bpm) / 60;
    const p = ph % 1;
    const aS = p < 0.15 ? 1 - 0.08 * Math.sin((p / 0.15) * Math.PI) : 1;
    const sys = p > 0.15 && p < 0.45 ? Math.sin(((p - 0.15) / 0.3) * Math.PI) : 0;
    atria.forEach((n) => (n.style.transform = `scale(${aS})`));
    vents.forEach((n) => (n.style.transform = `scale(${1 - 0.1 * sys})`));
    outer.style.transform = `scale(${1 - 0.035 * sys})`;
    const avOpen = p < 0.15 || p > 0.5;
    const slOpen = p > 0.18 && p < 0.45;
    for (const lf of leaflets) {
      const open = lf.v.av ? avOpen : slOpen;
      const target = open ? 62 * lf.v.dir * lf.sign : 0;
      lf.a = (lf.a || 0) + (target - (lf.a || 0)) * Math.min(1, dt * 18);
      lf.ln.setAttribute('transform', `rotate(${lf.a.toFixed(1)} ${lf.h[0]} ${lf.h[1]})`);
    }
    if (lastP < 0.15 && p >= 0.15 && lubDub && soundOn()) sfx('beat');
    lastP = p;
    const speed = (bpm / 72) * (0.55 + 0.9 * sys + (p < 0.15 ? 0.3 : 0));
    flows.forEach((f) => f.step(dt, speed));
  });

  return {
    destroy() {
      stop();
      stopStory();
    },
    relang() {
      paintLabels();
      rate.relabel(rateOpts());
      paintBpm();
      paintSnd();
      paintStory();
      if (story >= 0) storyStep();
    },
  };
}
