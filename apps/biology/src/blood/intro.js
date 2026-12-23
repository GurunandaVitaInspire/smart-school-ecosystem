// Cinematic opener + blood-drop page transition (GSAP).
import { gsap } from 'gsap';
import { sfx } from '../shared/sound.js';
import { reduceMotion } from '../shared/fx.js';

const NS = 'http://www.w3.org/2000/svg';
let defs;
let fid = 0;
function blurFilter() {
  if (!defs) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', 0);
    s.setAttribute('height', 0);
    s.style.position = 'absolute';
    defs = document.createElementNS(NS, 'defs');
    s.appendChild(defs);
    document.body.appendChild(s);
  }
  const f = document.createElementNS(NS, 'filter');
  const id = 'mb' + fid++;
  f.setAttribute('id', id);
  ['x', 'y'].forEach((k) => f.setAttribute(k, '-70%'));
  ['width', 'height'].forEach((k) => f.setAttribute(k, '240%'));
  const g = document.createElementNS(NS, 'feGaussianBlur');
  g.setAttribute('stdDeviation', '0 0');
  f.appendChild(g);
  defs.appendChild(f);
  return { id, g };
}

/** A line of words; each word animates on its own (safe for Telugu and Hindi, which must not be split into letters). */
function makeLine(parent, text, cls, counter) {
  const el = document.createElement('div');
  el.className = 'intro-line ' + cls;
  el.innerHTML = text
    .split(' ')
    .map((w, i) => (counter && i === 0 && /^\d+$/.test(w) ? `<span class="w"><span class="num" data-to="${w}">0</span></span>` : `<span class="w">${w}</span>`))
    .join(' ');
  parent.appendChild(el);
  const blur = blurFilter();
  el.style.filter = `url(#${blur.id})`;
  return { el, words: el.querySelectorAll('.w'), blur };
}
// motion blur along the direction of movement (x = horizontal, y = vertical)
function blurTween(tl, line, at, from, to, dur, axis = 'y', ease = 'power4.out') {
  const o = { v: from };
  tl.to(o, {
    v: to,
    duration: dur,
    ease,
    onUpdate: () => line.blur.g.setAttribute('stdDeviation', axis === 'x' ? `${o.v} ${o.v * 0.08}` : `${o.v * 0.08} ${o.v}`),
  }, at);
}
const inUp = (tl, L, at, dur = 0.8) => {
  tl.fromTo(L.words, { opacity: 0, yPercent: 70, scaleY: 1.5 }, { opacity: 1, yPercent: 0, scaleY: 1, duration: dur, ease: 'power4.out', stagger: 0.07 }, at);
  blurTween(tl, L, at, 26, 0, dur);
};
const inLeft = (tl, L, at, dur = 0.75) => {
  tl.fromTo(L.words, { opacity: 0, xPercent: -60 }, { opacity: 1, xPercent: 0, duration: dur, ease: 'power4.out', stagger: 0.06 }, at);
  blurTween(tl, L, at, 40, 0, dur, 'x');
};
const outUp = (tl, L, at, dur = 0.4) => {
  tl.to(L.words, { opacity: 0, yPercent: -80, duration: dur, ease: 'power2.in', stagger: 0.03 }, at);
  blurTween(tl, L, at, 0, 40, dur + 0.1, 'y', 'power2.in');
};
const passLens = (tl, L, at, dur = 0.55) => {
  tl.to(L.el, { scale: 2.4, opacity: 0, duration: dur, ease: 'power2.in' }, at);
  blurTween(tl, L, at, 0, 30, dur, 'y', 'power2.in');
};

