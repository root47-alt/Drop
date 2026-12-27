/** Checks every text of the game against docs/WRITING.md. node tools/lint_text.ts [--list] */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { problemsOf, type Kind, type Text } from './textrules.ts';

const SOURCE = resolve(import.meta.dirname, '../src');
/** At the card table her lines have less room than in the scenes. */
const AT_THE_TABLE = /^content\/(barks|nights|results)\b/;
const SHORTER: Partial<Record<Kind, Kind>> = { say: 'bark', write: 'note' };
const NO_TEXTS = ['types.ts', 't.ts', 'index.ts'];

/** Below one of these names the texts are of this kind, whatever they are called themselves. */
const KIND_OF_NAME: Record<string, Kind> = {
  ask: 'ask',
  nolights: 'write',
  secret: 'write',
  practised: 'write',
  glows: 'post',
  hello: 'say',
  name: 'name',
  text: 'rule',
  advice: 'rule',
};
/** Here a new part of a script begins. */
const BEGINS_ANEW = ['then', 'else', 'back', 'enter', 'leave', 'before', 'won', 'lost', 'beats'];

type Pair = { en: string; es: string };
const isPair = (value: unknown): value is Pair =>
  typeof value === 'object' &&
  typeof (value as Pair | null)?.en === 'string' &&
  typeof (value as Pair).es === 'string';

/** Finds all texts in what a file exports. */
class Collector {
  readonly texts: Text[] = [];
  private readonly visited = new Set<unknown>();

  walk(value: unknown, where: string, kind: Kind): void {
    if (!value || typeof value !== 'object' || this.visited.has(value)) return;
    this.visited.add(value);
    if (isPair(value)) {
      const isShort = AT_THE_TABLE.test(where);
      this.texts.push({ ...value, where, kind: (isShort && SHORTER[kind]) || kind });
      return;
    }
    if (Array.isArray(value)) value.forEach((item, i) => this.walk(item, `${where}[${i}]`, kind));
    else
      for (const [name, item] of Object.entries(value))
        this.walk(item, `${where}.${name}`, kindOf(name, item, kind));
  }
}

function kindOf(name: string, value: unknown, around: Kind): Kind {
  if (isPair(value) && ['say', 'write', 'paper', 'tell'].includes(name)) return name as Kind;
  if (BEGINS_ANEW.includes(name)) return 'label';
  return KIND_OF_NAME[name] ?? around;
}

/** The files of a folder and of the folders in it. Translations have a check of their own (tools/strings.ts). */
function filesIn(folder: string): string[] {
  return readdirSync(folder)
    .sort()
    .map((name) => join(folder, name))
    .filter((path) => !path.endsWith('lang') && !NO_TEXTS.some((name) => path.endsWith(`/${name}`)))
    .flatMap((path) => (statSync(path).isDirectory() ? filesIn(path) : path.endsWith('.ts') ? [path] : []));
}

/** Files of words and rules can be loaded: that also finds texts that are put together. */
async function textsOfModules(folder: string): Promise<Text[]> {
  const collector = new Collector();
  for (const path of filesIn(join(SOURCE, folder))) {
    const exported: Record<string, unknown> = await import(pathToFileURL(path).href);
    for (const [name, value] of Object.entries(exported))
      collector.walk(value, `${relative(SOURCE, path)}:${name}`, 'label');
  }
  return collector.texts;
}

/** Files that draw need a browser. Their texts are read from the source. */
function textsInSource(folder: string): Text[] {
  const quoted = `('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")`;
  const call = new RegExp(`\\bt\\(\\s*${quoted},\\s*${quoted},?\\s*\\)`, 'g');
  const unquote = (literal: string): string => literal.slice(1, -1).replace(/\\(.)/g, '$1');
  return filesIn(join(SOURCE, folder)).flatMap((path) =>
    [...readFileSync(path, 'utf8').matchAll(call)].map(([, en, es]) => ({
      where: relative(SOURCE, path),
      kind: 'label' as const,
      en: unquote(en),
      es: unquote(es),
    })),
  );
}

/** The card table tells the best parts of the old nights and endings once more. */
const isRetold = (a: Text, b: Text): boolean =>
  [a, b].some(({ where }) => /^content\/(visits|endinglines)\.ts/.test(where)) &&
  [a, b].some(({ where }) => /^content\/(night\d|endings\.ts)/.test(where));

/** Long lines that stand in two places. */
function repeats(texts: readonly Text[]): Map<Text, string> {
  const first = new Map<string, Text>();
  const found = new Map<Text, string>();
  for (const text of texts) {
    if (text.en.length <= 24 || text.kind === 'rule') continue;
    const line = text.en.toLowerCase();
    const before = first.get(line);
    if (before && !isRetold(before, text)) found.set(text, `same line as ${before.where}`);
    else first.set(line, text);
  }
  return found;
}

const countWords = (texts: readonly Text[], language: 'en' | 'es'): number =>
  texts.reduce((sum, text) => sum + text[language].split(/\s+/).length, 0);

const texts = [
  ...(await textsOfModules('content')),
  ...(await textsOfModules('rules')),
  ...textsInSource('table'),
];
const twice = repeats(texts);
const remarks = texts.flatMap((text) =>
  [...problemsOf(text), twice.get(text)]
    .filter((problem) => problem)
    .map((problem) => `${text.where}: ${problem}\n      "${text.en}" / "${text.es}"`),
);

console.log(
  `${texts.length} texts, ${countWords(texts, 'en')} words in English, ${countWords(texts, 'es')} in Spanish, ${remarks.length} problems`,
);
const shown = process.argv.includes('--list') ? remarks : remarks.slice(0, 60);
for (const remark of shown) console.log(`  ${remark}`);
if (remarks.length) process.exitCode = 1;
