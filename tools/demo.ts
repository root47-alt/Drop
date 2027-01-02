/**
 * The free demo is a build of its own. This takes out of it what belongs to the full game only, so that nobody finds it in its files:
 * texts (CUT, below), their translations, pictures and music (LEFT_OUT in src/content/demo.ts).
 *   npm run build:demo       vite build --mode demo  ->  dist-demo, then looks whether something of it is still in there
 *   npx vite --mode demo     the demo in the browser while working on it. A file that is left out answers 404, as it would later
 *   node tools/demo.ts       what is taken out, counted
 */
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';
import { ENDINGS_OF_THE_DEMO, LATER_ISSUES, LEFT_OUT, NIGHTS_OF_THE_DEMO } from '../src/content/demo.ts';
import type * as EndingLines from '../src/content/endinglines.ts';
import type * as Newspaper from '../src/content/newspaper.ts';
import type * as Week from '../src/content/nights/week.ts';
import type * as Visits from '../src/content/visits.ts';
import type { T } from '../src/engine/i18n.ts';

const ROOT = resolve(import.meta.dirname, '..');
const SOURCES = join(ROOT, 'src');
const CONTENT = join(SOURCES, 'content');
/** A shorter line can stand in the game by chance. */
const LONG_ENOUGH = 14;

/** What a file of src/content exports. */
type Content = Record<string, unknown>;

/**
 * What stays of a file, by its name in src/content without ".ts". This works for files that hold nothing but data:
 * what stays is written out anew, without functions.
 */
const CUT = {
  endinglines: ({ ENDING_WORDS }: typeof EndingLines) => ({
    ENDING_WORDS: Object.fromEntries(ENDINGS_OF_THE_DEMO.map((id) => [id, ENDING_WORDS[id]])),
    WON_AGAIN: [], // the demo is over after four nights
  }),
  visits: ({ VISITS, ...others }: typeof Visits) => ({ ...others, VISITS: firstNightsOf(VISITS) }),
  'nights/week': ({ WEEK }: typeof Week) => ({ WEEK: firstNightsOf(WEEK) }),
  'nights/endless': () => ({ ENDLESS: [] }),
  newspaper: ({ POSTS }: typeof Newspaper) => ({
    POSTS: POSTS.filter(({ photo }) => !LATER_ISSUES.includes(photo)),
  }),
  // the bill after the very last ending
  credits: (content: Content) => ({ ...content, CORRECTION: [] }),
} satisfies Record<string, (content: never) => Content>;

type CutFile = keyof typeof CUT;
const CUT_FILES = Object.keys(CUT) as CutFile[];
const whatStaysOf = (file: CutFile, content: Content): Content => CUT[file](content as never);

function firstNightsOf<Night>(nights: readonly Night[]): readonly Night[] {
  return nights.slice(0, NIGHTS_OF_THE_DEMO);
}

// ---------------------------------------------------------------- texts
/** Every text in a value. */
export function textsOf(value: unknown): T[] {
  if (Array.isArray(value)) return value.flatMap(textsOf);
  if (typeof value !== 'object' || value === null) return [];
  if ('en' in value && 'es' in value) return [value as T];
  return Object.values(value).flatMap(textsOf);
}

const idOf = ({ en, es }: T): string => `${en}|${es}`;

/** The texts that are in the full game and not in the demo. `elsewhere`: the source of all other files. One that is said there as well stays. */
export function lostTexts(before: readonly T[], after: readonly T[], elsewhere: string): T[] {
  const stays = new Set(after.map(idOf));
  const isSaidElsewhere = ({ en }: T): boolean => elsewhere.includes(en.replaceAll("'", "\\'"));
  const lost = before.filter((text) => text.en && !stays.has(idOf(text)) && !isSaidElsewhere(text));
  return [...new Map(lost.map((text) => [idOf(text), text])).values()];
}

const fileOf = (name: string): string => join(CONTENT, `${name}.ts`);

/** A dev server that runs for hours must not keep an old version. */
async function read(file: string): Promise<Content> {
  const version = statSync(file).mtimeMs;
  return { ...((await import(`${pathToFileURL(file).href}?${version}`)) as Content) };
}

