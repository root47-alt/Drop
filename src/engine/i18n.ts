import { STEAM } from './shell.ts';

export type Lang = 'en' | 'es';
export const LANGS: readonly { id: Lang; name: string }[] = [{ id: 'en', name: 'English' }, { id: 'es', name: 'Español' }];
/** A text in every language. */
export type T = Record<Lang, string>;
let lang: Lang = 'en';
const subs = new Set<() => void>();

export const getLang = (): Lang => lang;
export function setLang(l: Lang): void { if (l === lang) return; lang = l; document.documentElement.lang = l; for (const f of [...subs]) f(); }
export const onLang = (f: () => void): (() => void) => { subs.add(f); return () => subs.delete(f); };
/** For the very first start: Steam's language for the game, else the language of the browser or the system. */
export function guessLang(): Lang { const s = window.shell?.language; if (s) return STEAM[s] ?? 'en'; return (navigator.languages ?? [navigator.language]).some((l) => l?.toLowerCase().startsWith('es')) && !(navigator.language ?? '').toLowerCase().startsWith('en') ? 'es' : 'en'; }

/** Fill {name} slots. */
export const fill = (s: string, v?: Record<string, string | number>): string => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : s);
export const tr = (t: T | string, v?: Record<string, string | number>): string => fill(typeof t === 'string' ? t : (t[lang] ?? t.en), v);
/** Plural helper: n === 1 picks the first form. */
export const plural = (n: number, one: string, many: string): string => fill(n === 1 ? one : many, { n });
