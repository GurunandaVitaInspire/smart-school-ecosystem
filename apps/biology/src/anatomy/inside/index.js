// Opens the inside view for one organ and wires the shared kit.
import { createKit } from './kit.js';
import heart from './heart.js';
import lung from './lungs.js';
import liver from './liver.js';
import kidney from './kidney.js';
import { L } from '../../shared/i18n.js';

const SCENES = { heart, lung, liver, kidney };
// aria-label of each scene (no Telugu yet: it falls back to English)
const INSIDE = {
  heart: { en: 'Inside the heart', hi: 'दिल के अंदर' },
  lung: { en: 'Inside the lungs', hi: 'फेफड़ों के अंदर' },
  liver: { en: 'Inside the liver', hi: 'लिवर के अंदर' },
  kidney: { en: 'Inside the kidney', hi: 'किडनी के अंदर' },
};

export function openInside(id, ctx) {
  ctx.stage.innerHTML = '';
  ctx.ctrl.innerHTML = '';
  const kit = createKit(id, ctx);
  const inst = SCENES[id](ctx.stage, kit, ctx);
  const paintAria = () => ctx.stage.firstElementChild.setAttribute('aria-label', L(INSIDE[id]));
  paintAria();
  kit.paintChips();
  kit.paintCard();
  return {
    destroy() {
      inst.destroy();
      ctx.stage.innerHTML = '';
      ctx.ctrl.innerHTML = '';
      ctx.chips.innerHTML = '';
      ctx.card.innerHTML = '';
    },
    relang() {
      paintAria();
      inst.relang && inst.relang();
      kit.paintChips();
      if (kit.current) kit.show(kit.current, { silent: true });
      else kit.paintCard();
    },
  };
}
