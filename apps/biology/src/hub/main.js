import '../shared/base.css';
import './hub.css';
import { gsap } from 'gsap';
import { makeT, applyI18n, toggleLang, onLang, lang, nextLangName } from '../shared/i18n.js';
import { sfx, soundOn, setSound } from '../shared/sound.js';
import { xpChip, getProgress, BADGES, showBadges } from '../shared/xp.js';
import { toast, reduceMotion } from '../shared/fx.js';
import { registerSW, saveOffline, isOfflineSaved, markOfflineSaved, warmCache, prefetchModels, prefetchPage } from '../shared/pwa.js';
import { icon, fillIcons, palm, bird, hut, studentShape, paperGrain, sunReveal, sunOpen } from '../shared/ink.js';

registerSW();
warmCache();
gsap.ticker.lagSmoothing(0);
paperGrain({ animated: true });

const t = makeT({
  en: {
    brand: 'Bio Explorer',
    note: 'A biology journey for young explorers',
    title: 'Life is a <em>living landscape</em>',
    sub: 'Your heart is a sun. Your lungs are trees. Your blood is a river. Come and explore the land inside you.',
    begin: 'Begin the journey',
    hint: 'or touch the sun',
    choose: 'Choose a world',
    w1: 'The red river',
    w1k: 'Blood groups',
    w1d: 'Meet the red cells, mix blood in the lab, save patients at the blood bank and discover why your blood is A, B, AB or O.',
    w2: 'The living land',
    w2k: 'Human body · four organs',
    w2d: 'Walk through the heart, lungs, liver and kidneys in 3D, ride a blood cell between them, and step inside each one.',
    enter: 'Enter',
    n1: 'heart = sun',
    n2: 'lungs = trees',
    n3: 'liver = hill',
    n4: 'kidneys = lakes',
    offline: 'Save for offline',
    saving: 'Saving… {p}%',
    saved: 'Saved. It now works without internet.',
    savedBtn: 'Saved for offline',
    noOffline: 'Offline saving is not available here.',
    badges: 'My badges',
    // aria-labels and picture descriptions (no Telugu yet: it falls back to these)
    aBrand: 'Bio Explorer',
    aSound: 'Sound',
    aBack: 'Back',
    alt1: 'Red blood cells',
    alt2: 'Heart, lungs, liver and kidneys',
  },
  te: {
    brand: 'బయో ఎక్స్‌ప్లోరర్',
    note: 'చిన్నారి అన్వేషకుల జీవశాస్త్ర ప్రయాణం',
    title: 'జీవం ఒక <em>సజీవ భూగోళం</em>',
    sub: 'మీ గుండె ఒక సూర్యుడు. మీ ఊపిరితిత్తులు చెట్లు. మీ రక్తం ఒక నది. రండి, మీ లోపలి భూమిని అన్వేషిద్దాం.',
    begin: 'ప్రయాణం మొదలుపెట్టండి',
    hint: 'లేదా సూర్యుడిని తాకండి',
    choose: 'ఒక లోకాన్ని ఎంచుకోండి',
    w1: 'ఎర్రని నది',
    w1k: 'రక్త వర్గాలు',
    w1d: 'ఎర్ర కణాలను కలవండి, ల్యాబ్‌లో రక్తం కలపండి, బ్లడ్ బ్యాంక్‌లో రోగులను కాపాడండి, మీ రక్తం A, B, AB లేదా O ఎందుకో తెలుసుకోండి.',
    w2: 'సజీవ భూమి',
    w2k: 'మానవ శరీరం · నాలుగు అవయవాలు',
    w2d: 'గుండె, ఊపిరితిత్తులు, కాలేయం, మూత్రపిండాలను 3D లో చూడండి, రక్త కణంపై వాటి మధ్య ప్రయాణించండి, ప్రతి దాని లోపలికి వెళ్ళండి.',
    enter: 'లోపలికి',
    n1: 'గుండె = సూర్యుడు',
    n2: 'ఊపిరితిత్తులు = చెట్లు',
    n3: 'కాలేయం = కొండ',
    n4: 'మూత్రపిండాలు = సరస్సులు',
    offline: 'ఆఫ్‌లైన్ కోసం సేవ్ చేయండి',
    saving: 'సేవ్ అవుతోంది… {p}%',
    saved: 'సేవ్ అయింది. ఇప్పుడు ఇంటర్నెట్ లేకున్నా పనిచేస్తుంది.',
    savedBtn: 'ఆఫ్‌లైన్‌కు సేవ్ అయింది',
    noOffline: 'ఇక్కడ ఆఫ్‌లైన్ సేవ్ అందుబాటులో లేదు.',
    badges: 'నా బ్యాడ్జీలు',
  },
  hi: {
    brand: 'बायो एक्सप्लोरर',
    note: 'नन्हे खोजियों के लिए जीव विज्ञान की यात्रा',
    title: 'जीवन एक <em>जीती-जागती धरती</em> है',
    sub: 'आपका दिल एक सूरज है। आपके फेफड़े पेड़ हैं। आपका खून एक नदी है। आइए, अपने अंदर की धरती को देखिए।',
    begin: 'यात्रा शुरू कीजिए',
    hint: 'या सूरज को छुइए',
    choose: 'एक दुनिया चुनिए',
    w1: 'लाल नदी',
    w1k: 'ब्लड ग्रुप',
    w1d: 'रेड सेल से मिलिए, लैब में खून मिलाइए, ब्लड बैंक में मरीज़ों को बचाइए और जानिए कि आपका खून A, B, AB या O क्यों है।',
    w2: 'जीती-जागती धरती',
    w2k: 'मानव शरीर · चार अंग',
    w2d: 'दिल, फेफड़े, लिवर और किडनी को 3D में देखिए, ब्लड सेल पर बैठकर इनके बीच सफ़र कीजिए, और हर एक के अंदर जाइए।',
    enter: 'अंदर चलिए',
    n1: 'दिल = सूरज',
    n2: 'फेफड़े = पेड़',
    n3: 'लिवर = पहाड़ी',
    n4: 'किडनी = झीलें',
    offline: 'ऑफ़लाइन के लिए सेव कीजिए',
    saving: 'सेव हो रहा है… {p}%',
    saved: 'सेव हो गया। अब यह बिना इंटरनेट के चलेगा।',
    savedBtn: 'ऑफ़लाइन के लिए सेव है',
    noOffline: 'यहाँ ऑफ़लाइन सेव नहीं हो सकता।',
    badges: 'मेरे बैज',
    aBrand: 'बायो एक्सप्लोरर',
    aSound: 'आवाज़',
    aBack: 'वापस',
    alt1: 'रेड ब्लड सेल',
    alt2: 'दिल, फेफड़े, लिवर और किडनी',
  },
});

