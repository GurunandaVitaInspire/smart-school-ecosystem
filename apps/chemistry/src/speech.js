// Speech for every line in the app, in English, Telugu or Hindi.
// All three play recorded clips (public/voice/en, te and hi); a line with no recording is spoken by the device's own voice. No server, no keys.
import { settings } from './settings.js';
import { getLang, teClips } from './i18n.js';
import EN_CLIPS from './i18n/en-voice.json'; // what is said → numbers of the recorded clips
// Hindi was recorded line for line from the English script, so its clips have the English numbers
const clipMap = lang => (lang === 'en' || lang === 'hi' ? EN_CLIPS : lang === 'te' ? teClips() : null);

let enabled = true;
export const setVoiceEnabled = on => { enabled = on; if (!on) stop(); };

const listeners = new Set();
export const onSpeakChange = fn => { listeners.add(fn); return () => listeners.delete(fn); };
let speaking = false;
export const isSpeaking = () => speaking;
const emit = on => { speaking = on; listeners.forEach(fn => fn(on)); };

let token = 0, player = null, warned = new Set();
function warn(msg) {
  if (warned.has(msg)) return;
  warned.add(msg);
  document.dispatchEvent(new CustomEvent('speechnote', { detail: msg }));
}

const deviceVoices = () => (window.speechSynthesis ? speechSynthesis.getVoices() : []);

