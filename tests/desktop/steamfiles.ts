/** What steam/files.mjs writes, and a strict reader for it. */

/** Node itself has to open this one: Vite would turn it into something else. */
const program = (await import(/* @vite-ignore */ new URL('../../steam/files.mjs', import.meta.url).href)) as {
  files(): Record<string, string>;
  languages: string[];
  waiting: Record<string, number>;
};

/** What stands in every file, by its path inside steam/. */
export const written = program.files();
/** The languages that Steam hears of, in Steam's words. */
export const languages = program.languages;
/** Languages of the game that are only half translated. */
export const waiting = program.waiting;

// ------------------------------------------------------------------ Valve's text format

/** A name with a word behind it, or with a list in { }. The same name can come several times. */
export type Entry = [name: string, value: string | Entry[]];

/** What this reader refuses, steamcmd may read wrongly. */
export function readVdf(text: string): Entry[] {
  const words = splitIntoWords(text);
  let next = 0;

  function list(inner: boolean): Entry[] {
    const entries: Entry[] = [];
    for (;;) {
      const word = words[next++];
      if (!word) {
        if (inner) throw new Error('} is missing');
        return entries;
      }
      if (word === '}' && inner) return entries;
      if (typeof word === 'string') throw new Error(`not expected: ${word}`);
      entries.push([word.quoted, value(word.quoted)]);
    }
  }

  function value(name: string): string | Entry[] {
    const word = words[next++];
    if (word === '{') return list(true);
    if (!word || typeof word === 'string') throw new Error(`no value for ${name}`);
    return word.quoted;
  }

  return list(false);
}

/** Braces and everything else that stands without quotes as it is, the rest as { quoted }. Spaces and comments are gone. */
function splitIntoWords(text: string): (string | { quoted: string })[] {
  const words: (string | { quoted: string })[] = [];
  for (const [word, quoted] of text.matchAll(/\s+|\/\/[^\n]*|"([^"\n]*)"|./g)) {
    if (quoted !== undefined) words.push({ quoted });
    else if (!/^(\s|\/\/)/.test(word)) words.push(word);
  }
  return words;
}

/** Every value that is reached over these names, in the order of the file. */
export function find(entries: Entry[], ...names: string[]): (string | Entry[])[] {
  let found: (string | Entry[])[] = [entries];
  for (const name of names)
    found = found.flatMap((block) =>
      typeof block === 'string' ? [] : block.filter((entry) => entry[0] === name).map((entry) => entry[1]),
    );
  return found;
}

/** The same, for lists. */
export const findLists = (entries: Entry[], ...names: string[]): Entry[][] =>
  find(entries, ...names).filter((value) => typeof value !== 'string');

/** The same, for single words. */
export const findWords = (entries: Entry[], ...names: string[]): string[] =>
  find(entries, ...names).filter((value) => typeof value === 'string');
