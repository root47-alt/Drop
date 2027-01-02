/** Brings a language into the game: its words, and its letters. English and Spanish are always there. */
import { LANGS, setBook, setLang, type Lang } from './i18n.ts';

const books = import.meta.glob<{ default: Record<string, string> }>('../content/lang/*.ts');
const fonts = import.meta.glob('../ui/fonts/*.css');

/** Undefined if there is none. */
const bookOf = (lang: Lang) => books[`../content/lang/${lang}.ts`];

/** Every language that can be chosen. English and Spanish live in the scripts, the others need a book. */
export const spoken = LANGS.filter(({ id }) => id === 'en' || id === 'es' || !!bookOf(id));
export const speaks = (lang: Lang): boolean => spoken.some(({ id }) => id === lang);

/** The letters of a language, if the Latin ones are not enough for it: 'Moth Body ZH' and its sisters. */
async function fetchLetters(lang: Lang): Promise<void> {
  await fonts[`../ui/fonts/${lang}.css`]?.();
  const ending = ` ${lang.toUpperCase()}`;
  const mine = [...document.fonts].filter(({ family }) => family.replace(/["']/g, '').endsWith(ending));
  await Promise.allSettled(mine.map((font) => font.load()));
}

/** Counts the calls of speak(): the last one wins. */
let lastCall = 0;

/**
 * Fetches the words and the letters of a language and speaks it when all are there, not earlier: boxes and lines are
 * measured the moment they are filled, and a picture (canvas) never asks for its font again.
 * False if another language was chosen while this one was on its way.
 */
export async function speak(lang: Lang): Promise<boolean> {
  const call = ++lastCall;
  const [book] = await Promise.all([bookOf(lang)?.(), fetchLetters(lang)]);
  if (call !== lastCall) return false;
  if (book) setBook(lang, book.default);
  setLang(lang);
  return true;
}
