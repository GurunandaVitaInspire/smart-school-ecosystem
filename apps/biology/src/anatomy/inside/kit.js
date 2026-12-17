// Shared helpers for the inside-the-organ scenes.
import { gsap } from 'gsap';
import { PARTS } from '../data.js';
import { L, lang } from '../../shared/i18n.js';
import { sfx, narrate } from '../../shared/sound.js';
import { getProgress, markSeen } from '../../shared/xp.js';
import { reduceMotion } from '../../shared/fx.js';

export const NS = 'http://www.w3.org/2000/svg';

export function svg(markup) {
  const tpl = document.createElement('template');
  tpl.innerHTML = markup.trim();
  return tpl.content.firstElementChild;
}
export function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

/** requestAnimationFrame loop with delta time; returns a stop function. */
export function loop(fn) {
  let id;
  let last = performance.now();
  const f = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!document.hidden) fn(dt, now / 1000);
    id = requestAnimationFrame(f);
  };
  id = requestAnimationFrame(f);
  return () => cancelAnimationFrame(id);
}

/** Dots that travel along an SVG path. Call .step(dt, speed) every frame. */
export function flow(layer, path, { n = 8, r = 6, fill = '#ff3355', stroke = 'rgba(0,0,0,.35)', dur = 3, text = '', textFill = '#fff', fade = true } = {}) {
  const len = path.getTotalLength();
  const dots = [];
  for (let i = 0; i < n; i++) {
    const g = el('g', {}, layer);
    el('circle', { r, fill, stroke, 'stroke-width': 1.5 }, g);
    if (text) {
      const tx = el('text', { 'text-anchor': 'middle', dy: r * 0.38, 'font-size': r * 1.05, 'font-weight': 800, fill: textFill, 'font-family': 'sans-serif' }, g);
      tx.textContent = text;
    }
    dots.push({ g, u: i / n });
  }
  const api = {
    visible: true,
    step(dt, speed = 1) {
      for (const d of dots) {
        d.u = (((d.u + (dt / dur) * speed) % 1) + 1) % 1;
        const p = path.getPointAtLength(d.u * len);
        d.g.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);
        const edge = fade ? Math.min(1, d.u * 8, (1 - d.u) * 8) : 1;
        d.g.setAttribute('opacity', api.visible ? edge : 0);
      }
    },
    show(v) {
      api.visible = v;
    },
    dots,
  };
  return api;
}

/** Smoothly animate an SVG viewBox (for zooming in and out). */
export function zoomTo(svgEl, vb, dur = 1.1) {
  const cur = svgEl.getAttribute('viewBox').split(/\s+/).map(Number);
  const st = { x: cur[0], y: cur[1], w: cur[2], h: cur[3] };
  return gsap.to(st, {
    x: vb[0],
    y: vb[1],
    w: vb[2],
    h: vb[3],
    duration: reduceMotion ? 0.01 : dur,
    ease: 'power3.inOut',
    onUpdate: () => svgEl.setAttribute('viewBox', `${st.x} ${st.y} ${st.w} ${st.h}`),
  });
}

/** Part chips, the info card and highlight handling for one organ. */
export function createKit(organ, { card, chips, onPart, t }) {
  const list = Object.keys(PARTS[organ]);
  const seen = new Set((getProgress().seen['p-' + organ] || []).filter((p) => list.includes(p)));
  let current = null;
  let root = null;
  const hooks = [];

  function bind(svgRoot) {
    root = svgRoot;
    root.querySelectorAll('[data-part]').forEach((n) => {
      n.classList.add('part');
      n.addEventListener('click', (e) => {
        e.stopPropagation();
        show(n.dataset.part);
      });
    });
  }
  function show(id, { silent } = {}) {
    current = id;
    if (!silent) sfx('pop');
    // read the part's name and job aloud when a student taps it
    if (!silent && id) narrate({ en: PARTS[organ][id].en.join('. '), te: PARTS[organ][id].te.join('. '), clips: [`part.${organ}.${id}`] }, lang);
    if (root) {
      root.classList.toggle('dimmed', !!id);
      root.querySelectorAll('[data-part]').forEach((n) => n.classList.toggle('hi', n.dataset.part === id));
    }
    paintCard();
    paintChips();
    if (id && !seen.has(id)) {
      seen.add(id);
      markSeen('p-' + organ, id);
      onPart && onPart(id, seen.size, list.length);
    }
    hooks.forEach((h) => h(id));
  }
  function paintCard(custom) {
    if (custom) {
      card.innerHTML = custom;
    } else if (!current) {
      card.innerHTML = `<b>${t('tapPart')}</b><p>${seen.size} / ${list.length} ✓</p>`;
    } else {
      const [n, d] = L(PARTS[organ][current]);
      card.innerHTML = `<b>${n}</b><p>${d}</p>`;
    }
    if (!reduceMotion) gsap.fromTo(card, { opacity: 0.2, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
  }
  function paintChips() {
    chips.innerHTML = list
      .map((id) => `<button data-p="${id}" class="${id === current ? 'on' : ''} ${seen.has(id) ? 'seen' : ''}">${L(PARTS[organ][id])[0]}</button>`)
      .join('');
    chips.onclick = (e) => {
      const b = e.target.closest('button');
      if (b) show(b.dataset.p);
    };
    const on = chips.querySelector('.on');
    if (on) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }
  return {
    bind,
    show,
    paintCard,
    paintChips,
    onShow: (h) => hooks.push(h),
    name: (id) => L(PARTS[organ][id])[0],
    get current() {
      return current;
    },
  };
}

/** Write a label (with a leader line) into an SVG group; returns the text node. */
export function label(layer, { x, y, tx, ty, text, anchor = 'middle', size = 22 }) {
  if (tx !== undefined) el('line', { x1: x, y1: y, x2: tx, y2: ty, stroke: '#1c1b18', 'stroke-width': 1.3, 'stroke-dasharray': '3 3' }, layer);
  if (tx !== undefined) el('circle', { cx: x, cy: y, r: 3.5, fill: '#1c1b18', stroke: '#faf6ec', 'stroke-width': 1.5 }, layer);
  const tEl = el('text', { x: tx ?? x, y: (ty ?? y) + (ty !== undefined ? -6 : 0), 'text-anchor': anchor, class: 'svg-label', 'font-size': size }, layer);
  tEl.textContent = text;
  return tEl;
}

/** Segmented button group in the control bar. */
export function seg(options, value, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'seg';
  const paint = () =>
    (wrap.innerHTML = options.map((o) => `<button data-v="${o.v}" aria-pressed="${o.v === value}">${o.label}</button>`).join(''));
  paint();
  wrap.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    value = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
    sfx('tap');
    paint();
    onChange(value);
  };
  wrap.relabel = (opts) => {
    options = opts;
    paint();
  };
  return wrap;
}
