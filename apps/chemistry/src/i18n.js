// Languages: English and Telugu.
// Text is translated by its English wording: t('Next') → 'తదుపరి'. Built-in Telugu lives in
// i18n/te.json (reviewed).
import TE from './i18n/te.json';

export const LANGS = { en: 'English', te: 'తెలుగు' };
let lang = (() => { try { return localStorage.getItem('ssl.lang') || 'en'; } catch { return 'en'; } })();

export const getLang = () => lang;
export function setLang(l) {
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


// keep {placeholders} and chemical formulas (NH4^+) untouched by machine translation
const protect = s => s.replace(/\{(\w+)\}/g, '⟦$1⟧');
const unprotect = s => s.replace(/⟦\s*(\w+)\s*⟧/g, '{$1}');
