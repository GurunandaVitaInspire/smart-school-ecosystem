// The "four lands" chooser: each organ drawn as a place in a landscape, in expanding poster panels.
import { gsap } from 'gsap';
import { L } from '../shared/i18n.js';
import { sfx } from '../shared/sound.js';
import { reduceMotion } from '../shared/fx.js';
import { icon } from '../shared/ink.js';
import { ORGANS, ORDER } from './data.js';

// Real renders of the 3D organ models (made once with tools/render.html, stored in public/thumbs).
const THUMB = (id) => `${import.meta.env.BASE_URL}thumbs/${id}.webp`;

export function buildLands(root, t, onPick) {
  const list = root.querySelector('#landList');
  let active = 'heart';
  function render() {
    list.innerHTML = ORDER.map((id) => {
      const o = ORGANS[id];
      const [title, line] = L(o.land);
      return `<article class="land ${id === active ? 'active' : ''}" data-o="${id}" style="--c:${o.color}" tabindex="0">
        <div class="land-art"><span class="land-disc" aria-hidden="true"></span><img src="${THUMB(id)}" alt="${L(o.name)}" width="900" height="900" decoding="async" class="move-${id}"></div>
        <div class="land-spine"><span>${icon(o.icon)}${L(o.name)}</span></div>
        <div class="land-copy">
          <p class="land-kind">${icon(o.icon)} ${L(o.name)}</p>
          <h3>${title}</h3>
          <p>${line}</p>
          <button class="btn" data-go="${id}" style="--c:${o.color}"><span>${t('explore')}</span>${icon('arrow', 'arrow')}</button>
        </div>
      </article>`;
    }).join('');
    animate();
  }
  function animate() {}
  function activate(id) {
    if (id === active) return;
    active = id;
    sfx('tap');
    list.querySelectorAll('.land').forEach((n) => n.classList.toggle('active', n.dataset.o === id));
  }
  list.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go) {
      const r = go.getBoundingClientRect();
      onPick(go.dataset.go, r.left + r.width / 2, r.top + r.height / 2);
      return;
    }
    const card = e.target.closest('.land');
    if (card) activate(card.dataset.o);
  });
  list.addEventListener('mouseover', (e) => {
    if (!matchMedia('(hover:hover)').matches) return;
    const card = e.target.closest('.land');
    if (card) activate(card.dataset.o);
  });
  list.addEventListener('keydown', (e) => {
    const card = e.target.closest('.land');
    if (card && e.key === 'Enter') activate(card.dataset.o);
  });
  render();
  return {
    render,
    show(intro) {
      root.hidden = false;
      if (!reduceMotion && intro) {
        gsap.from(root.querySelectorAll('.lands-head > *'), { y: 16, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out' });
        gsap.from(root.querySelectorAll('.land'), { y: 40, rotate: (i) => (i % 2 ? 2 : -2), opacity: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out', delay: 0.05 });
      }
    },
    hide() {
      root.hidden = true;
    },
  };
}
