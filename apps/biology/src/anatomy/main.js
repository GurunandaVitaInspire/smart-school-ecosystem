import '../shared/base.css';
import './anatomy.css';
import { gsap } from 'gsap';
import { makeT, applyI18n, toggleLang, onLang, lang, L, both, nextLangName } from '../shared/i18n.js';
import { sfx, soundOn, setSound, stopSpeak, narrate } from '../shared/sound.js';
import { xpChip, addXP, unlock, markSeen, getProgress } from '../shared/xp.js';
import { toast, confetti, reduceMotion, lowPower } from '../shared/fx.js';
import { registerSW, warmCache } from '../shared/pwa.js';
import { icon, fillIcons, palm, bird, hut, paperGrain, sunReveal, sunOpen } from '../shared/ink.js';
import { UI, ORGANS, ORDER, PARTS } from './data.js';
import { openInside } from './inside/index.js';
import { openQuiz, openPuzzle } from './games.js';
import { buildLands } from './lands.js';
import { voiceToggle, wireListen } from '../shared/voiceui.js';

registerSW();
warmCache();
gsap.ticker.lagSmoothing(0);
paperGrain();
const t = makeT(UI);
const $ = (s) => document.querySelector(s);
$('#tbRight').prepend(xpChip());
const voiceBtn = voiceToggle();
$('#soundBtn').before(voiceBtn);
wireListen();
const paintSound = () => {
  $('#soundBtn').innerHTML = icon(soundOn() ? 'sound' : 'mute');
  voiceBtn.repaint();
};
addEventListener('bio-sound-change', paintSound);

// arriving from the home page through a sun reveal: open the disc away
try {
  const c = sessionStorage.getItem('bio-arrive');
  if (c) {
    sessionStorage.removeItem('bio-arrive');
    sunOpen(c);
  }
} catch (_) {}

