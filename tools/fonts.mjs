/**
 * The letters of the languages for which the Latin fonts are not enough. A Chinese font is up to 8 MB; what the game needs of it is a tenth of that.
 *
 *   node tools/fonts.mjs <zh|ja|names|pt|all> [--src <folder with the TTF files>]
 *
 * Reads every text of the language (src/content/lang/<lang>.ts, and the translators' lists in tools/lang/<lang>, in case the book is older than they are)
 * and writes src/ui/fonts/<lang>-<role>.woff2 with these signs and a few more. Says which signs a font does not have and who helps out.
 * Run it again whenever a text has changed: tests/langs.test.ts notices a sign without a letter. pt writes nothing, it only looks whether the Latin fonts have every accent.
 *
 * The big fonts are not in the repository. Without --src they come from npm (the packages in fonts/originals.mjs), once, into release/.downloads/fonts.
 * How the fonts are used, how big they are drawn and where they sit on the line stands in src/ui/fonts/<lang>.css.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { FONTS, fontsIn, original } from './fonts/originals.mjs';
import { moveMarks } from './fonts/position.mjs';
import { ACCENTS, CLEAR, NAMES, SYMBOLS, used, wanted } from './fonts/signs.mjs';
import { signsIn } from './fonts/table.mjs';

export { signsIn };

const PROJECT = resolve(import.meta.dirname, '..');
const OUT = join(PROJECT, 'src/ui/fonts');

/**
 * The files of a language by role. When a sign is missing in one of them, the css asks the others in this order. `rest` has nothing but the signs that
 * Chinese fonts leave out: notes, stars, hearts. `pen` has the signs of CLEAR. In `names` the roles are the languages whose names are written.
 */
export const SETS = {
  zh: {
    body: 'zcool-kuaile',
    hand: 'long-cang',
    num: 'zcool-qingke-huangyou',
    rest: 'rocknroll-one',
    pen: 'yomogi',
  },
  ja: { body: 'yusei-magic', hand: 'yomogi', num: 'rocknroll-one', title: 'reggae-one' },
  names: { zh: 'zcool-kuaile', ja: 'yusei-magic' },
};
/** They only help out. Nobody expects every sign in them. */
const HELPERS = ['rest', 'pen'];

/** What src/ui/ui.ts loads for everybody. Latin letters come from here in every language. */
export const LATIN = [
  'itim/files/itim-latin-400',
  'itim/files/itim-latin-ext-400',
  'caveat-brush/files/caveat-brush-latin-400',
  'caveat-brush/files/caveat-brush-latin-ext-400',
  'londrina-solid/files/londrina-solid-latin-400',
  'grenze-gotisch/files/grenze-gotisch-latin-700',
  'grenze-gotisch/files/grenze-gotisch-latin-ext-700',
];
const latinSigns = (font) => signsIn(join(PROJECT, 'node_modules/@fontsource', `${font}-normal.woff2`));
/** Languages with Latin letters. They have no files of their own. */
const LATIN_LANGUAGES = ['pt', 'es', 'en'];

async function main() {
  const [what, ...rest] = process.argv.slice(2);
  const languages = what === 'all' ? ['pt', ...Object.keys(SETS)] : [what];
  if (!languages.every((lang) => SETS[lang] || LATIN_LANGUAGES.includes(lang))) {
    console.log('node tools/fonts.mjs <zh|ja|names|pt|all> [--src <folder with the TTF files>]');
    process.exit(2);
  }
  const at = rest.indexOf('--src');
  const source = at < 0 ? undefined : resolve(rest[at + 1] ?? '.');
  if (source) console.log(`originals from ${relative(process.cwd(), source) || '.'}`);

  for (const lang of languages) {
    const isComplete = SETS[lang] ? await make(lang, source) : await look(lang);
    if (!isComplete) process.exitCode = 1;
  }
}

// ------------------------------------------------------------------ a language with files of its own

/** Writes its files. False: none of them has all of its signs. */
async function make(lang, source) {
  const isNames = lang === 'names';
  const { signs, from } = isNames ? { signs: new Set() } : await used(lang);
  if (isNames) console.log('names: the names of the languages, for the options');
  else sayWhatIsUsed(lang, signs, from);

  mkdirSync(join(OUT, 'licences'), { recursive: true });
  /** By role: what is in the finished files. */
  const files = {};
  let bytes = 0;
  for (const [role, id] of Object.entries(SETS[lang])) {
    const ttf = original(id, source);
    const file = join(OUT, `${lang}-${role}.woff2`);
    const size = await cutDown(id, ttf, signsFor(lang, role, signs, files), file);
    copyLicence(id, ttf);
    files[role] = signsIn(file);
    bytes += size;
    const howMany = String(files[role].size).padStart(5);
    console.log(`  ${basename(file).padEnd(14)} ${kilobytes(size)}  ${howMany} signs  ${FONTS[id].name}`);
  }
  console.log(`  together       ${kilobytes(bytes)}`);
  return isNames || hasEverything(SETS[lang], signs, files, source);
}