const $ = (s) => document.querySelector(s);
$('#topActions').prepend(xpChip());

/* =================== The poster illustration =================== */
const SUN = { x: 470, y: 296, r: 196 };
function buildHero() {
  const S = (x) => x + 110; // student offset x
  $('#heroSvg').innerHTML = `
  <defs>
    <clipPath id="studentClip">${studentShape('#000')}</clipPath>
    <clipPath id="aboveWater"><rect x="0" y="0" width="760" height="572"/></clipPath>
    <linearGradient id="landFade" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#fff"/></linearGradient>
    <mask id="landMask"><rect x="0" y="110" width="440" height="410" fill="url(#landFade)"/></mask>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf6ec"/><stop offset="1" stop-color="#f7c9ae"/></linearGradient>
  </defs>
  <g clip-path="url(#aboveWater)"><g id="sunRise"><circle id="sunDisc" cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r}" fill="var(--sun)"/></g></g>
  <g id="sunWater" fill="var(--sun)">${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="rip" x="${SUN.x - 150 + i * 14}" y="${586 + i * 9}" width="${300 - i * 28}" height="4" rx="2" opacity="${0.75 - i * 0.1}"/>`).join('')}</g>
  <path id="horizon" d="M10 572 H750" stroke="var(--ink)" stroke-width="2"/>
  <g id="water" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round" opacity=".45">${[0, 1, 2, 3, 4].map((i) => `<path class="wave" d="M${40 + i * 120} ${590 + (i % 3) * 14} h${50 + (i % 2) * 30}"/>`).join('')}</g>
  ${hut(70, 572, 0.62)}
  <g id="palms">${palm({ x: 652, y: 572, h: 452, lean: -0.07, fronds: 12, s: 1 })}${palm({ x: 712, y: 572, h: 330, lean: 0.15, fronds: 10, s: 0.82 })}</g>
  <g id="student" transform="translate(110 52)">
    ${studentShape('var(--ink)')}
    <g clip-path="url(#studentClip)" mask="url(#landMask)">
      <rect x="0" y="110" width="440" height="410" fill="url(#sky)"/>
      <circle cx="236" cy="440" r="40" fill="var(--sun)"/>
      <path d="M0 474 C60 446 120 456 170 470 C230 444 300 438 360 462 C400 454 430 462 440 468 V520 H0Z" fill="#2f4a36"/>
      <path d="M0 494 C80 478 160 488 240 498 C300 492 380 482 440 492 V520 H0Z" fill="var(--ink)"/>
      <path d="M96 520 C150 508 196 504 220 496 C246 488 292 486 304 492" stroke="var(--sun)" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${palm({ x: 318, y: 492, h: 92, lean: 0.12, fronds: 9, s: 0.3 })}${palm({ x: 350, y: 496, h: 70, lean: -0.1, fronds: 8, s: 0.25 })}
      ${bird(190, 412, 0.4)}${bird(214, 398, 0.3)}
    </g>
  </g>
  <g id="dust"></g>
  <g id="birds">${bird(S(230), 130, 0.95)}${bird(S(290), 96, 0.7)}${bird(S(170), 110, 0.6)}${bird(S(330), 64, 0.5)}</g>`;
}

/* ---------- Living poster: sun beat, palm sway, birds, dust, water ---------- */
let dustRun = null;
function animateHero() {
  const svg = $('#heroSvg');
  const sun = svg.querySelector('#sunDisc');
  // the sun beats like a heart (lub-dub)
  gsap.timeline({ repeat: -1, repeatDelay: 0.55 })
    .to(sun, { attr: { r: SUN.r * 1.025 }, duration: 0.12, ease: 'power2.out' })
    .to(sun, { attr: { r: SUN.r }, duration: 0.18, ease: 'power2.in' })
    .to(sun, { attr: { r: SUN.r * 1.014 }, duration: 0.1, ease: 'power2.out' })
    .to(sun, { attr: { r: SUN.r }, duration: 0.3, ease: 'sine.inOut' });
  svg.querySelectorAll('#palms > .palm').forEach((p, i) => {
    gsap.to(p, { rotation: i ? 1.6 : -1.3, svgOrigin: `${p.dataset.ox} ${p.dataset.oy}`, duration: 3.2 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    const c = p.querySelector('.crown');
    gsap.to(c, { rotation: i ? -3.5 : 3, svgOrigin: `${c.dataset.tx} ${c.dataset.ty}`, duration: 2.1 + i * 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  svg.querySelectorAll('#birds .bird').forEach((b, i) => {
    const tr = b.getAttribute('transform');
    const m = /translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/.exec(tr);
    const [x, y, s] = m.slice(1).map(Number);
    const dir = i % 2 ? 1 : -1;
    const o = { k: 0 };
    gsap.to(o, {
      k: 1,
      duration: 9 + i * 2.5,
      repeat: -1,
      ease: 'none',
      delay: -i * 2.2,
      onUpdate: () => {
        const k = o.k;
        const bx = x + dir * k * 260 + Math.sin(k * 9) * 8;
        const by = y - k * 120 + Math.sin(k * 14 + i) * 6;
        b.setAttribute('transform', `translate(${bx} ${by}) scale(${s * (1 - k * 0.4)})`);
        b.setAttribute('opacity', Math.min(1, k * 6, (1 - k) * 4));
      },
    });
  });
  svg.querySelectorAll('.rip').forEach((r, i) => gsap.to(r, { scaleX: 0.82, transformOrigin: '50% 50%', duration: 1.4 + i * 0.2, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  svg.querySelectorAll('.wave').forEach((w, i) => gsap.to(w, { x: i % 2 ? 18 : -18, duration: 3 + i * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }));

  // ink fragments drifting off the back of the student's head (the double-exposure edge)
  const dust = svg.querySelector('#dust');
  const N = reduceMotion ? 0 : 34;
  const P = [];
  const spawn = (p, fresh) => {
    p.x = 150 + Math.random() * 60;
    p.y = 170 + Math.random() * 170;
    p.vx = -18 - Math.random() * 40;
    p.vy = -8 - Math.random() * 22;
    p.r = Math.random() * 360;
    p.life = fresh ? Math.random() * 4 : 0;
    p.max = 3 + Math.random() * 3;
  };
  for (let i = 0; i < N; i++) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const sz = 3 + Math.random() * 6;
    el.setAttribute('d', i % 3 ? `M0 ${-sz} L${sz} ${sz} L${-sz} ${sz * 0.6}Z` : `M${-sz} ${-sz}h${sz * 1.6}v${sz * 1.3}h${-sz * 1.6}Z`);
    el.setAttribute('fill', i % 7 === 0 ? 'var(--sun)' : 'var(--ink)');
    dust.appendChild(el);
    const p = { el };
    spawn(p, true);
    P.push(p);
  }
  let last = performance.now();
  const tick = (now) => {
    if ($('#hero').hidden || document.hidden) {
      last = now;
      dustRun = requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const p of P) {
      p.life += dt;
      if (p.life > p.max) spawn(p, false);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 40 * dt;
      const k = p.life / p.max;
      p.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(0)}) scale(${(1 - k * 0.6).toFixed(2)})`);
      p.el.setAttribute('opacity', Math.min(1, k * 5, (1 - k) * 1.5).toFixed(2));
    }
    dustRun = requestAnimationFrame(tick);
  };
  if (N) dustRun = requestAnimationFrame(tick);
}

