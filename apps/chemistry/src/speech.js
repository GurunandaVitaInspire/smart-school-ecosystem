// Speech for every line in the app, in English or Telugu.
// Uses the device's own voice (no server, no keys).
import { settings } from './settings.js';
import { getLang } from './i18n.js';

let enabled = true;
export const setVoiceEnabled = on => { enabled = on; if (!on) stop(); };

const listeners = new Set();
export const onSpeakChange = fn => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = on => listeners.forEach(fn => fn(on));

let token = 0, warned = new Set();
function warn(msg) {
  if (warned.has(msg)) return;
  warned.add(msg);
  document.dispatchEvent(new CustomEvent('speechnote', { detail: msg }));
}

/* ---------- which engine ---------- */
const deviceVoices = () => (window.speechSynthesis ? speechSynthesis.getVoices() : []);
export const hasDeviceVoice = lang => deviceVoices().some(v => v.lang?.toLowerCase().startsWith(lang));

/* ---------- making text speakable ---------- */
const TE_LETTERS = { A: 'ఎ', B: 'బి', C: 'సి', D: 'డి', E: 'ఇ', F: 'ఎఫ్', G: 'జి', H: 'హెచ్', I: 'ఐ', J: 'జె', K: 'కె', L: 'ఎల్', M: 'ఎమ్', N: 'ఎన్', O: 'ఓ', P: 'పి', Q: 'క్యూ', R: 'ఆర్', S: 'ఎస్', T: 'టి', U: 'యు', V: 'వి', W: 'డబ్ల్యు', X: 'ఎక్స్', Y: 'వై', Z: 'జెడ్' };
const letter = (ch, lang) => (lang === 'te' ? TE_LETTERS[ch.toUpperCase()] || ch : ch.toUpperCase());
const WORDS = {
  en: { plus: 'plus', minus: 'minus', capital: 'capital', small: 'small', ratio: 'to', u: 'u', g: 'grams' },
  te: { plus: 'ప్లస్', minus: 'మైనస్', capital: 'పెద్ద', small: 'చిన్న', ratio: 'కి', u: 'యూనిట్లు', g: 'గ్రాములు' },
};
const FORMULA = /^\(?[A-Z][a-z]?\d*(?:\(?[A-Z][a-z]?\d*\)?\d*)*\)?\d*(?:\^\d*[+−-])?$/;

/** A chemical formula read aloud: "SO4^2−" → "S O 4, 2 minus". */
export function sayFormula(f, lang = getLang()) {
  const W = WORDS[lang] || WORDS.en;
  let [body, charge] = f.split('^');
  const parts = [];
  for (const m of body.matchAll(/([A-Z][a-z]?)|(\d+)|([()])/g)) {
    if (m[1]) parts.push([...m[1]].map(c => letter(c, lang)).join(' '));
    else if (m[2]) parts.push(m[2]);
  }
  let out = parts.join(' ');
  if (charge) {
    const n = charge.replace(/[+−-]/, ''), sign = /[+]/.test(charge) ? W.plus : W.minus;
    out += `, ${n ? n + ' ' : ''}${sign}`;
  }
  return out;
}

/** An answer choice read aloud: element symbols are spelt with capital/small so case traps can be heard. */
export function sayOption(opt, lang = getLang()) {
  const s = String(opt);
  const W = WORDS[lang] || WORDS.en;
  if (/^[A-Za-z]{1,2}$/.test(s)) return [...s].map(c => `${c === c.toUpperCase() ? W.capital : W.small} ${letter(c, lang)}`).join(', ');
  if (FORMULA.test(s) && /[\d^]|[A-Z].*[A-Z]/.test(s)) return sayFormula(s, lang);
  return speakable(s, lang);
}

/** Strip markup and turn formulas inside sentences into words. */
export function speakable(text, lang = getLang()) {
  const W = WORDS[lang] || WORDS.en;
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
    .replace(/(\d+)\s*:\s*(\d+)/g, `$1 ${W.ratio} $2`)
    .replace(/\b(\d+(?:\.\d+)?)\s*u\b/g, `$1 ${W.u}`)
    .replace(/\b(\d+(?:\.\d+)?)\s*g\b/g, `$1 ${W.g}`)
    .replace(/[A-Za-z0-9()]+(?:\^\d*[+−-])?/g, tok => (FORMULA.test(tok) && /\d|\^|[A-Z][a-z]?[A-Z]/.test(tok) ? sayFormula(tok, lang) : tok))
    .replace(/[·•]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickVoice(lang) {
  const vs = deviceVoices();
  const want = lang === 'te' ? /^te/i : /^en/i;
  const pref = lang === 'te' ? [/te-IN/i] : [/en-IN/i, /en-GB/i, /en-US/i];
  const list = vs.filter(v => want.test(v.lang));
  for (const p of pref) { const v = list.find(x => p.test(x.lang) && /female|zira|heera|samantha|google|neural|online/i.test(x.name)) || list.find(x => p.test(x.lang)); if (v) return v; }
  return list[0] || null;
}

function deviceSay(text, lang, my) {
  return new Promise(resolve => {
    const ss = window.speechSynthesis;
    const voice = pickVoice(lang);
    if (!ss || (lang !== 'en' && !voice)) {
      if (lang === 'te') warn('This device has no Telugu voice.');
      return resolve(false);
    }
    // long text is cut into sentences (some browsers stop after ~15 s)
    const parts = text.match(/[^.!?।]+[.!?।]?/g)?.map(s => s.trim()).filter(Boolean) || [text];
    let k = 0;
    const next = () => {
      if (my !== token) return resolve(false);
      if (k >= parts.length) return resolve(true);
      const u = new SpeechSynthesisUtterance(parts[k++]);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = lang === 'te' ? 'te-IN' : 'en-IN';
      u.rate = 0.98 * settings.rate; u.pitch = 1.15;
      u.onend = next; u.onerror = () => resolve(false);
      ss.speak(u);
    };
    next();
  });
}

/** Stop whatever is being said. */
export function stop() {
  token++;
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  emit(false);
}

/** Say one line (interrupts anything already playing). Resolves true when it was heard to the end. */
export async function say(text, { lang = getLang(), onend } = {}) {
  stop();
  const my = token;
  if (!enabled || !text) { onend?.(); return false; }
  emit(true);
  const ok = await deviceSay(speakable(text, lang), lang, my);
  if (my === token) emit(false);
  onend?.();
  return ok;
}

/** Say several lines one after another; onitem(i) fires as each starts. Returns false if interrupted. */
export async function sequence(lines, { onitem, lang = getLang() } = {}) {
  stop();
  const my = token;
  for (let i = 0; i < lines.length; i++) {
    if (my !== token) return false;
    onitem?.(i);
    // say() bumps the token, so carry ours forward
    const ok = await sayKeep(lines[i], lang, my);
    if (!ok && my !== token) return false;
  }
  return true;
}
async function sayKeep(text, lang, my) {
  if (!enabled || !text) return false;
  emit(true);
  const ok = await deviceSay(speakable(text, lang), lang, my);
  if (my === token) emit(false);
  return ok;
}


export const isEnabled = () => enabled;
