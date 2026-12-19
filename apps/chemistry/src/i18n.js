// Languages: English and Telugu.
// Text is translated by its English wording: t('Next') → 'తదుపరి'. Built-in Telugu lives in
// i18n/te.json (reviewed), loaded only when Telugu is used.

export const LANGS = { en: 'English', te: 'తెలుగు' };
let lang = (() => { try { return localStorage.getItem('ssl.lang') || 'en'; } catch { return 'en'; } })();

// The Telugu text and its recorded-clip map load only when Telugu is used, so English visitors skip them.
let TE = {}, TE_CLIPS = null;
export async function loadLang(l) {
  if (l !== 'te' || TE_CLIPS) return;
  const [te, clips] = await Promise.all([import('./i18n/te.json'), import('./i18n/te-voice.json')]);
  TE = te.default; TE_CLIPS = clips.default;
}
/** What each Telugu line plays: clip key → recorded clip numbers (null until Telugu is loaded). */
export const teClips = () => TE_CLIPS;

export const getLang = () => lang;
export async function setLang(l) {
  // no internet for the Telugu text: stay in the current language and say why
  try { await loadLang(l); } catch { document.dispatchEvent(new CustomEvent('speechnote', { detail: 'Telugu could not load. Check the internet connection.' })); return; }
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
  return fill(TE[s] || s, vars);
}
