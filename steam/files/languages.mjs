/** Which languages Steam gets to hear of, and the texts in each of them. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { achievements } from '../../src/content/achievements.ts';
import { PAD } from '../../src/content/pad.ts';
import { LANGS } from '../../src/engine/i18n.ts';
import { STEAM } from '../../src/engine/steam.ts';

/**
 * English and Spanish stand in the scripts, every other language has a book in src/content/lang. Without one the game does not speak it, and
 * then Steam hears nothing of it either.
 */
const books = await openBooks();

async function openBooks() {
  const open = {};
  for (const { id } of LANGS) {
    const file = path.join(import.meta.dirname, `../../src/content/lang/${id}.ts`);
    if (fs.existsSync(file)) open[id] = (await import(pathToFileURL(file).href)).default;
  }
  return open;
}

/** Everything that Steam shows. */
const texts = [...achievements.flatMap(({ name, desc }) => [name, desc]), ...Object.values(PAD)];
export const howManyTexts = texts.length;

/** Undefined as long as nobody has translated it. */
const find = (text, language) =>
  text[language] ?? books[language][`${text.en}|${text.es}`] ?? books[language][text.en];

/** Loud words stand *like this* in languages without capitals. Steam knows no loud words. */
export const say = (text, language) =>
  language === 'en' || language === 'es' ? text[language] : find(text, language).replaceAll('*', '');

/** Books that are still being written, and how many of these texts are missing in them. Steam hears of a language when none is missing. */
export const waiting = {};
for (const language of Object.keys(books)) {
  const missing = texts.filter((text) => find(text, language) === undefined).length;
  if (missing) waiting[language] = missing;
}

const isComplete = (language) =>
  language === 'en' || language === 'es' || (books[language] && !waiting[language]);

/**
 * The languages of the game by their names in Steam. These are the ones to tick in Steamworks. (Players from Portugal or Taiwan get the nearest
 * one, but that is not a language of its own.)
 */
export const languages = ['english', 'latam', 'spanish', 'brazilian', 'schinese', 'japanese'].filter((name) =>
  isComplete(STEAM[name]),
);
