/** Finds every text of the game in the source code: t('English', 'Spanish') and { en: 'English', es: 'Spanish' }. */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const SOURCE = resolve(import.meta.dirname, '../../src');
/** Folders without texts for a translator: our own test pages and the finished translations. */
const LEFT_OUT = /(lab|lang)$/;

export interface Entry {
  /** Made of the words: a line that changes has a new one. */
  id: string;
  /** Inside src/. */
  file: string;
  line: number;
  /** The name under which it stands, `say` or `label` for example. `choice` is an answer of the player. */
  voice: string;
  en: string;
  es: string;
}

/** Every text once, from the place where it stands first. */
export function collect(): Entry[] {
  const entries = new Map<string, Entry>();
  for (const entry of filesIn(SOURCE).flatMap(textsIn)) {
    const words = `${entry.en}|${entry.es}`;
    if (!entries.has(words)) entries.set(words, entry);
  }
  return [...entries.values()];
}

function filesIn(folder: string): string[] {
  return readdirSync(folder)
    .sort()
    .map((name) => join(folder, name))
    .flatMap((path) => {
      if (statSync(path).isDirectory()) return LEFT_OUT.test(path) ? [] : filesIn(path);
      return path.endsWith('.ts') ? [path] : [];
    });
}

const BEGINNING = /(?<![\w.$])t\(|\{\s*en:\s*/g;

function textsIn(path: string): Entry[] {
  const source = readFileSync(path, 'utf8');
  return [...source.matchAll(BEGINNING)].flatMap((beginning) => {
    const start = beginning.index;
    const isObject = beginning[0].startsWith('{');
    const pair = pairAt(source, start + beginning[0].length, isObject);
    if (!pair) return [];
    const [en, es] = pair;
    const line = source.slice(0, start).split('\n').length;
    return [
      { id: idOf(en, es), file: relative(SOURCE, path), line, voice: voiceBefore(source, start), en, es },
    ];
  });
}

/** tools/review/make.ts makes the same ids. */
const idOf = (en: string, es: string): string =>
  createHash('sha1').update(`${en}|${es}`).digest('hex').slice(0, 7);

/** The name in front of a text: `say: t(…)`, or `say: [t(…)`. In a dialogue the answers of the player are called `t`. */
function voiceBefore(source: string, start: number): string {
  const before = source.slice(Math.max(0, start - 40), start);
  const name = /(\w+):\s*\[?\s*$/.exec(before)?.[1] ?? '';
  return name === 't' ? 'choice' : name;
}

// ------------------------------------------------------------------ reading the source

/** The English and the Spanish words that stand here. null: they are not written out, it is a variable or a text with a gap in it. */
function pairAt(source: string, start: number, isObject: boolean): [en: string, es: string] | null {
  const english = quotedAt(source, skipSpace(source, start));
  if (!english) return null;
  let next = skipSpace(source, english.end);
  if (isObject) {
    const name = /^es:\s*/.exec(source.slice(next, next + 12));
    if (!name) return null;
    next += name[0].length;
  }
  const spanish = quotedAt(source, next);
  return spanish && [english.words, spanish.words];
}

function skipSpace(source: string, start: number): number {
  let next = start;
  while (/[\s,]/.test(source[next] ?? '')) next++;
  return next;
}

/** The words between two quotation marks, if one stands here, and where the source goes on behind them. */
function quotedAt(source: string, start: number): { words: string; end: number } | null {
  const mark = source[start];
  if (mark !== "'" && mark !== '"' && mark !== '`') return null;
  let last = start + 1;
  while (last < source.length && source[last] !== mark) last += source[last] === '\\' ? 2 : 1;
  const literal = source.slice(start, last + 1);
  if (mark === '`' && literal.includes('${')) return null;
  return { words: new Function(`return ${literal}`)() as string, end: last + 1 };
}