/* ---------- Landscape behind the 3D body ---------- */
$('#bgLand').innerHTML = `
  <path d="M0 800 H1600" stroke="var(--ink)" stroke-width="2"/>
  ${[0, 1, 2, 3].map((i) => `<path class="bgw" d="M${120 + i * 380} ${820 + (i % 2) * 18} h${80 + (i % 3) * 40}" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" opacity=".35"/>`).join('')}
  ${hut(150, 800, 0.8)}
  <g class="bgpalm">${palm({ x: 1440, y: 800, h: 520, lean: -0.08, fronds: 12, s: 1.1 })}</g>
  <g class="bgpalm">${palm({ x: 1530, y: 800, h: 400, lean: 0.12, fronds: 10, s: 0.9 })}</g>
  <g class="bgpalm">${palm({ x: 60, y: 800, h: 330, lean: 0.16, fronds: 9, s: 0.8 })}</g>
  <g id="bgBirds">${bird(1200, 160, 0.9)}${bird(1270, 120, 0.6)}${bird(320, 200, 0.7)}</g>`;
// the scenery sways forever; skip it on weak phones, where the 3D body needs every frame
if (!reduceMotion && !lowPower) {
  document.querySelectorAll('#bgLand .palm').forEach((p, i) =>
    gsap.to(p, { rotation: i % 2 ? 1.4 : -1.2, svgOrigin: `${p.dataset.ox} ${p.dataset.oy}`, duration: 3 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' })
  );
  document.querySelectorAll('#bgBirds .bird').forEach((b, i) => gsap.to(b, { x: i === 2 ? 140 : -160, y: -40, duration: 14 + i * 4, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  document.querySelectorAll('#bgLand .bgw').forEach((w, i) => gsap.to(w, { x: i % 2 ? 24 : -24, duration: 3 + i * 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
}
const bgSun = $('#bgSun');
const sunPos = { x: innerWidth / 2, y: innerHeight * 0.3, s: 1 };
function placeSun() {
  if (!scene) return;
  const target = current ? scene.labelAnchor(current) : scene.project(0.1, 1.44, -0.12);
  const ts = current ? 1.25 : 1;
  sunPos.x += (target.x - sunPos.x) * 0.08;
  sunPos.y += (target.y - sunPos.y) * 0.08;
  sunPos.s += (ts - sunPos.s) * 0.06;
  bgSun.style.transform = `translate3d(${sunPos.x.toFixed(1)}px, ${sunPos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${sunPos.s.toFixed(3)})`;
}
function tintSun() {
  const c = current ? `color-mix(in srgb, ${ORGANS[current].color} 22%, var(--paper))` : 'var(--sun)';
  bgSun.style.setProperty('--bgc', c);
  bgSun.style.setProperty('--so', current ? 1 : 0.92);
}

/* ---------- Pins on organs when focused (positions inside each model's box) ---------- */
const PINS = {
  heart: [
    { p: 'aorta', at: [0.05, 0.42, 0.05] },
    { p: 'pa', at: [0.1, 0.25, 0.32] },
    { p: 'vc', at: [-0.38, 0.3, 0.0] },
    { p: 'rv', at: [-0.15, -0.15, 0.4] },
    { p: 'lv', at: [0.3, -0.25, 0.15] },
    { p: 'ra', at: [-0.38, 0.02, 0.15] },
  ],
  lung: [
    { p: 'trachea', at: [0.0, 0.42, 0.1] },
    { p: 'bronchi', at: [0.0, 0.12, 0.1] },
    { p: 'rlung', at: [-0.32, -0.12, 0.2] },
    { p: 'llung', at: [0.32, -0.12, 0.2] },
    { p: 'alveoli', at: [-0.38, -0.3, 0.1] },
  ],
  liver: [
    { p: 'rlobe', at: [-0.25, 0.1, 0.25] },
    { p: 'llobe', at: [0.3, 0.15, 0.15] },
    { p: 'gall', mesh: 'gallbladder' },
    { p: 'ivc', mesh: 'inferior' },
    { p: 'portal', mesh: 'portal' },
    { p: 'artery', mesh: 'hepatic' },
  ],
  kidney: [
    { p: 'rartery', at: [0.0, 0.1, 0.0] },
    { p: 'cortex', at: [0.0, 0.42, 0.0] },
    { p: 'ureter', at: [0.0, -0.45, 0.0] },
  ],
};

/* ---------- State ---------- */
const SIDE = { heart: 1, liver: -1, kidney: 1, lung: -1 };
let current = null;
let scene = null;
const journey = { on: false, idx: -1, busy: false };
let labelsOn = true;
let factIdx = 0;
let factTimer = 0;
let lands = null;

function paintStatic() {
  applyI18n(document, t);
  $('#langBtn').textContent = nextLangName();
  document.title = t('title') + ' – ZPHS Gurajanapalli';
  fillIcons();
  paintSound();
  buildDock();
  buildLabels();
  if (current) fillSheet(current);
  if (journey.on) paintJourney();
  lands && lands.render();
}

function buildDock() {
  const dock = $('#dock');
  const b = (attrs, ic, label, c = 'var(--ink)') => `<button class="dk" ${attrs} style="--c:${c}">${icon(ic)}<span>${label}</span></button>`;
  dock.innerHTML =
    b('id="dkLands"', 'mountain', t('mapBtn')) +
    b(`data-o="" aria-pressed="${!current}"`, 'body', t('body')) +
    ORDER.map((id) => b(`data-o="${id}" aria-pressed="${current === id}"`, ORGANS[id].icon, L(ORGANS[id].name), ORGANS[id].color)).join('') +
    `<button class="dk sep" id="dkJourney">${icon('compass')}<span>${t('journey')}</span></button>` +
    b('id="dkQuiz"', 'quiz', t('quiz')) +
    b('id="dkPuzzle"', 'puzzle', t('puzzle'));
  dock.querySelectorAll('[data-o]').forEach((el) =>
    el.addEventListener('click', () => {
      sfx('tap');
      select(el.dataset.o || null);
    })
  );
  $('#dkLands').onclick = () => {
    sfx('tap');
    lands.show(true);
  };
  $('#dkJourney').onclick = startJourney;
  $('#dkQuiz').onclick = () => openGame('quiz');
  $('#dkPuzzle').onclick = () => openGame('puzzle');
}

$('#langBtn').onclick = () => {
  sfx('tap');
  toggleLang();
};
$('#soundBtn').onclick = () => {
  setSound(!soundOn());
  sfx('tap');
  paintSound();
};
onLang(paintStatic);

/* ---------- The four lands chooser ---------- */
lands = buildLands($('#lands'), t, async (id, x, y) => {
  sfx('whoosh');
  await sunReveal(x, y, ORGANS[id].color, 0.18);
  lands.hide();
  sunOpen(ORGANS[id].color, 0.3);
  document.querySelectorAll('.sun-reveal').forEach((e, i, all) => i < all.length - 1 && e.remove());
  setTimeout(() => document.querySelectorAll('.sun-reveal').forEach((e) => e.remove()), 360);
  select(id);
});
$('#wholeBtn').onclick = () => {
  sfx('tap');
  lands.hide();
  select(null);
};
$('#landsJourney').onclick = () => {
  lands.hide();
  startJourney();
};

/* ---------- Loading: chooser first, 3D in the background ---------- */
const ldArc = $('#ldArc'), ldPct = $('#ldPct'), ldSun = $('#ldSun');
const loaderEl = $('#loader');
loaderEl.classList.add('done'); // only shown if someone needs the 3D before it is ready
const waiting = [];
/** Run fn once the 3D body is ready; shows the loader while waiting. */
function whenReady(fn) {
  if (scene) return fn();
  loaderEl.classList.remove('done');
  waiting.push(fn);
}
paintStatic();
lands.show(true);
async function boot() {
  try {
    // three.js loads as its own file, after the chooser is already on screen
    const { createScene } = await import('./scene.js');
    scene = await createScene($('#c'), {
      onProgress: (p) => {
        ldArc.style.strokeDashoffset = 100 - p * 100;
        ldPct.textContent = Math.round(p * 100);
        ldSun.setAttribute('cy', 92 + 60 * (1 - p));
      },
      onPick: (id) => {
        if (journey.on) return;
        if (id) {
          sfx('pop');
          select(id);
        }
      },
      onHover: (id) => document.querySelectorAll('.olabel').forEach((l) => l.classList.toggle('hot', l.dataset.o === id)),
    });
  } catch (err) {
    console.error(err);
    loaderEl.classList.remove('done');
    $('.ld-t').textContent = L({ en: 'Could not load. Please reload the page.', te: 'లోడ్ చేయడంలో సమస్య. పేజీని మళ్ళీ తెరవండి.', hi: 'लोड नहीं हो सका। पेज को फिर से खोलिए।' });
    return;
  }
  ldArc.style.strokeDashoffset = 0;
  ldPct.textContent = '100';
  loaderEl.classList.add('done');
  buildLabels();
  scene.onFrame(() => {
    placeOverlay();
    placeSun();
  });
  updateInsets();
  window.__anatReady = true;
  if (import.meta.env.DEV) window.__anat = { scene, select, gsap, lands };
  scene.setActive(uncovered());
  scene.intro();
  setTimeout(() => $('#hint').classList.add('hide'), 9000);
  waiting.splice(0).forEach((fn) => fn());
}
// let the chooser paint first, then start the heavy 3D work
requestAnimationFrame(() => setTimeout(boot, 30));

/* ---------- Labels and pins that follow the 3D organs ---------- */
function buildLabels() {
  const box = $('#labels');
  box.innerHTML = '';
  if (!scene) return;
  for (const id of ORDER) {
    const el = document.createElement('button');
    el.className = 'olabel';
    el.dataset.o = id;
    el.style.setProperty('--c', ORGANS[id].color);
    el.innerHTML = `<i>${icon(ORGANS[id].icon)}</i>${L(ORGANS[id].name)}`;
    el.onclick = () => {
      sfx('pop');
      select(id);
    };
    box.appendChild(el);
    el._w = el.offsetWidth;
  }
  if (current) buildPins(current);
}
function buildPins(id) {
  document.querySelectorAll('.pin').forEach((p) => p.remove());
  (PINS[id] || []).forEach((pin, i) => {
    const el = document.createElement('button');
    el.className = 'pin off';
    el.style.setProperty('--c', ORGANS[id].color);
    el.dataset.i = i;
    const [nm, ds] = L(PARTS[id][pin.p]);
    el.innerHTML = `<b>${i + 1}</b><span>${nm}</span>`;
    el.onclick = () => {
      sfx('pop');
      toast(`<span class="fx-badge" style="background:${ORGANS[id].color}">${icon(ORGANS[id].icon)}</span><span><b>${nm}</b>${ds}</span>`, { ms: 4800 });
    };
    $('#labels').appendChild(el);
  });
}
function placeOverlay() {
  const showLabels = labelsOn && !current && !journey.on;
  document.querySelectorAll('.olabel').forEach((el) => {
    const id = el.dataset.o;
    const s = scene.labelAnchor(id);
    const side = innerWidth < 520 ? (id === 'kidney' ? 1 : SIDE[id]) : SIDE[id];
    const off = Math.min(innerWidth * 0.12, 90);
    const w = el._w || (el._w = el.offsetWidth);
    const x = Math.max(4, Math.min(innerWidth - w - 56, side > 0 ? s.x + off : s.x - off - w));
    const y = s.y - 16 + (id === 'kidney' ? 26 : id === 'lung' ? -30 : 0);
    el.classList.toggle('left', side < 0);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    el.classList.toggle('off', !showLabels || !s.visible);
  });
  if (current) {
    document.querySelectorAll('.pin').forEach((el) => {
      const pin = PINS[current][+el.dataset.i];
      const s = pin.mesh ? scene.partPoint(current, pin.mesh) : scene.organPoint(current, ...pin.at);
      if (!s) return el.classList.add('off');
      el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) translate(-13px, -50%)`;
      el.classList.toggle('off', !labelsOn || !s.visible || journey.on);
    });
  }
}