function heroEntrance() {
  if (reduceMotion) return;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  const hz = $('#horizon');
  tl.fromTo(hz, { attr: { 'stroke-dasharray': '740 740', 'stroke-dashoffset': 740 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 1.1, ease: 'power2.inOut' }, 0)
    .from('#sunRise', { y: 330, duration: 1.6, ease: 'power3.out' }, 0.2)
    .from('#sunWater', { opacity: 0, duration: 1 }, 0.9)
    .from('#palms > .palm', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.2, stagger: 0.15, ease: 'back.out(1.3)' }, 0.5)
    .from('#student', { y: 80, opacity: 0, duration: 1.2 }, 0.6)
    .from('#birds', { opacity: 0, duration: 1 }, 1.3)
    .from('.hero-note', { y: 18, opacity: 0, duration: 0.7 }, 0.3)
    .from('#heroTitle .w', { yPercent: 70, opacity: 0, filter: 'blur(10px)', duration: 1, stagger: 0.09, ease: 'power4.out', clearProps: 'filter' }, 0.45)
    .from('.hero-sub, .hero-cta', { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.9);
}

/* =================== Two worlds artwork =================== */
function buildWorlds() {
  // real renders of the 3D models (public/thumbs)
  const art = (id, src) => {
    const box = document.getElementById(id).parentElement;
    box.innerHTML = `<span class="world-disc" aria-hidden="true"></span><img src="${src}" alt="" width="900" height="900" decoding="async">`;
  };
  art('artBlood', import.meta.env.BASE_URL + 'thumbs/cells.webp');
  art('artBody', import.meta.env.BASE_URL + 'thumbs/body.webp');
}
function paintNotes() {}

/* =================== Expanding world panels =================== */
const worlds = [...document.querySelectorAll('.world')];
function activate(w) {
  if (w.classList.contains('active')) return;
  worlds.forEach((x) => x.classList.toggle('active', x === w));
  sfx('tap');
  // start fetching the chosen world before the student taps Enter
  prefetchPage(w.dataset.world === 'anatomy' ? import.meta.env.BASE_URL + 'anatomy/' : import.meta.env.BASE_URL + 'blood/');
  if (w.dataset.world === 'anatomy') prefetchModels();
}
worlds.forEach((w) => {
  w.addEventListener('click', (e) => {
    if (!w.classList.contains('active')) {
      e.preventDefault();
      activate(w);
    }
  });
  if (matchMedia('(hover:hover)').matches) w.addEventListener('mouseenter', () => activate(w));
  w.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !w.classList.contains('active')) activate(w);
  });
});
document.querySelectorAll('[data-enter]').forEach((a) =>
  a.addEventListener('click', async (e) => {
    e.preventDefault();
    sfx('whoosh');
    const r = a.getBoundingClientRect();
    const color = getComputedStyle(a.closest('.world')).getPropertyValue('--c');
    sunReveal(r.left + r.width / 2, r.top + r.height / 2, color, 0.22);
    try {
      sessionStorage.setItem('bio-arrive', color.trim());
    } catch (_) {}
    setTimeout(() => (location.href = a.getAttribute('href')), 60);
  })
);
worlds[0].classList.add('active');

