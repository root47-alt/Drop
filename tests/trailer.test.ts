/**
 * The tools that film the trailer (tools/trailer/). To film takes hours, so what can be known before is checked here: the
 * cuts only use shots and words that exist.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

interface Shot {
  name: string;
  query: string;
  seconds: number;
  play: unknown;
}
type Text = string | [string, string];
type Word = { en: Text; es: Text; size?: unknown };

const TOOLS = new URL('../tools/trailer/', import.meta.url);
const read = (file: string): string => readFileSync(new URL(file, TOOLS), 'utf8');

const { SHOTS } = (await import(/* @vite-ignore */ new URL('shots/index.mjs', TOOLS).href)) as {
  SHOTS: Shot[];
};
const films = readdirSync(new URL('films/', TOOLS)).filter((file) => /^[a-z]\w+\.py$/.test(file));
const { how, ...words } = JSON.parse(read('films/words.json')) as Record<string, Word>;

/** The names that stand in quotes behind one of these calls. */
const namesAfter = (calls: RegExp, text: string): string[] =>
  [...text.matchAll(new RegExp(`${calls.source}\\(\\s*"([^"]+)"`, 'g'))].map(([, name]) => name);

test('every shot has a name of its own, a place in the game and a length', () => {
  expect(new Set(SHOTS.map(({ name }) => name)).size).toBe(SHOTS.length);
  for (const { name, query, seconds, play } of SHOTS) {
    expect(query, `${name}: the question mark comes later`).not.toMatch(/^\?/);
    expect(seconds, name).toBeGreaterThanOrEqual(0);
    expect(play, name).toBeTypeOf('function');
  }
});

test.each(films)('%s only uses shots that are filmed', (film) => {
  const used = namesAfter(/\b(?:marks|heard|panel|hear|game)/, read(`films/${film}`));
  expect(used.length).toBeGreaterThan(0);
  expect(SHOTS.map(({ name }) => name)).toEqual(expect.arrayContaining(used));
});

test('the trailer uses every painted word, and every word is there in both languages', () => {
  const trailer = read('films/trailer.py');
  expect(Object.keys(words).filter((name) => !trailer.includes(`"${name}"`))).toEqual([]);
  const used = namesAfter(/\bself\.(?:card|beside)/, trailer);
  expect(Object.keys(words)).toEqual(expect.arrayContaining(used));
  for (const [name, { en, es }] of Object.entries(words)) {
    expect(en, name).toBeTruthy();
    expect(Array.isArray(es), name).toBe(Array.isArray(en));
  }
});

test('whoever asks for something that does not exist is told what there is', () => {
  const program = fileURLToPath(new URL('make.mjs', TOOLS));
  const { status, stderr } = spawnSync(process.execPath, [program, 'en', 'only=music'], {
    encoding: 'utf8',
  });
  expect(status).toBe(1);
  expect(stderr).toContain('only=');
});