function uncovered() {
  return $('#lands').hidden && $('#inside').hidden && !$('#gameModal').classList.contains('open');
}

/* ---------- Keep the 3D subject centred in the free space ---------- */
function updateInsets() {
  if (!scene) return;
  const sh = $('#sheet');
  const open = sh.classList.contains('open');
  const dock = $('#dock').offsetHeight + 34;
  if (innerWidth >= 900) scene.setInsets(open ? sh.offsetWidth + 16 : 0, dock * 0.6);
  else scene.setInsets(0, open ? sh.offsetHeight + dock * 0.8 : dock * 0.7);
}
addEventListener('resize', () => {
  if (!scene) return;
  updateInsets();
  document.querySelectorAll('.olabel').forEach((l) => (l._w = 0));
});
// stop drawing 3D while a full-screen layer (lands chooser, inside view, game window) covers it
const coverWatch = new MutationObserver(() => scene && scene.setActive(uncovered()));
coverWatch.observe($('#lands'), { attributes: true, attributeFilter: ['hidden'] });
coverWatch.observe($('#inside'), { attributes: true, attributeFilter: ['hidden'] });
coverWatch.observe($('#gameModal'), { attributes: true, attributeFilter: ['class'] });
new MutationObserver(() => setTimeout(updateInsets, 30)).observe($('#sheet'), { attributes: true, attributeFilter: ['class'] });

