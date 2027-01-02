/** Which language the game speaks, and how a text becomes the words on the screen. */
import { STEAM } from './steam.ts';

export type Lang = 'en' | 'es' | 'pt' | 'zh' | 'ja';
export const LANGS: readonly { id: Lang; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'es', name: 'Español' },
  { id: 'pt', name: 'Português' },
  { id: 'zh', name: '简体中文' },
  { id: 'ja', name: '日本語' },
];
/** What the page says about its language, so that the right shapes and line breaks are used. */
const TAG_OF_THE_PAGE: Record<Lang, string> = { en: 'en', es: 'es', pt: 'pt-BR', zh: 'zh-Hans', ja: 'ja' };

/** A text as the writers wrote it, in two languages. The others are looked up by it in src/content/lang (see langs.ts). */
export type T = Record<'en' | 'es', string>;
/** What stands in the gaps of a text: {name}, {n}. */
type Values = Record<string, string | number>;
/** All texts of one more language. A key is the English text, or English|Spanish where the same English means two things. */
type Book = Record<string, string>;

const books: Partial<Record<Lang, Book>> = {};
const listeners = new Set<() => void>();
let lang: Lang = 'en';

export const getLang = (): Lang => lang;

export function setLang(next: Lang): void {
  document.documentElement.lang = TAG_OF_THE_PAGE[next];
  if (next === lang) return;
  lang = next;
  for (const listener of [...listeners]) listener();
}

/** Returns a function that stops it. */
export function onLang(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setBook(of: Lang, book: Book): void {
  books[of] = book;
}

/** For the very first start: Steam's language for the game, else the first one of the browser or the system that the game speaks. */
export function guessLang(spoken: readonly Lang[] = ['en', 'es']): Lang {
  const onSteam = window.shell?.language;
  if (onSteam) return spoken.find((one) => one === STEAM[onSteam]) ?? 'en';
  const wanted = (navigator.languages ?? [navigator.language]).map((tag) => tag?.toLowerCase().slice(0, 2));
  return (wanted.find((one) => spoken.includes(one as Lang)) as Lang | undefined) ?? 'en';
}

// ------------------------------------------------------------------ a text in the language of now

/** Puts the values into the gaps. A gap without a value stays as it is. */
export const fill = (text: string, values?: Values): string =>
  values ? text.replace(/\{(\w+)\}/g, (gap, name) => (name in values ? String(values[name]) : gap)) : text;

/** A star that is meant as a star. It must not make words loud, so it travels as this sign. words() turns it back. */
export const STAR = '\uE000';
const withSafeStars = (text: string): string => text.replaceAll('*', STAR);

/** The writers write in these two. Everything else is a translation. */
const isOfTheWriters = (one: Lang): one is 'en' | 'es' => one === 'en' || one === 'es';
/** Languages without capitals mark loud words *like this*. */
const hasNoCapitals = (one: Lang): boolean => one === 'zh' || one === 'ja';

function inLangOfNow(text: T): string {
  if (isOfTheWriters(lang)) return text[lang];
  const book = books[lang];
  return book?.[`${text.en}|${text.es}`] ?? book?.[text.en] ?? text.en;
}

/** The text as it can be shown anywhere: the stars around loud words are gone. */
export function tr(text: T | string, values?: Values): string {
  if (typeof text === 'string') return fill(text, values);
  const words = inLangOfNow(text);
  return fill(isOfTheWriters(lang) ? words : words.replaceAll('*', ''), values);
}

/**
 * The text with its stars. Only for those who cut it with words() and draw the loud ones loud: the typed lines, and
 * loud() in ui/loud.ts. A plain string is finished, and so is every value: a star in it is a star.
 */
export function marked(text: T | string, values?: Values): string {
  const safe =
    values && Object.fromEntries(Object.entries(values).map(([k, v]) => [k, withSafeStars(String(v))]));
  if (typeof text === 'string') return fill(withSafeStars(text), safe);
  return fill(hasNoCapitals(lang) ? inLangOfNow(text) : tr(text), safe);
}

/** One of something takes the first form. */
export const plural = (n: number, one: string, many: string): string => fill(n === 1 ? one : many, { n });
