// Stars (XP) and badges saved on the device, shared between the anatomy and blood apps.
import { lang, L, onLang } from './i18n.js';
import { toast, confetti } from './fx.js';
import { sfx } from './sound.js';
import { icon } from './ink.js';

const KEY = 'bio-progress';
export const BADGES = {
  heartHero: { icon: 'heart', en: 'Heart Hero', te: 'గుండె హీరో', hi: 'दिल का हीरो' },
  lungLegend: { icon: 'lungs', en: 'Lung Legend', te: 'ఊపిరితిత్తుల లెజెండ్', hi: 'फेफड़ों का उस्ताद' },
  liverLord: { icon: 'liver', en: 'Liver Expert', te: 'కాలేయ నిపుణుడు', hi: 'लिवर विशेषज्ञ' },
  kidneyKing: { icon: 'kidney', en: 'Kidney Champ', te: 'మూత్రపిండ ఛాంప్', hi: 'किडनी चैंपियन' },
  journey: { icon: 'compass', en: 'Body Voyager', te: 'శరీర యాత్రికుడు', hi: 'शरीर का यात्री' },
  insider: { icon: 'inside', en: 'Inside Explorer', te: 'లోపలి అన్వేషకుడు', hi: 'अंदर का खोजी' },
  anatomyQuiz: { icon: 'quiz', en: 'Anatomy Brain', te: 'శరీర శాస్త్ర మేధావి', hi: 'शरीर विज्ञान का दिमाग' },
  puzzle: { icon: 'puzzle', en: 'Body Builder', te: 'శరీర నిర్మాత', hi: 'शरीर निर्माता' },
  bloodLab: { icon: 'cell', en: 'Cell Scientist', te: 'కణ శాస్త్రవేత్త', hi: 'सेल वैज्ञानिक' },
  detective: { icon: 'pipette', en: 'Blood Detective', te: 'రక్త డిటెక్టివ్', hi: 'ब्लड जासूस' },
  bankHero: { icon: 'bag', en: 'Blood Bank Hero', te: 'బ్లడ్ బ్యాంక్ హీరో', hi: 'ब्लड बैंक हीरो' },
  geneGenius: { icon: 'dna', en: 'Gene Genius', te: 'జన్యు మేధావి', hi: 'जीन जीनियस' },
  bloodQuiz: { icon: 'star', en: 'Blood Champion', te: 'రక్త ఛాంపియన్', hi: 'ब्लड चैंपियन' },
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
    toast(`<span class="fx-badge">${icon('star')}</span><span><small>${L({ en: 'Level up', te: 'కొత్త స్థాయి', hi: 'नया लेवल' })}</small><b>${L({ en: 'Level', te: 'లెవెల్', hi: 'लेवल' })} ${after}</b></span>`, { kind: 'good' });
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
      `<span class="fx-badge">${icon(b.icon)}</span><span><small>${L({ en: 'New badge!', te: 'కొత్త బ్యాడ్జ్!', hi: 'नया बैज!' })}</small><b>${b[lang] || b.en}</b></span>`,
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

const lvShort = () => L({ en: 'Lv', hi: 'लेवल' });

/** A small "⭐ 120 · Lv 3" chip that updates itself. */
export function xpChip() {
  const el = document.createElement('button');
  el.className = 'xp-chip';
  el.type = 'button';
  const paint = () => {
    const lv = level();
    const [a, b] = levelRange(lv);
    const pct = Math.round(((state.xp - a) / (b - a)) * 100);
    el.innerHTML = `<span class="xp-star"></span><b>${state.xp}</b><span class="xp-lv">${lvShort()} ${lv}</span><i style="--p:${pct}%"></i>`;
    el.setAttribute('aria-label', L({ en: `${state.xp} stars, level ${lv}`, hi: `${state.xp} सितारे, लेवल ${lv}` }));
  };
  paint();
  onLang(paint);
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
  d.innerHTML = `<div class="modal-card badges-card" role="dialog" aria-modal="true">
    <button class="modal-x" aria-label="${L({ en: 'Close', hi: 'बंद कीजिए' })}">✕</button>
    <h3>${L({ en: 'My badges', te: 'నా బ్యాడ్జీలు', hi: 'मेरे बैज' })}</h3>
    <p class="muted">${state.xp} ${L({ en: 'stars', te: 'నక్షత్రాలు', hi: 'सितारे' })} · ${lvShort()} ${level()} — ${L({ en: 'Play games and win quizzes to earn more stars!', te: 'ఆటలు ఆడి, క్విజ్‌లు గెలిచి మరిన్ని నక్షత్రాలు పొందండి!', hi: 'खेल खेलिए और क्विज़ जीतिए, और ज़्यादा सितारे पाइए!' })}</p>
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