/* ---------- Selecting an organ ---------- */
function select(id) {
  if (!scene) return whenReady(() => select(id));
  stopSpeak();
  current = id;
  $('#hint').classList.add('hide');
  document.querySelectorAll('.dk[data-o]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.o || null) === id)));
  tintSun();
  if (!id) {
    $('#sheet').classList.remove('open');
    document.querySelectorAll('.pin').forEach((p) => p.remove());
    scene.focus(null);
    return;
  }
  document.documentElement.style.setProperty('--organ', ORGANS[id].color);
  fillSheet(id);
  const sh = $('#sheet');
  sh.classList.add('open');
  if (innerWidth < 900) sh.classList.add('peek');
  buildPins(id);
  scene.focus(id);
  const first = !(getProgress().seen.organs || []).includes(id);
  markSeen('organs', id);
  if (first) addXP(5);
}

function fillSheet(id) {
  const o = ORGANS[id];
  const sh = $('#sheet');
  sh.style.setProperty('--c', o.color);
  $('#sIco').innerHTML = icon(o.icon);
  $('#sLand').textContent = L(o.land)[0];
  $('#sName').textContent = L(o.name);
  $('#sTag').textContent = L(o.tag);
  $('#sStats').innerHTML = o.stats.map((s) => `<div class="stat"><b>${L(s.v)}</b><span>${L(s.u)}</span></div>`).join('');
  $('#sDesc').textContent = L(o.desc);
  factIdx = 0;
  paintFact();
  clearInterval(factTimer);
  factTimer = setInterval(() => {
    factIdx = (factIdx + 1) % o.facts.length;
    paintFact();
  }, 7000);
}
function paintFact() {
  if (!current) return;
  const f = ORGANS[current].facts;
  const card = $('#sFact');
  card.textContent = L(f[factIdx]);
  $('#sFactDots').innerHTML = f.map((_, i) => `<i class="${i === factIdx ? 'on' : ''}"></i>`).join('');
  if (!reduceMotion) gsap.fromTo(card, { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' });
}
$('#sFact').onclick = () => {
  if (!current) return;
  factIdx = (factIdx + 1) % ORGANS[current].facts.length;
  paintFact();
  sfx('tap');
};
$('#sheetGrab').onclick = () => $('#sheet').classList.toggle('peek');
$('.sheet-head').addEventListener('click', (e) => {
  if (!e.target.closest('button')) $('#sheet').classList.toggle('peek');
});
$('#sClose').onclick = () => {
  sfx('tap');
  select(null);
};
$('#readBtn').onclick = () => {
  if (!current) return;
  const o = ORGANS[current];
  narrate(both((l) => o.name[l] + '. ' + o.desc[l] + ' ' + o.facts[factIdx][l], ['organ.' + current, `fact.${current}.${factIdx}`]), lang, { force: true });
};

/* ---------- Tools ---------- */
document.querySelectorAll('[data-layer]').forEach((b) =>
  b.addEventListener('click', () => {
    sfx('tap');
    b.classList.toggle('on');
    const on = b.classList.contains('on');
    if (b.dataset.layer === 'labels') labelsOn = on;
    else scene.setLayer(b.dataset.layer, on);
  })
);
$('#rotBtn').onclick = () => {
  sfx('tap');
  $('#rotBtn').classList.toggle('on');
  scene.setAutoRotate($('#rotBtn').classList.contains('on'));
};
$('#resetBtn').onclick = () => {
  sfx('tap');
  scene.focus(current);
};

/* ---------- Body journey: heart → liver → kidneys → lungs ---------- */
function setChrome(hidden) {
  $('#dock').style.display = hidden ? 'none' : '';
  $('#tools').style.display = hidden ? 'none' : '';
  if (hidden) $('#sheet').classList.remove('open');
}
async function startJourney() {
  if (!scene) return whenReady(startJourney);
  sfx('whoosh');
  stopSpeak();
  current = null;
  tintSun();
  document.querySelectorAll('.pin').forEach((p) => p.remove());
  Object.assign(journey, { on: true, idx: -1 });
  setChrome(true);
  $('#journey').hidden = false;
  $('#hint').classList.add('hide');
  paintJourney();
  await nextStop();
}
async function nextStop() {
  if (journey.busy) return;
  if (journey.idx >= ORDER.length - 1) return finishJourney();
  journey.busy = true;
  const from = journey.idx < 0 ? 'start' : ORDER[journey.idx];
  journey.idx++;
  const to = ORDER[journey.idx];
  paintJourney(true);
  sfx('whoosh');
  await scene.ride(from, to, from === 'start' ? 2.6 : 4.2);
  if (!journey.on) return;
  journey.busy = false;
  sfx('pop');
  paintJourney();
  narrate({ ...ORGANS[ORDER[journey.idx]].journey, clips: ['journey.' + ORDER[journey.idx]] }, lang);
}
function paintJourney(moving) {
  const steps = ORDER.map((id, i) => {
    const cls = i === journey.idx ? 'on' : i < journey.idx ? 'done' : '';
    const line = i < ORDER.length - 1 ? `<span class="j-line"><i style="width:${i < journey.idx ? 100 : 0}%"></i></span>` : '';
    return `<span class="j-step ${cls}" style="--c:${ORGANS[id].color}">${icon(ORGANS[id].icon)}</span>${line}`;
  }).join('');
  $('#jSteps').innerHTML = steps;
  const id = ORDER[journey.idx];
  $('#jText').textContent = moving || journey.idx < 0 ? L({ en: 'Riding along with a red blood cell…', te: 'రక్త కణంతో పాటు ప్రయాణిస్తున్నాం…', hi: 'एक रेड ब्लड सेल के साथ सफ़र कर रहे हैं…' }) : L(ORGANS[id].journey);
  $('#jNext').textContent = journey.idx >= ORDER.length - 1 ? L({ en: 'Finish', te: 'ముగించు', hi: 'समाप्त कीजिए' }) : t('next');
  $('#jNext').disabled = !!moving;
  if (id) document.documentElement.style.setProperty('--organ', ORGANS[id].color);
}
function finishJourney() {
  stopJourney(true);
  confetti();
  sfx('good');
  toast(t('done'), { kind: 'good', ms: 4000 });
  addXP(25);
  unlock('journey');
}
function stopJourney(finished) {
  stopSpeak();
  scene.stopJourney();
  journey.on = false;
  journey.busy = false;
  $('#journey').hidden = true;
  setChrome(false);
  select(finished ? ORDER[ORDER.length - 1] : null);
}
$('#jNext').onclick = () => {
  sfx('tap');
  nextStop();
};
$('#jStop').onclick = () => {
  sfx('tap');
  stopJourney(false);
};

/* ---------- Inside an organ: dive in, the organ's colour swallows the screen ---------- */
let insideHandle = null;
$('#insideBtn').onclick = async () => {
  if (!current) return;
  const id = current;
  stopSpeak();
  sfx('whoosh');
  const target = scene.labelAnchor(id);
  scene.dive(id);
  await sunReveal(target.x, target.y, `color-mix(in srgb, ${ORGANS[id].color} 18%, var(--paper))`, 0.22);
  scene.setActive(false);
  const ins = $('#inside');
  ins.style.setProperty('--c', ORGANS[id].color);
  ins.hidden = false;
  $('#inTitle').innerHTML = `${icon(ORGANS[id].icon)} ${L(ORGANS[id].name)}`;
  insideHandle = openInside(id, {
    stage: $('#inStage'),
    card: $('#inCard'),
    chips: $('#inChips'),
    ctrl: $('#inCtrl'),
    t,
    onPart: (pid, count, total) => {
      if (count === total) {
        unlock(ORGANS[id].badge);
        addXP(15);
      } else addXP(2);
    },
    onBeat: (bpm) => scene.setBpm(bpm),
  });
  document.querySelectorAll('.sun-reveal').forEach((e) => gsap.to(e, { opacity: 0, duration: 0.2, onComplete: () => e.remove() }));
  if (!reduceMotion) gsap.from('#inStage', { scale: 1.2, opacity: 0, duration: 0.45, ease: 'power3.out', clearProps: 'all' });
  addXP(3);
  if (markSeen('inside', id) >= 4) unlock('insider');
};
$('#inBack').onclick = async () => {
  sfx('whoosh');
  stopSpeak();
  const id = current;
  if (!reduceMotion) await gsap.to('#inStage', { scale: 0.7, opacity: 0, duration: 0.22, ease: 'power2.in' });
  gsap.set('#inStage', { clearProps: 'all' });
  insideHandle && insideHandle.destroy();
  insideHandle = null;
  $('#inside').hidden = true;
  scene.setActive(true);
  scene.setBpm(72);
  document.querySelectorAll('.sun-reveal').forEach((e) => e.remove());
  scene.surface(id);
};
onLang(() => insideHandle && insideHandle.relang());

/* ---------- Games ---------- */
const gm = $('#gameModal');
let gameHandle = null;
function openGame(kind) {
  sfx('tap');
  gm.classList.add('open');
  const box = $('#gameBox');
  const close = () => {
    gm.classList.remove('open');
    gameHandle && gameHandle.destroy();
    gameHandle = null;
  };
  gm.onclick = (e) => {
    if (e.target === gm || e.target.closest('.modal-x')) close();
  };
  gameHandle = kind === 'quiz' ? openQuiz(box, t) : openPuzzle(box, t);
}
onLang(() => gameHandle && gameHandle.relang());