/* =================== Stage switching =================== */
function showWorlds(animate) {
  $('#hero').hidden = true;
  gsap.getTweensOf('#heroSvg *').forEach((tw) => tw.pause());
  $('#worlds').hidden = false;
  window.scrollTo(0, 0);
  if (animate) {
    sunOpen('var(--sun)', 0.3);
    // fromTo with explicit end values: a from() started mid-way (back, then begin again) would keep the tilt for good
    if (!reduceMotion) {
      gsap.killTweensOf('.world');
      gsap.fromTo('.world', { y: 40, rotate: (i) => (i ? 2 : -2), opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out', delay: 0.15, clearProps: 'transform,opacity' });
    }
  }
}
function showHero() {
  $('#worlds').hidden = true;
  $('#hero').hidden = false;
  gsap.getTweensOf('#heroSvg *').forEach((tw) => tw.resume());
}
async function begin(x, y) {
  sfx('whoosh');
  prefetchPage(import.meta.env.BASE_URL + 'blood/');
  prefetchPage(import.meta.env.BASE_URL + 'anatomy/');
  await sunReveal(x, y, 'var(--sun)', 0.2);
  history.pushState({ w: 1 }, '', '#worlds');
  pushedWorlds = true;
  showWorlds(true);
  document.querySelectorAll('.sun-reveal').forEach((e, i, all) => i < all.length - 1 && e.remove());
  setTimeout(() => document.querySelectorAll('.sun-reveal').forEach((e) => e.remove()), 380);
}
$('#beginBtn').onclick = () => {
  const s = $('#sunDisc').getBoundingClientRect();
  begin(s.left + s.width / 2, s.top + s.height / 2);
};
$('#heroSvg').addEventListener('click', (e) => {
  if (e.target.id === 'sunDisc') begin(e.clientX, e.clientY);
});
let pushedWorlds = false;
$('#worldsBack').onclick = () => {
  sfx('tap');
  if (pushedWorlds) return history.back();
  history.replaceState(null, '', location.pathname);
  showHero();
  heroEntrance();
};
addEventListener('popstate', () => (location.hash === '#worlds' ? showWorlds(false) : showHero()));

/* =================== Language, sound, progress =================== */
function paint() {
  applyI18n(document, t);
  document.querySelectorAll('.world-art img').forEach((img, i) => (img.alt = t('alt' + (i + 1))));
  $('#heroTitle').innerHTML = t('title')
    .split(/(<em>.*?<\/em>)/)
    .flatMap((part) => (part.startsWith('<em>') ? [part.replace('<em>', '<em class="w">')] : part.split(' ').filter(Boolean).map((w) => `<span class="w">${w}</span>`)))
    .join(' ');
  $('#langBtn').textContent = nextLangName();
  $('#soundBtn').innerHTML = icon(soundOn() ? 'sound' : 'mute');
  document.title = t('brand') + ' – ZPHS Gurajanapalli';
  const p = getProgress();
  $('#progress').innerHTML =
    Object.entries(BADGES)
      .map(([id, b]) => `<span class="mini-badge ${p.badges.includes(id) ? '' : 'off'}" title="${b[lang]}">${icon(b.icon)}</span>`)
      .join('') + `<button class="btn ghost" id="badgesBtn" style="min-height:40px">${t('badges')}</button>`;
  $('#badgesBtn').onclick = showBadges;
  if (isOfflineSaved(lang)) $('#offlineBtn span:last-child').textContent = t('savedBtn');
  fillIcons();
  paintNotes();
}
onLang(paint);
$('#langBtn').onclick = () => {
  sfx('tap');
  toggleLang();
};
$('#soundBtn').onclick = () => {
  setSound(!soundOn());
  sfx('tap');
  paint();
};
$('#offlineBtn').onclick = async () => {
  const label = $('#offlineBtn span:last-child');
  const c = lang; // the language being saved, even if the student switches during the download
  try {
    await saveOffline((d, n) => (label.textContent = t('saving', { p: Math.round((d / n) * 100) })), c);
    markOfflineSaved(c);
    label.textContent = t('savedBtn');
    toast(t('saved'), { kind: 'good', ms: 3500 });
    sfx('good');
  } catch (_) {
    toast(t('noOffline'), { kind: 'bad' });
    label.textContent = t('offline');
  }
};

buildHero();
buildWorlds();
paint();
animateHero();
if (location.hash === '#worlds') showWorlds(false);
else heroEntrance();
void dustRun;
