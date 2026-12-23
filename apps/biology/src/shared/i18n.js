// Telugu / English / Hindi switch shared by every page. The choice is remembered.
import { noEmoji } from './ink.js';
const KEY = 'bio-lang';
const hooks = new Set();

const ORDER = ['te', 'en', 'hi'];
const NAMES = { te: 'తెలుగు', en: 'English', hi: 'हिन्दी' };
const next = () => ORDER[(ORDER.indexOf(lang) + 1) % ORDER.length];
/** What the student picked: the on-screen text and the recorded voice. */
export let lang = (() => {
  try {
    const s = localStorage.getItem(KEY);
    if (ORDER.includes(s)) return s;
  } catch (_) {}
  return 'te';
})();
document.documentElement.lang = lang;
/** Name of the language the switch button changes to next. */
export const nextLangName = () => NAMES[next()];

export const onLang = (f) => {
  hooks.add(f);
  return () => hooks.delete(f);
};

export function setLang(c) {
  lang = c;
  try {
    localStorage.setItem(KEY, c);
  } catch (_) {}
  document.documentElement.lang = lang;
  hooks.forEach((f) => f(lang));
}

export const toggleLang = () => setLang(next());

/** Build a translator for a dictionary of { en:{}, te:{}, hi:{} }. Supports {var} placeholders. */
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

/** Build { en, te, hi } by running a text builder once per language. clips: recorded clips to play for it. */
export const both = (fn, clips) => ({ en: noEmoji(fn('en')), te: noEmoji(fn('te')), hi: noEmoji(fn('hi')), clips });

/** Pick the current language from a { en, te, hi } object. */
export const L = (o) => noEmoji(o == null ? '' : typeof o === 'string' ? o : o[lang] ?? o.en);

export function applyI18n(root, t) {
  root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
    el.setAttribute('aria-label', el.title);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
}
