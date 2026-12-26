import { LANGS, setBook, setLang, type Lang } from './i18n.ts';
const books = import.meta.glob<{ default: Record<string, string> }>('../content/lang/*.ts');
const fonts = import.meta.glob('../ui/fonts/*.css');
const book = (l: Lang) => books[`../content/lang/${l}.ts`];
/** Every language that can be chosen. English and Spanish live in the scripts, the others need a book. */
export const spoken = LANGS.filter((l) => l.id === 'en' || l.id === 'es' || !!book(l.id)); export const speaks = (l: Lang): boolean => spoken.some((x) => x.id === l);

/** The letters of a language, if the Latin ones are not enough for it: 'Moth Body ZH' and its sisters. */
async function letters(l: Lang): Promise<void> { await fonts[`../ui/fonts/${l}.css`]?.(); const mine = ` ${l.toUpperCase()}`; await Promise.allSettled([...document.fonts].filter((f) => f.family.replace(/["']/g, '').endsWith(mine)).map((f) => f.load())); }
let turn = 0;
/**
 * Fetches the words and the letters of a language and speaks it when all are there, not earlier: boxes and lines are measured the moment they are filled, and a picture (canvas) never asks for its font again.
 * False if another language was chosen while this one was on its way.
 */
export async function speak(l: Lang): Promise<boolean> { const mine = ++turn; const [b] = await Promise.all([book(l)?.(), letters(l)]); if (mine !== turn) return false; if (b) setBook(l, b.default); setLang(l); return true; }