function sayWhatIsUsed(lang, signs, from) {
  console.log(`${lang}: ${signs.size} different signs in ${from.join(', ') || 'no text at all so far'}`);
}

/** `files` are the ones that are finished: `rest` takes what none of them has. */
function signsFor(lang, role, signs, files) {
  if (lang === 'names') return [...NAMES[role]];
  if (role === 'pen') return [...CLEAR];
  if (role === 'rest') return [...SYMBOLS, ...[...signs].filter((sign) => !isIn(Object.values(files), sign))];
  return [...wanted(lang, signs)];
}

/** `font` is what signsIn() found in a file. */
const has = (font, sign) => font.has(sign.codePointAt(0));
const isIn = (fonts, sign) => fonts.some((font) => has(font, sign));

/** Hints for screens with big pixels, vertical forms and old variants stay behind. What moves letters closer together comes along. */
const KEEP = {
  targetFormat: 'woff2',
  noHinting: true,
  noLayoutClosure: true,
  keepFeatures: ['kern', 'palt', 'halt', 'liga', 'ccmp', 'locl', 'mark', 'mkmk'],
  preserveNameIds: [13, 14],
};

/** Writes a font that has only these signs. Returns its size in bytes. */
async function cutDown(id, ttf, signs, file) {
  const { default: subset } = await import('subset-font');
  const there = signsIn(ttf);
  const text = signs.filter((sign) => has(there, sign)).join('');
  const font = await subset(moveMarks(id, readFileSync(ttf)), text, KEEP);
  writeFileSync(file, font);
  return font.length;
}

/** In the packages from npm it lies beside the folder with the TTF file. */
function copyLicence(id, ttf) {
  const licence = join(resolve(ttf, '../..'), 'LICENSE_FONT');
  if (!existsSync(licence)) return;
  const text = readFileSync(licence, 'utf8').replaceAll('\r\n', '\n').trim();
  writeFileSync(join(OUT, 'licences', `${FONTS[id].name}.txt`), `${text}\n`);
}

const kilobytes = (bytes) => `${(bytes / 1024).toFixed(0)} KB`.padStart(7);

// ------------------------------------------------------------------ is every sign there?

function hasEverything(set, signs, files, source) {
  const latin = LATIN.map(latinSigns);
  for (const role of Object.keys(set)) {
    if (HELPERS.includes(role)) continue;
    const missing = [...signs].filter((sign) => !isIn([files[role], ...latin], sign));
    sayWhoHelpsOut(set, role, missing, files);
  }
  const nowhere = [...signs].filter((sign) => !isIn([...Object.values(files), ...latin], sign));
  if (nowhere.length) sayWhatIsMissing(nowhere, source);
  return !nowhere.length;
}

/** The css takes the first file that has the sign. */
function sayWhoHelpsOut(set, role, missing, files) {
  const byHelper = new Map();
  for (const sign of missing) {
    const helper = Object.keys(set).find((other) => has(files[other], sign));
    byHelper.set(helper, [...(byHelper.get(helper) ?? []), sign]);
  }
  for (const [helper, signs] of byHelper) {
    const drawnBy = helper ? `: drawn by ${FONTS[set[helper]].name}` : '';
    console.log(`  ${FONTS[set[role]].name} does not have ${shorten(signs)}${drawnBy}`);
  }
}

function sayWhatIsMissing(signs, source) {
  const list = signs.map((sign) => `${sign} (U+${sign.codePointAt(0).toString(16).toUpperCase()})`);
  console.log(
    `  IN NONE OF THE FILES: ${list.join(', ')}. Choose another word, or a font for \`rest\` in SETS that has it.`,
  );
  for (const file of source ? fontsIn(source) : []) {
    const there = signsIn(file);
    const found = signs.filter((sign) => has(there, sign));
    if (found.length) console.log(`    ${basename(file)} has ${found.join('')}`);
  }
}

const shorten = (signs) =>
  signs.length > 60 ? `${signs.slice(0, 60).join('')} and ${signs.length - 60} more` : signs.join('');

// ------------------------------------------------------------------ a language with Latin letters

/** It needs no files of its own, if the ones that everybody gets have all of its signs. */
async function look(lang) {
  const { signs, from } = await used(lang);
  sayWhatIsUsed(lang, signs, from);
  const needed = new Set([...signs, ...ACCENTS]);
  let isComplete = true;
  for (const font of new Set(LATIN.map((file) => file.split('/')[0]))) {
    const files = LATIN.filter((file) => file.startsWith(font)).map(latinSigns);
    const missing = [...needed].filter((sign) => !isIn(files, sign));
    if (missing.length) isComplete = false;
    console.log(
      `  ${font.padEnd(16)} ${missing.length ? `does not have ${shorten(missing)}` : 'has all of them'}`,
    );
  }
  return isComplete;
}

// The tests only ask for the lists above and for the signs of a file.
const isCalled = process.argv[1] && resolve(process.argv[1]) === import.meta.filename;
if (isCalled) await main();