/* ---------- making text speakable ---------- */
const TE_LETTERS = { A: 'ఎ', B: 'బి', C: 'సి', D: 'డి', E: 'ఇ', F: 'ఎఫ్', G: 'జి', H: 'హెచ్', I: 'ఐ', J: 'జె', K: 'కె', L: 'ఎల్', M: 'ఎమ్', N: 'ఎన్', O: 'ఓ', P: 'పి', Q: 'క్యూ', R: 'ఆర్', S: 'ఎస్', T: 'టి', U: 'యు', V: 'వి', W: 'డబ్ల్యు', X: 'ఎక్స్', Y: 'వై', Z: 'జెడ్' };
const letter = (ch, lang) => (lang === 'te' ? TE_LETTERS[ch.toUpperCase()] || ch : ch.toUpperCase());
const WORDS = {
  en: { plus: 'plus', minus: 'minus', capital: 'capital', small: 'small', ratio: 'to', u: 'u', g: 'grams' },
  te: { plus: 'ప్లస్', minus: 'మైనస్', capital: 'పెద్ద', small: 'చిన్న', ratio: 'కి', u: 'యూనిట్లు', g: 'గ్రాములు' },
  hi: { plus: 'प्लस', minus: 'माइनस', capital: 'कैपिटल', small: 'स्मॉल', ratio: 'अनुपात', u: 'यू', g: 'ग्राम' },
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

/* ---------- recorded voice ---------- */
/** The recorded clips for a line ({ lang, n }), or null when it has to be spoken by the device. */
function recorded(clips, lang) {
  const map = clipMap(lang);
  if (!clips || !map) return null;
  const nums = clips.map(k => map[k]);
  // English and Hindi can be spoken by the device, so a line missing any recording is said whole by the device voice
  // (Telugu leaves the missing part out: most devices have no Telugu voice)
  if (lang !== 'te' && (!nums.length || nums.includes(undefined))) return null;
  return nums.flatMap((x = []) => x.map(n => ({ lang, n })));
}
// a clip asked for again shares the same download
const loading = new Map();
// fetched whole, not streamed: the offline worker saves only whole files
const clipBlob = ({ lang, n }) => {
  const key = `${lang}/${n}`;
  if (loading.has(key)) return loading.get(key);
  const p = fetch(`${import.meta.env.BASE_URL}voice/${key}.mp3`).then(r => {
    if (!r.ok) throw new Error(`voice clip ${key}: ${r.status}`);
    return r.blob();
  });
  // keep the last 60 clips (about 2 MB): cheers and answer clips repeat within a game, so they are not downloaded again
  loading.set(key, p);
  if (loading.size > 60) loading.delete(loading.keys().next().value);
  p.catch(() => loading.delete(key)); // a failed clip is tried again next time
  return p;
};
async function playClips(nums, my) {
  const blobs = nums.map(clipBlob);
  blobs.forEach(b => b.catch(() => {})); // a failure is reported when its turn comes
  for (const b of blobs) if (!(await playBlob(await b, my))) return false;
  return true;
}
function playBlob(blob, my) {
  return new Promise(resolve => {
    if (my !== token) return resolve(false);
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    a.playbackRate = settings.rate;
    player = a;
    const done = ok => { URL.revokeObjectURL(url); if (player === a) player = null; resolve(ok); };
    a.onended = () => done(true);
    a.onerror = () => done(false);
    a.onpause = () => { if (!a.ended) done(false); }; // stopped half way
    a.play().catch(() => done(false));
  });
}

/* ---------- device voice ---------- */
function pickVoice(lang) {
  const vs = deviceVoices();
  const want = new RegExp(`^${lang}`, 'i');
  const pref = lang === 'en' ? [/en-IN/i, /en-GB/i, /en-US/i] : [new RegExp(`${lang}-IN`, 'i')];
  const list = vs.filter(v => want.test(v.lang));
  for (const p of pref) { const v = list.find(x => p.test(x.lang) && /female|zira|heera|samantha|google|neural|online/i.test(x.name)) || list.find(x => p.test(x.lang)); if (v) return v; }
  return list[0] || null;
}

function deviceSay(text, lang, my) {
  return new Promise(resolve => {
    const ss = window.speechSynthesis;
    const voice = pickVoice(lang);
    if (!ss || (lang !== 'en' && !voice)) {
      if (lang !== 'en') warn(`The recorded ${lang === 'hi' ? 'Hindi' : 'Telugu'} voice could not load. Check the internet connection.`);
      return resolve(false);
    }
    // long text is cut into sentences (some browsers stop after ~15 s)
    const parts = text.match(/[^.!?।]+[.!?।]?/g)?.map(s => s.trim()).filter(Boolean) || [text];
    let k = 0;
    const next = () => {
      if (my !== token) return resolve(false);
      if (k >= parts.length) return resolve(true);
      const u = new SpeechSynthesisUtterance(parts[k++]);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = `${lang}-IN`;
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
  if (player) { player.pause(); player = null; }
  emit(false);
}

/** Say one line (interrupts anything already playing). Resolves true when it was heard to the end. */
export async function say(text, { lang = getLang(), onend, clips } = {}) {
  stop();
  const ok = await sayKeep({ text, clips }, lang, token);
  onend?.();
  return ok;
}

/** Say several lines ({ text, clips }) one after another; onitem(i) fires as each starts. Returns false if interrupted. */
export async function sequence(lines, { onitem, lang = getLang() } = {}) {
  stop();
  const my = token;
  for (let i = 0; i < lines.length; i++) {
    if (my !== token) return false;
    onitem?.(i);
    // only the next two lines: a long list (the test review) must not queue hundreds of downloads ahead of the first line
    prefetch(lines.slice(i + 1, i + 3), lang);
    // say() bumps the token, so carry ours forward
    const ok = await sayKeep(lines[i], lang, my);
    if (!ok && my !== token) return false;
  }
  return true;
}
async function sayKeep({ text, clips }, lang, my) {
  if (!enabled || !text) return false;
  const nums = recorded(clips, lang);
  emit(true);
  let ok = false;
  try {
    ok = nums ? await playClips(nums, my) : await deviceSay(speakable(text, lang), lang, my);
  } catch {
    if (my === token) ok = await deviceSay(speakable(text, lang), lang, my); // a clip did not load
  }
  if (my === token) emit(false);
  return ok;
}

/** Fetch clips ahead of time so the next lines start without a pause (the browser or offline worker keeps them). */
function prefetch(lines, lang) {
  if (!enabled) return;
  // recorded clips are small static files: ask for all of them at once
  for (const { clips } of lines) recorded(clips, lang)?.forEach(n => clipBlob(n).catch(() => {}));
}
