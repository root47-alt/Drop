import { STEAM } from './shell.ts';

export type Lang = 'en' | 'es' | 'pt' | 'zh' | 'ja';
export const LANGS: readonly { id: Lang; name: string }[] = [{ id: 'en', name: 'English' }, { id: 'es', name: 'Español' }, { id: 'pt', name: 'Português' }, { id: 'zh', name: '简体中文' }, { id: 'ja', name: '日本語' }];
/** A text as the writers wrote it, in two languages. The others are looked up by it in src/content/lang (see langs.ts). */
export type T = Record<'en' | 'es', string>;
let lang: Lang = 'en'; const subs = new Set<() => void>();
const books: Partial<Record<Lang, Record<string, string>>> = {};
/** What a page has to say about its language, so that the right shapes and line breaks are used. */
const HTML: Record<Lang, string> = { en: 'en', es: 'es', pt: 'pt-BR', zh: 'zh-Hans', ja: 'ja' };

export const getLang = (): Lang => lang;
export function setLang(l: Lang): void { document.documentElement.lang = HTML[l]; if (l === lang) return; lang = l; for (const f of [...subs]) f(); }
export const onLang = (f: () => void): (() => void) => { subs.add(f); return () => subs.delete(f); };
/** The words of a language. A key is the English text, or English|Spanish where the same English means two things. */
export function setBook(l: Lang, book: Record<string, string>): void { books[l] = book; }
/** For the very first start: Steam's language for the game, else the first language of the browser or the system that the game speaks. */
export function guessLang(can: readonly Lang[] = ['en', 'es']): Lang { const s = window.shell?.language; if (s) return can.find((l) => l === STEAM[s]) ?? 'en'; for (const l of navigator.languages ?? [navigator.language]) { const k = l?.toLowerCase().slice(0, 2) as Lang; if (can.includes(k)) return k; } return 'en'; }

/** Fill {name} slots. */
export const fill = (s: string, v?: Record<string, string | number>): string => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : s);
const other = (t: T): string => { const b = books[lang]; return b ? (b[`${t.en}|${t.es}`] ?? b[t.en] ?? t.en) : t.en; };
/** A star that somebody typed, in a name for example. It must not make words loud, so it travels as this sign. words() turns it back. */
export const STAR = '\uE000';
/** Stands before every word of a name: whoever is called ROBIN on Steam is not loud. words() takes it away. */
export const QUIET = '\uE001';
const given = (k: string, x: string | number): string => { const s = String(x).replaceAll('*', STAR); return k === 'name' ? s.replace(/\S+/g, `${QUIET}$&`) : s; };
/** The text as it can be shown anywhere. Languages without capitals mark loud words *like this*: the stars are gone here. */
export const tr = (t: T | string, v?: Record<string, string | number>): string => fill(typeof t === 'string' ? t : lang === 'en' ? t.en : lang === 'es' ? t.es : other(t).replaceAll('*', ''), v);
/** The text with its stars. Only for those who cut it with words() and draw the loud ones loud: the typed lines, and loud() in ui/loud.ts. A plain string is finished: a star in it is a star. */
export const marked = (t: T | string, v?: Record<string, string | number>): string => fill(typeof t === 'string' ? t.replaceAll('*', STAR) : lang === 'zh' || lang === 'ja' ? other(t) : tr(t), v && Object.fromEntries(Object.entries(v).map(([k, x]) => [k, given(k, x)])));
/** Plural helper: n === 1 picks the first form. */
export const plural = (n: number, one: string, many: string): string => fill(n === 1 ? one : many, { n });
