// Telugu / English / Hindi switch shared by every page. The choice is remembered.
import { noEmoji } from './ink.js';
const KEY = 'bio-lang';
const hooks = new Set();

// choice: what the student picked (te, en or hi); it also picks the recorded voice. lang: the language of the on-screen text.
const ORDER = ['te', 'en', 'hi'];
const NAMES = { te: 'తెలుగు', en: 'English', hi: 'हिन्दी' };
// shortcut: Hindi has recorded voice only, so its screen text is English; return c for 'hi' once Hindi text is written.
const screenLang = (c) => (c === 'hi' ? 'en' : c);
const next = () => ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
export let choice = (() => {
  try {
    const s = localStorage.getItem(KEY);
    if (ORDER.includes(s)) return s;
  } catch (_) {}
  return 'te';
})();
export let lang = screenLang(choice);
document.documentElement.lang = lang;
/** Name of the language the switch button changes to next. */
export const nextLangName = () => NAMES[next()];

export const onLang = (f) => {
  hooks.add(f);
  return () => hooks.delete(f);
};

export function setLang(c) {
  choice = c;
  lang = screenLang(c);
  try {
    localStorage.setItem(KEY, c);
  } catch (_) {}
  document.documentElement.lang = lang;
  hooks.forEach((f) => f(lang));
}

export const toggleLang = () => setLang(next());

/** Build a translator for a dictionary of { en:{}, te:{} }. Supports {var} placeholders. */
export function makeT(dict) {
  const fmt = (l, k, vars) => {
    let s = dict[l]?.[k] ?? dict.en[k] ?? k;
    if (vars) for (const v in vars) s = s.split('{' + v + '}').join(vars[v]);
    return noEmoji(s);
  };
  const t = (k, vars) => fmt(lang, k, vars);
  t.in = fmt; // translate into a specific language (used for spoken explanations)
  return t;
}

/** Build { en, te } by running a text builder once per language. clips: recorded clips to play for it, in the chosen language. */
export const both = (fn, clips) => ({ en: noEmoji(fn('en')), te: noEmoji(fn('te')), clips });

/** Pick the current language from a { en, te } object. */
export const L = (o) => noEmoji(o == null ? '' : typeof o === 'string' ? o : o[lang] ?? o.en);

export function applyI18n(root, t) {
  root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
    el.setAttribute('aria-label', el.title);
  });
}
