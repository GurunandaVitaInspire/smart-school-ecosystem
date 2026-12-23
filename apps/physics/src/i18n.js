// Hindi on-screen text, translated by its English wording: t('Next ▸') → 'आगे ▸'. English and Telugu show the English.
// Only what is displayed goes through here: the narrator looks its clips up by the English line (engine/audio.js).
// hi.json is machine-written and needs a teacher's review. {1}, {2} stand for text filled in at run time.
import { language, nextLanguage } from './engine/audio.js';

/** Devanagari fonts already on the device, to end a canvas font list with. */
export const FONT = '"Noto Sans Devanagari", "Nirmala UI"';

const canon = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\u00a0/g, '&nbsp;'); // as innerHTML may give them back
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let exact = null, patterns, seen;

/** Load the Hindi text if Hindi is chosen. If it cannot load, the screen stays in English. */
export async function loadText() {
  if (language() === 'hi' && !exact) {
    try {
      const rows = Object.entries((await import('./data/hi.json')).default).map(([en, hi]) => [canon(en), hi]);
      patterns = rows.filter(([en]) => /\{\d\}/.test(en)).sort((a, b) => b[0].length - a[0].length) // most specific first
        .map(([en, hi]) => ({ re: new RegExp(`^${en.split(/\{\d\}/).map(esc).join('([\\s\\S]*?)')}$`), order: en.match(/\{\d\}/g), hi }));
      seen = new Map(); exact = new Map([...rows.filter(([en]) => en.length > 3).map(([en, hi]) => [en.toLowerCase(), hi]), ...rows]); // hints name the apparatus in lower case
    } catch { /* offline and not saved yet */ }
  }
  document.documentElement.lang = language() === 'hi' && exact ? 'hi' : 'en';
}

/** The text to show for an English line (may contain HTML), in the chosen language. */
export function t(en) {
  const s = canon(String(en ?? ''));
  if (language() !== 'hi' || !exact || !/[a-z]/i.test(s)) return String(en ?? '');
  if (!seen.has(s)) {
    if (seen.size > 3000) seen.clear(); // live readouts make new lines all the time
    let hi = exact.get(s) ?? (s.length > 3 ? exact.get(s.toLowerCase()) : undefined);
    for (let i = 0; hi === undefined && i < patterns.length; i++) {
      const p = patterns[i], m = p.re.exec(s);
      if (m) hi = p.hi.replace(/\{\d\}/g, (k) => t(m[1 + p.order.indexOf(k)]));
    }
    seen.set(s, hi ?? String(en));
  }
  return seen.get(s);
}

/** Show an English line in el; it changes with the language. */
export function setText(el, en, again = false) {
  if (el._en === en && !again) return el;
  el._en = en; el.dataset.t = ''; el.innerHTML = t(en);
  return el;
}

/** Translate the markup inside root: every element marked data-t (which holds only text), and its tooltips and image texts. */
export function localise(root) {
  for (const el of root.querySelectorAll('[data-t]')) {
    el._en ??= el.innerHTML;
    const s = t(el._en); if (el.innerHTML !== s) el.innerHTML = s;
  }
  for (const a of ['title', 'aria-label', 'alt']) {
    for (const el of root.querySelectorAll(`[${a}]`)) { const en = (el[`_${a}`] ??= el.getAttribute(a)); if (/[a-z]/i.test(en)) el.setAttribute(a, t(en)); }
  }
}

/** Language button: next language, then the page's text changes in place, so nothing running is restarted. */
export async function switchLanguage() {
  nextLanguage();
  await loadText();
  localise(document.body);
}
