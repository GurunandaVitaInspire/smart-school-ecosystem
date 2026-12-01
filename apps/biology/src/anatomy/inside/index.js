// Opens the inside view for one organ and wires the shared kit.
import { createKit } from './kit.js';
import heart from './heart.js';
import lung from './lungs.js';
import liver from './liver.js';
import kidney from './kidney.js';

const SCENES = { heart, lung, liver, kidney };

export function openInside(id, ctx) {
  ctx.stage.innerHTML = '';
  ctx.ctrl.innerHTML = '';
  const kit = createKit(id, ctx);
  const inst = SCENES[id](ctx.stage, kit, ctx);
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
      inst.relang && inst.relang();
      kit.paintChips();
      if (kit.current) kit.show(kit.current, { silent: true });
      else kit.paintCard();
    },
  };
}
