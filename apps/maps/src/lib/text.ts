import hi from '../data/hi.json';
import { useSoundSettings } from './sound';

export type T = (en: string, vars?: Record<string, string | number>) => string;

const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k])) : s);
const english: T = fill;
const hindi: T = (en, vars) => fill((hi as Record<string, string>)[en] ?? en, vars);

/**
 * Screen text follows the voice button: Hindi when the voice is Hindi (also after it is then
 * switched off), otherwise English. Keys are the English wording; a missing one shows in English.
 */
export function useT(): T {
  return useSoundSettings().voiceLang === 'hi' ? hindi : english;
}
