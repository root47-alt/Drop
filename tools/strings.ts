/**
 * Every text of the game for translators, and the way back.
 *   node tools/strings.ts                      how many texts there are, per file
 *   node tools/strings.ts list <lang> <file…>  the texts of these files as a worklist (id, voice, English, Spanish, and what is translated so far)
 *   node tools/strings.ts build <lang> [--all] tools/lang/<lang>/*.json  ->  src/content/lang/<lang>.ts, with a check of every line (--all: every remark, not only the first ones)
 * A translation file is { "<id>": "<text>", … }. The id comes from the English and Spanish words, so a line that changes asks for a new translation.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { collect, type Entry } from './strings/collect.ts';
import { remarksOn } from './strings/remarks.ts';

const PROJECT = resolve(import.meta.dirname, '..');
/** So many remarks are printed when nobody asks for all of them. */
const FIRST_REMARKS = 40;

const texts = collect();
const [command, lang, ...rest] = process.argv.slice(2);
if (!command) count();
else if (command === 'list') list(rest);
else if (command === 'build') build(rest.includes('--all'));

// ------------------------------------------------------------------ how many there are

function count(): void {
  const files = new Map<string, Entry[]>();
  for (const text of texts) files.set(text.file, [...(files.get(text.file) ?? []), text]);
  for (const [file, inFile] of files) {
    const howMany = String(inFile.length).padStart(5);
    console.log(`${howMany} texts ${String(wordsIn(inFile)).padStart(6)} words  ${file}`);
  }
  console.log(`${texts.length} texts, ${wordsIn(texts)} words`);
}

function wordsIn(some: readonly Entry[]): number {
  return some.reduce((sum, { en }) => sum + en.split(/\s+/).length, 0);
}

// ------------------------------------------------------------------ the worklist

/** `files`: the ends of their names are enough, none means all of them. */
function list(files: readonly string[]): void {
  const translations = readTranslations();
  for (const { id, file, line, voice, en, es } of texts) {
    if (files.length && !files.some((name) => file.endsWith(name))) continue;
    console.log(`${id} ${file.split('/').pop()}:${line} [${voice}]`);
    console.log(`   EN ${JSON.stringify(en)}`);
    console.log(`   ES ${JSON.stringify(es)}`);
    if (translations[id]) console.log(`   ${lang.toUpperCase()} ${JSON.stringify(translations[id])}`);
  }
}

/** What the translators have written so far, by id. */
function readTranslations(): Record<string, string> {
  const folder = join(PROJECT, 'tools/lang', lang ?? '');
  const files = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.json')) : [];
  const lists = files.sort().map((name) => JSON.parse(readFileSync(join(folder, name), 'utf8')));
  return Object.assign({}, ...lists);
}

// ------------------------------------------------------------------ the book for the game

function build(showAll: boolean): void {
  const translations = readTranslations();
  const remarks = texts.flatMap((text) => remarksAbout(text, translations[text.id]));
  const book = bookOf(translations);
  writeBook(book);

  const known = new Set(texts.map(({ id }) => id));
  const outdated = Object.keys(translations).filter((id) => !known.has(id));
  console.log(
    `${Object.keys(book).length} of ${texts.length} texts in ${lang}, ${remarks.length} remarks, ${outdated.length} translations of lines that no longer exist`,
  );
  for (const remark of showAll ? remarks : remarks.slice(0, FIRST_REMARKS)) console.log(`  ${remark}`);
  if (remarks.length) process.exitCode = 1;
}

function remarksAbout(text: Entry, translation: string | undefined): string[] {
  const { id, file, line, voice, en } = text;
  return remarksOn(text, translation, lang).map(
    (remark) =>
      `${id} ${file}:${line} [${voice}] ${remark}\n     EN ${en}\n     ${lang.toUpperCase()} ${translation ?? '-'}`,
  );
}

/** The game looks a text up by its English words (src/engine/i18n.ts). Where these mean two things, the Spanish ones stand behind them. */
function bookOf(translations: Record<string, string>): Record<string, string> {
  const meanings = new Map<string, Set<string>>();
  for (const { id, en } of texts)
    meanings.set(en, (meanings.get(en) ?? new Set()).add(translations[id] ?? ''));

  const book: Record<string, string> = {};
  for (const { id, en, es } of texts) {
    const isAmbiguous = meanings.get(en)!.size > 1;
    if (translations[id] !== undefined) book[isAmbiguous ? `${en}|${es}` : en] = translations[id];
  }
  return book;
}

function writeBook(book: Record<string, string>): void {
  const lines = Object.entries(book).map(
    ([key, text]) => `  ${JSON.stringify(key)}: ${JSON.stringify(text)},`,
  );
  const folder = join(PROJECT, 'src/content/lang');
  mkdirSync(folder, { recursive: true });
  writeFileSync(
    join(folder, `${lang}.ts`),
    `// Made by tools/strings.ts from tools/lang/${lang}. Change it there.
const book: Record<string, string> = {
${lines.join('\n')}
};
export default book;
`,
  );
}
