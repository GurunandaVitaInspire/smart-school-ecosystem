// Telugu / English switch shared by every page. The choice is remembered.
import { noEmoji } from './ink.js';
const KEY = 'bio-lang';
const hooks = new Set();

export let lang = (() => {
  try {
    const s = localStorage.getItem(KEY);
    if (s === 'te' || s === 'en') return s;
  } catch (_) {}
  return 'te';
})();
document.documentElement.lang = lang;

export const onLang = (f) => {
  hooks.add(f);
  return () => hooks.delete(f);
};

export function setLang(l) {
  lang = l;
  try {
    localStorage.setItem(KEY, l);
  } catch (_) {}
  document.documentElement.lang = l;
  hooks.forEach((f) => f(l));
}

export const toggleLang = () => setLang(lang === 'te' ? 'en' : 'te');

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

/** Build { en, te } by running a text builder once per language. clips: recorded Telugu clips to play for it. */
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
