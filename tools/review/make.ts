/**
 * All lines of the game as a page to read and mark: node tools/review/make.ts <folder>
 * Writes index.html (page.html from this folder) and lines.json into it, chapter by chapter, one line of the game per row.
 * The picture at the top is not made here: put a lumi.webp beside them.
 * A line has the same id as in tools/strings.ts. It is made of its words, so a mark stays with it for as long as nobody changes them.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { T } from '../../src/engine/i18n.ts';

const CONTENT = resolve(import.meta.dirname, '../../src/content');

interface Chapter {
  name: string;
  about: string;
  /** Files of src/content without ".ts", or a folder of them. */
  files: readonly string[];
  /** Whose words these are, where the files do not say it. */
  voice?: Voice;
}
/** How the page letters a line: her painted mouth, her own hand, the narrator, your answer, a post of hers or of her other self, Watt, print. */
type Voice = 'say' | 'write' | 'tell' | 'you' | 'glow' | 'quiet' | 'watt' | 'paper';
const HERS: readonly Voice[] = ['say', 'write', 'glow', 'quiet'];
/** The key under which a text stands tells who says it. */
const VOICES: Record<string, Voice> = {
  say: 'say',
  write: 'write',
  tell: 'tell',
  t: 'you',
  glows: 'glow',
  nolights: 'quiet',
};

const CHAPTERS: Record<string, Chapter> = {
  scenes: { name: 'Scenes', about: 'How she comes in, the first time in every night', files: ['visits'] },
  table: {
    name: 'At the table',
    about: 'What she says while you play, by moment and by how dizzy she is',
    files: ['barks'],
  },
  nights: { name: 'Nights', about: 'The line that opens each night', files: ['nights'] },
  sleep: { name: 'Asleep', about: 'What she mumbles in her sleep', files: ['mumbles'], voice: 'write' },
  results: {
    name: 'Results',
    about: 'After a run, on the page with the bill',
    files: ['results', 'bill', 'daily', 'newspaper'],
  },
  endings: { name: 'Endings', about: 'The fourteen last pictures', files: ['endinglines'] },
  title: {
    name: 'Title',
    about: 'What she says before you play',
    files: ['title', 'options', 'credits', 'demo'],
    voice: 'say',
  },
  watt: {
    name: 'Watt',
    about: 'The shop, and what his till prints',
    files: ['wattchat', 'watt', 'shop', 'counter'],
    voice: 'watt',
  },
  // prettier-ignore
  print: {
    name: 'Print',
    about: 'Buttons, rules and pages',
    files: [
      'table', 'lessons', 'howto', 'explain', 'frame', 'goals', 'collection', 'colours', 'drawing', 'idcard',
      'pausemenu', 'buttons', 'pad', 'achievements',
    ],
  },
};
/** No words of the game. */
const NO_LINES = ['t.ts', 'types.ts', 'barks.ts', 'nights.ts', 'lang'];

type Row = { s: string } & ({ h: string } | { k: Voice; i: string; e: string; x: string; d?: number });
const rows: Row[] = [];

const isText = (value: object): value is T => 'en' in value && 'es' in value;
const idOf = ({ en, es }: T): string => createHash('sha1').update(`${en}|${es}`).digest('hex').slice(0, 7);
/** "sheWakesUp" is "she wakes up", and so is "SHE_WAKES_UP". */
const inWords = (key: string): string =>
  key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replaceAll('_', ' ')
    .toLowerCase();

let headline = '';
/** Puts every text of a value on the page. `where`: the names that lead to it, `depth`: so many of your answers come before it. */
function add(chapter: string, value: unknown, where: readonly string[], voice: Voice, depth = 0): void {
  if (Array.isArray(value)) {
    value.forEach((entry, i) => {
      const place = Array.isArray(entry) ? [...where, String(i + 1)] : where; // the first night, the second …
      add(chapter, entry, place, voice, depth);
    });
    return;
  }
  if (typeof value !== 'object' || value === null) return;
  if (isText(value)) {
    const title = [...new Set(where.map(inWords))].join(', ');
    if (title !== headline) rows.push({ s: chapter, h: title });
    headline = title;
    rows.push({ s: chapter, k: voice, i: idOf(value), e: value.en, x: value.es, ...(depth && { d: depth }) });
    return;
  }
  for (const [key, entry] of Object.entries(value)) {
    if (key in VOICES) add(chapter, entry, where, VOICES[key], depth);
    else if (key === 'then') add(chapter, entry, where, voice, depth + 1);
    else if (key === 'ask' || key === 'meanwhile') add(chapter, entry, where, voice, depth);
    else add(chapter, entry, [...where, key], voice, depth);
  }
}

/** The files behind a name: one, a folder, or both. */
function filesOf(name: string): string[] {
  const inFolder = readdirSync(CONTENT, { withFileTypes: true }).some(
    (entry) => entry.isDirectory() && entry.name === name,
  )
    ? readdirSync(join(CONTENT, name)).map((file) => `${name}/${file}`)
    : [];
  const file = `${name}.ts`;
  return NO_LINES.includes(file) ? inFolder : [file, ...inFolder];
}

const folder = process.argv[2];
if (!folder) {
  console.error('node tools/review/make.ts <folder>');
  process.exit(1);
}
const known = new Set(NO_LINES);
for (const [id, { files, voice = 'paper' }] of Object.entries(CHAPTERS)) {
  for (const file of files.flatMap(filesOf)) {
    known.add(file.split('/')[0]);
    const { default: _, ...content } = await import(pathToFileURL(join(CONTENT, file)).href);
    const name = file.split('/').at(-1)!.slice(0, -3);
    add(id, content, [name], voice);
  }
}
const chapters = Object.entries(CHAPTERS).map(([sec, { name, about }]) => ({ sec, name, sub: about }));
mkdirSync(folder, { recursive: true });
const lines = [...chapters, ...rows].map((row) => JSON.stringify(row));
writeFileSync(join(folder, 'lines.json'), `[\n${lines.join(',\n')}\n]\n`);
copyFileSync(resolve(import.meta.dirname, 'page.html'), join(folder, 'index.html'));

const hers = rows.filter((row) => 'k' in row && HERS.includes(row.k));
console.log(`${chapters.length} chapters, ${rows.length} rows, ${hers.length} lines of hers`);
const forgotten = readdirSync(CONTENT).filter((file) => !known.has(file) && !known.has(`${file}.ts`));
if (forgotten.length) console.log(`In no chapter: ${forgotten.join(', ')}`);
