// Stars (XP) and badges saved on the device, shared between the anatomy and blood apps.
import { lang } from './i18n.js';
import { toast, confetti } from './fx.js';
import { sfx } from './sound.js';
import { icon } from './ink.js';

const KEY = 'bio-progress';
export const BADGES = {
  heartHero: { icon: 'heart', en: 'Heart Hero', te: 'గుండె హీరో' },
  lungLegend: { icon: 'lungs', en: 'Lung Legend', te: 'ఊపిరితిత్తుల లెజెండ్' },
  liverLord: { icon: 'liver', en: 'Liver Expert', te: 'కాలేయ నిపుణుడు' },
  kidneyKing: { icon: 'kidney', en: 'Kidney Champ', te: 'మూత్రపిండ ఛాంప్' },
  journey: { icon: 'compass', en: 'Body Voyager', te: 'శరీర యాత్రికుడు' },
  insider: { icon: 'inside', en: 'Inside Explorer', te: 'లోపలి అన్వేషకుడు' },
  anatomyQuiz: { icon: 'quiz', en: 'Anatomy Brain', te: 'శరీర శాస్త్ర మేధావి' },
  puzzle: { icon: 'puzzle', en: 'Body Builder', te: 'శరీర నిర్మాత' },
  bloodLab: { icon: 'cell', en: 'Cell Scientist', te: 'కణ శాస్త్రవేత్త' },
  detective: { icon: 'pipette', en: 'Blood Detective', te: 'రక్త డిటెక్టివ్' },
  bankHero: { icon: 'bag', en: 'Blood Bank Hero', te: 'బ్లడ్ బ్యాంక్ హీరో' },
  geneGenius: { icon: 'dna', en: 'Gene Genius', te: 'జన్యు మేధావి' },
  bloodQuiz: { icon: 'star', en: 'Blood Champion', te: 'రక్త ఛాంపియన్' },
};

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { xp: 0, badges: [], seen: {} };
  } catch (_) {
    return { xp: 0, badges: [], seen: {} };
  }
}
let state = read();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (_) {}
};
const listeners = new Set();
export const onProgress = (f) => (listeners.add(f), () => listeners.delete(f));
const emit = () => listeners.forEach((f) => f(state));

export const getProgress = () => state;
export const level = (xp = state.xp) => Math.floor(Math.sqrt(xp / 40)) + 1;
export const levelRange = (lv) => [40 * (lv - 1) ** 2, 40 * lv ** 2];

export function addXP(n) {
  const before = level();
  state.xp += n;
  save();
  emit();
  const after = level();
  if (after > before) {
    sfx('level');
    toast(`<span class="fx-badge">${icon('star')}</span><span><small>${lang === 'te' ? 'కొత్త స్థాయి' : 'Level up'}</small><b>${lang === 'te' ? 'లెవెల్' : 'Level'} ${after}</b></span>`, { kind: 'good' });
  }
}

export function unlock(id) {
  if (state.badges.includes(id) || !BADGES[id]) return false;
  state.badges.push(id);
  save();
  emit();
  const b = BADGES[id];
  setTimeout(() => {
    sfx('level');
    confetti({ count: 90 });
    toast(
      `<span class="fx-badge">${icon(b.icon)}</span><span><small>${lang === 'te' ? 'కొత్త బ్యాడ్జ్!' : 'New badge!'}</small><b>${b[lang] || b.en}</b></span>`,
      { kind: 'badge', ms: 3400 }
    );
  }, 350);
  return true;
}

/** Remember that something was visited; returns how many distinct items in that group were seen. */
export function markSeen(group, item) {
  state.seen[group] = state.seen[group] || [];
  if (!state.seen[group].includes(item)) {
    state.seen[group].push(item);
    save();
  }
  return state.seen[group].length;
}

/** A small "⭐ 120 · Lv 3" chip that updates itself. */
export function xpChip() {
  const el = document.createElement('button');
  el.className = 'xp-chip';
  el.type = 'button';
  const paint = () => {
    const lv = level();
    const [a, b] = levelRange(lv);
    const pct = Math.round(((state.xp - a) / (b - a)) * 100);
    el.innerHTML = `<span class="xp-star"></span><b>${state.xp}</b><span class="xp-lv">Lv ${lv}</span><i style="--p:${pct}%"></i>`;
    el.setAttribute('aria-label', `${state.xp} stars, level ${lv}`);
  };
  paint();
  onProgress(() => {
    paint();
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
      duration: 380,
    });
  });
  el.addEventListener('click', () => showBadges());
  return el;
}

export function showBadges() {
  const d = document.createElement('div');
  d.className = 'modal open';
  const te = lang === 'te';
  d.innerHTML = `<div class="modal-card badges-card" role="dialog" aria-modal="true">
    <button class="modal-x" aria-label="Close">✕</button>
    <h3>${te ? 'నా బ్యాడ్జీలు' : 'My badges'}</h3>
    <p class="muted">${state.xp} ${te ? 'నక్షత్రాలు' : 'stars'} · Lv ${level()} — ${te ? 'ఆటలు ఆడి, క్విజ్‌లు గెలిచి మరిన్ని నక్షత్రాలు పొందండి!' : 'Play games and win quizzes to earn more stars!'}</p>
    <div class="badge-grid">${Object.entries(BADGES)
      .map(
        ([id, b]) =>
          `<div class="badge ${state.badges.includes(id) ? 'got' : ''}"><span>${icon(b.icon)}</span><small>${b[lang] || b.en}</small></div>`
      )
      .join('')}</div></div>`;
  document.body.appendChild(d);
  const close = () => d.remove();
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('.modal-x')) close();
  });
}
