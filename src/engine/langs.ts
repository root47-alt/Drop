import { LANGS, setBook, setLang, type Lang } from './i18n.ts';
const books = import.meta.glob<{ default: Record<string, string> }>('../content/lang/*.ts');
const fonts = import.meta.glob('../ui/fonts/*.css');
const book = (l: Lang) => books[`../content/lang/${l}.ts`];
/** Every language that can be chosen. English and Spanish live in the scripts, the others need a book. */
export const spoken = LANGS.filter((l) => l.id === 'en' || l.id === 'es' || !!book(l.id)); export const speaks = (l: Lang): boolean => spoken.some((x) => x.id === l);
/** Fetches the words and letters of a language, then speaks it. */
export async function speak(l: Lang): Promise<void> {
  const b = book(l); if (b) setBook(l, (await b()).default); const f = fonts[`../ui/fonts/${l}.css`]; if (f) { await f(); const s = getComputedStyle(document.documentElement); setLang(l); await Promise.allSettled(['--body', '--hand', '--num', '--title'].map((v) => document.fonts.load(`40px ${s.getPropertyValue(v)}`, 'あ你A'))); } setLang(l);
}