async function whatIsLost(): Promise<T[]> {
  const cutFiles = CUT_FILES.map(fileOf);
  const before = await Promise.all(cutFiles.map(read));
  const after = CUT_FILES.map((file, i) => whatStaysOf(file, before[i]));
  const elsewhere = filesIn(SOURCES)
    .filter((file) => file.endsWith('.ts') && !isTranslation(file) && !cutFiles.includes(file))
    .map((file) => readFileSync(file, 'utf8'));
  return lostTexts(textsOf(before), textsOf(after), elsewhere.join('\n'));
}

// ---------------------------------------------------------------- files
function filesIn(folder: string): string[] {
  const entries = readdirSync(folder, { recursive: true, withFileTypes: true });
  return entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
}

const isTranslation = (file: string): boolean => file.startsWith(join(CONTENT, 'lang'));

/** `path` counts from the public folder. */
const isLeftOut = (path: string): boolean => LEFT_OUT.some((pattern) => pattern.test(path));

const leftOutFilesIn = (folder: string): string[] =>
  filesIn(folder).filter((file) => isLeftOut(relative(folder, file).replaceAll('\\', '/')));

/** What Vite gets to see instead of this file, or null if it stays as it is. */
async function sourceForTheDemo(file: string): Promise<string | null> {
  const cut = CUT_FILES.find((name) => fileOf(name) === file);
  if (cut) return asModule(whatStaysOf(cut, await read(file)));
  if (!isTranslation(file)) return null;
  const lost = new Set((await whatIsLost()).flatMap((text) => [text.en, idOf(text)]));
  const { default: book } = (await read(file)) as { default: Record<string, string> };
  return asModule({ default: Object.fromEntries(Object.entries(book).filter(([id]) => !lost.has(id))) });
}

function asModule(content: Content): string {
  const lines = Object.entries(content).map(([name, value]) => {
    const data = JSON.stringify(value);
    return name === 'default' ? `export default ${data};` : `export const ${name} = ${data};`;
  });
  return lines.join('\n') || 'export {};';
}

// ---------------------------------------------------------------- the check of a finished build
/** Lost lines that are still in there, in English or in Spanish. */
async function leaksIn(dist: string): Promise<string[]> {
  const scripts = filesIn(join(dist, 'assets')).filter((file) => file.endsWith('.js'));
  const code = scripts.map((file) => readFileSync(file, 'utf8')).join('\n');
  const plain = code.replace(/\\(['"`$])/g, '$1').replaceAll('\\n', '\n');
  const lost = (await whatIsLost()).flatMap(({ en, es }) => [en, es]);
  return lost.filter((line) => line.length > LONG_ENOUGH && plain.includes(line));
}

/** For vite.config.ts, in the mode "demo" only. */
export function demo(): Plugin {
  let dist = '';
  let isBuild = false;
  return {
    name: 'demo',
    enforce: 'pre',
    configResolved(config) {
      dist = resolve(config.root, config.build.outDir);
      isBuild = config.command === 'build';
    },
    load: (id) => sourceForTheDemo(resolve(id.split('?')[0])),
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = decodeURI((request.url ?? '').split('?')[0]).replace(/^\//, '');
        if (!isLeftOut(path)) return next();
        response.statusCode = 404;
        response.end();
      });
    },
    async closeBundle() {
      if (!isBuild || !existsSync(join(dist, 'assets'))) return;
      const files = leftOutFilesIn(dist);
      for (const file of files) rmSync(file);
      const leaks = await leaksIn(dist);
      if (leaks.length)
        throw new Error(`The demo still contains ${leaks.length} lines:\n  ${leaks.join('\n  ')}`);
      console.log(`demo: ${(await whatIsLost()).length} texts and ${files.length} files are not in it`);
    },
  };
}

const isCalledByHand = process.argv[1] && resolve(process.argv[1]) === import.meta.filename;
if (isCalledByHand) {
  console.log(`${(await whatIsLost()).length} texts are not in the demo, and these files:`);
  const folder = join(ROOT, 'public');
  for (const file of leftOutFilesIn(folder)) console.log(`  ${relative(folder, file)}`);
}
