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
  nights: { name: 'Nights', about: 'The line that opens each night', files: ['nights', 'justcards'] },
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

const folder = process.argv[2];
if (!folder) {
  console.error('node tools/review/make.ts <folder>');
  process.exit(1);
}

/** A headline, or a line of the game. The names are short because they stand there two thousand times: page.html gives them longer ones. */
type Row = { s: string } & ({ h: string } | { k: Voice; i: string; e: string; x: string; d?: number });
const rows: Row[] = [];
/** The files and folders in src/content that belong to a chapter, and those without lines. */
const known = new Set(NO_LINES);

for (const [id, chapter] of Object.entries(CHAPTERS)) await readChapter(id, chapter);
writePage(folder);
sayWhatWasFound();

async function readChapter(id: string, { files, voice = 'paper' }: Chapter): Promise<void> {
  for (const file of files.flatMap(filesOf)) {
    known.add(file.split('/')[0]);
    const { default: _, ...content } = await import(pathToFileURL(join(CONTENT, file)).href);
    const name = file.split('/').at(-1)!.slice(0, -3);
    add(content, { chapter: id, names: [name], voice, depth: 0 });
  }
}

/** The files behind a name: one, a folder, or both. */
function filesOf(name: string): string[] {
  const entries = readdirSync(CONTENT, { withFileTypes: true });
  const hasFolder = entries.some((entry) => entry.isDirectory() && entry.name === name);
  const inFolder = hasFolder ? readdirSync(join(CONTENT, name)).map((file) => `${name}/${file}`) : [];
  const file = `${name}.ts`;
  return NO_LINES.includes(file) ? inFolder : [file, ...inFolder];
}

function writePage(folder: string): void {
  const chapters = Object.entries(CHAPTERS).map(([sec, { name, about }]) => ({ sec, name, sub: about }));
  const lines = [...chapters, ...rows].map((row) => JSON.stringify(row));
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'lines.json'), `[\n${lines.join(',\n')}\n]\n`);
  copyFileSync(resolve(import.meta.dirname, 'page.html'), join(folder, 'index.html'));
}

function sayWhatWasFound(): void {
  const chapters = Object.keys(CHAPTERS).length;
  const hers = rows.filter((row) => 'k' in row && HERS.includes(row.k));
  console.log(`${chapters} chapters, ${rows.length} rows, ${hers.length} lines of hers`);
  const forgotten = readdirSync(CONTENT).filter((file) => !known.has(file) && !known.has(`${file}.ts`));
  if (forgotten.length) console.log(`In no chapter: ${forgotten.join(', ')}`);
}

// ------------------------------------------------------------------ the lines in a file

/** What is known about a text before one looks at it. */
interface Place {
  chapter: string;
  /** The names that lead to it. */
  names: readonly string[];
  voice: Voice;
  /** So many of your answers come before it. */
  depth: number;
}

/** Puts every text of a value on the page. */
function add(value: unknown, place: Place): void {
  if (typeof value !== 'object' || value === null) return;
  if (Array.isArray(value)) value.forEach((entry, nth) => add(entry, inList(entry, nth, place)));
  else if (isText(value)) addText(value, place);
  else for (const [key, entry] of Object.entries(value)) add(entry, behind(key, place));
}

/** Lists in a list are counted: the first night, the second … */
function inList(entry: unknown, nth: number, place: Place): Place {
  return Array.isArray(entry) ? { ...place, names: [...place.names, String(nth + 1)] } : place;
}

/** A key says something about the texts behind it, or it is one more name that leads there. */
function behind(key: string, place: Place): Place {
  if (key in VOICES) return { ...place, voice: VOICES[key] };
  if (key === 'then') return { ...place, depth: place.depth + 1 };
  if (key === 'ask' || key === 'meanwhile') return place;
  return { ...place, names: [...place.names, key] };
}

function isText(value: object): value is T {
  return 'en' in value && 'es' in value;
}

function addText(text: T, { chapter, names, voice, depth }: Place): void {
  addHeadline(chapter, [...new Set(names.map(inWords))].join(', '));
  rows.push({ s: chapter, k: voice, i: idOf(text), e: text.en, x: text.es, ...(depth && { d: depth }) });
}

/** Only where it changes. */
function addHeadline(chapter: string, headline: string): void {
  const last = rows.findLast((row) => 'h' in row);
  if (last?.h !== headline) rows.push({ s: chapter, h: headline });
}

function idOf({ en, es }: T): string {
  return createHash('sha1').update(`${en}|${es}`).digest('hex').slice(0, 7);
}

/** "sheWakesUp" is "she wakes up", and so is "SHE_WAKES_UP". */
function inWords(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replaceAll('_', ' ')
    .toLowerCase();
}
