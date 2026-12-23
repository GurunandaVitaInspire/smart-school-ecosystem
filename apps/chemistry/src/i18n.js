// Languages: English, Telugu and Hindi.
// Text is translated by its English wording: t('Next') → 'తదుపరి'. Built-in Telugu lives in
// i18n/te.json (reviewed) and Hindi in i18n/hi.json (machine-written, needs a teacher's review), each loaded only when used.

export const LANGS = { en: 'English', te: 'తెలుగు', hi: 'हिंदी' };
let lang = (() => { try { return localStorage.getItem('ssl.lang') || 'en'; } catch { return 'en'; } })();

// Telugu and Hindi text (and the Telugu recorded-clip map) load only when used, so English visitors skip them.
const TEXT = {};
let TE_CLIPS = null;
export async function loadLang(l) {
  if (TEXT[l]) return;
  if (l === 'hi') TEXT.hi = (await import('./i18n/hi.json')).default;
  if (l === 'te') [TEXT.te, TE_CLIPS] = (await Promise.all([import('./i18n/te.json'), import('./i18n/te-voice.json')])).map(m => m.default);
}
/** What each Telugu line plays: clip key → recorded clip numbers (null until Telugu is loaded). */
export const teClips = () => TE_CLIPS;

export const getLang = () => lang;
export async function setLang(l) {
  // no internet for the text: stay in the current language and say why
  try { await loadLang(l); } catch { document.dispatchEvent(new CustomEvent('speechnote', { detail: `${LANGS[l]} could not load. Check the internet connection.` })); return; }
  lang = l;
  try { localStorage.setItem('ssl.lang', l); } catch { /* private mode */ }
  document.documentElement.lang = l;
  document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}
document.documentElement.lang = lang;

const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : s);

/** Translate a piece of English text into the current language. */
export function t(en, vars) {
  if (en == null) return '';
  const s = String(en);
  if (lang === 'en' || !s.trim()) return fill(s, vars);
  return fill(TEXT[lang]?.[s] || s, vars);
}