export function playIntro(stream, t, root) {
  return new Promise((resolve) => {
    root.hidden = false;
    document.body.classList.add('intro-on');
    const stage = root.querySelector('.intro-stage');
    stage.innerHTML = '';
    const rig = stream.rig;
    const l1 = makeLine(stage, t('intro1'), 'sm pos-tl');
    const l2 = makeLine(stage, t('intro2'), 'xl pos-c', true);
    const l3 = makeLine(stage, t('intro3'), 'md pos-c2');
    const l4 = makeLine(stage, t('intro4'), 'md pos-b');
    const l5 = makeLine(stage, t('intro5'), 'lg pos-b');
    const letters = ['A', 'B', 'AB', 'O'].map((g, i) => {
      const b = document.createElement('b');
      b.className = 'intro-letter g' + g;
      b.textContent = g;
      b.style.setProperty('--i', i);
      stage.appendChild(b);
      return b;
    });
    // stack line 3 right under line 2, however many rows line 2 wraps into
    l3.el.style.top = l2.el.offsetTop + l2.el.offsetHeight + 6 + 'px';
    const flash = root.querySelector('.intro-flash');
    const num = l2.el.querySelector('.num');

    const tl = gsap.timeline({
      onComplete: () => finish(),
    });
    // 0 — racing through the bloodstream
    tl.set(rig, { speed: 26, shake: 0.6, fov: 70, exposure: 1, heroZ: -40 }, 0);
    tl.fromTo(root.querySelector('.intro-vignette'), { opacity: 1 }, { opacity: 0.55, duration: 1.2 }, 0);
    inLeft(tl, l1, 0.25);
    tl.call(() => sfx('whoosh'), null, 0.2);
    outUp(tl, l1, 1.55);
    // 1.7 — the big number
    inUp(tl, l2, 1.75, 0.9);
    if (num) {
      const c = { v: 0 };
      tl.to(c, { v: +num.dataset.to, duration: 1.1, ease: 'power3.out', onUpdate: () => (num.textContent = Math.round(c.v)) }, 1.75);
    }
    inUp(tl, l3, 2.55, 0.7);
    tl.to(rig, { fov: 58, duration: 2.2, ease: 'sine.inOut' }, 1.6);
    // 3.9 — the words fly past the lens, the flow slows, one cell arrives
    passLens(tl, l2, 3.9);
    passLens(tl, l3, 3.95);
    tl.to(rig, { speed: 2.5, shake: 0, duration: 1.4, ease: 'power3.out' }, 3.9);
    tl.call(() => stream.setHeroGroup('O'), null, 3.9);
    tl.fromTo(rig, { heroZ: -38 }, { heroZ: 2.6, duration: 1.6, ease: 'power3.out' }, 3.95);
    inUp(tl, l4, 4.7);
    outUp(tl, l4, 6.0);
    // 6.1 — the cell tries on A, B, AB and O
    ['A', 'B', 'AB', 'O'].forEach((g, i) => {
      const at = 6.15 + i * 0.62;
      tl.call(() => {
        stream.setHeroGroup(g);
        sfx('pop');
      }, null, at);
      tl.fromTo(letters[i], { opacity: 0, scale: 2.6, rotate: -25 + i * 12, filter: 'blur(10px)' }, { opacity: 1, scale: 1, rotate: -6 + i * 4, filter: 'blur(0px)', duration: 0.5, ease: 'back.out(2)' }, at);
      tl.to(rig, { heroRot: '+=1.6', duration: 0.55, ease: 'power3.out' }, at);
    });
    inUp(tl, l5, 8.7);
    // 9.6 — push through the cell into the app
    tl.to(letters, { scale: 2.6, opacity: 0, duration: 0.5, ease: 'power2.in', stagger: 0.04 }, 9.7);
    passLens(tl, l5, 9.7);
    tl.to(rig, { heroZ: 7.6, duration: 0.7, ease: 'power3.in' }, 9.75);
    tl.to(rig, { exposure: 1.25, duration: 0.5, ease: 'power2.in' }, 9.95);
    tl.fromTo(flash, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.in' }, 10.1);
    tl.call(() => sfx('whoosh'), null, 9.8);

    function finish() {
      sfx('drop');
      document.body.classList.remove('intro-on');
      gsap.set(rig, { heroZ: -40, speed: 5, exposure: 1, fov: 55, shake: 0 });
      gsap.to(root, {
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        onComplete: () => {
          root.hidden = true;
          root.style.opacity = '';
          gsap.set(flash, { opacity: 0 });
          stage.innerHTML = '';
        },
      });
      resolve();
    }
    const skip = root.querySelector('.intro-skip');
    skip.onclick = () => {
      sfx('tap');
      tl.kill();
      finish();
    };
    if (reduceMotion) {
      tl.kill();
      finish();
    }
  });
}

/* ---------- Blood-drop transition between sections ---------- */
export function dropWipe(swap) {
  const wrap = document.getElementById('dropWipe');
  if (reduceMotion || !wrap) {
    swap();
    return Promise.resolve();
  }
  const drop = wrap.querySelector('.dw-drop');
  const pool = wrap.querySelector('.dw-pool');
  const splashes = wrap.querySelectorAll('.dw-splash');
  wrap.hidden = false;
  sfx('drop');
  return new Promise((res) => {
    // swap the content on a timer, so slow phones see the new section just as fast
    setTimeout(swap, 150);
    // never leave the red cover on screen, even if the animation is interrupted
    const safety = setTimeout(() => {
      wrap.hidden = true;
      res();
    }, 1200);
    gsap
      .timeline({
        onComplete: () => {
          clearTimeout(safety);
          wrap.hidden = true;
          res();
        },
      })
      .fromTo(drop, { y: '-30vh', scaleY: 1.5, scaleX: 0.8, opacity: 1 }, { y: '42vh', scaleY: 1, scaleX: 1, duration: 0.12, ease: 'power2.in' })
      .set(drop, { opacity: 0 })
      .fromTo(pool, { clipPath: 'circle(0% at 50% 92%)' }, { clipPath: 'circle(150% at 50% 92%)', duration: 0.16, ease: 'power2.in' }, '-=0.02')
      .fromTo(splashes, { y: 0, x: 0, scale: 1, opacity: 1 }, { y: () => -80 - Math.random() * 160, x: () => (Math.random() - 0.5) * 300, scale: 0.2, opacity: 0, duration: 0.4, ease: 'power3.out', stagger: 0.015 }, '<')
      .to(pool, { clipPath: 'circle(0% at 50% 8%)', duration: 0.22, ease: 'power2.out' });
  });
}
