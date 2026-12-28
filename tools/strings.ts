/**
 * Every text of the game for translators, and the way back.
 *   node tools/strings.ts                    how many texts there are, per file
 *   node tools/strings.ts list <lang> <file…>  the texts of these files as a worklist (id, voice, English, Spanish, and what is translated so far)
 *   node tools/strings.ts build <lang>       tools/lang/<lang>/*.json  ->  src/content/lang/<lang>.ts, with a check of every line
 * A translation file is { "<id>": "<text>", … }. The id comes from the English and Spanish words, so a line that changes asks for a new translation.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, resolve } from 'node:path';
import { words } from '../src/engine/words.ts';
const root = resolve(import.meta.dirname, '..'),
  src = join(root, 'src');
export interface Entry {
  id: string;
  file: string;
  line: number;
  voice: string;
  en: string;
  es: string;
}
const files = (d: string): string[] =>
  readdirSync(d)
    .sort()
    .flatMap((f) => {
      const p = join(d, f);
      return statSync(p).isDirectory()
        ? /lab$|lang$/.test(p)
          ? []
          : files(p)
        : f.endsWith('.ts')
          ? [p]
          : [];
    });

/** Reads one quoted string that starts at i. */
function quoted(s: string, i: number): [string, number] | null {
  const q = s[i];
  if (q !== "'" && q !== '"' && q !== '`') return null;
  let j = i + 1;
  while (j < s.length && s[j] !== q) {
    if (s[j] === '\\') j++;
    j++;
  }
  const lit = s.slice(i, j + 1);
  if (q === '`' && lit.includes('${')) return null;
  return [new Function(`return ${lit}`)() as string, j + 1];
}
const skip = (s: string, i: number): number => {
  while (/[\s,]/.test(s[i] ?? '')) i++;
  return i;
};
export function collect(): Entry[] {
  const out: Entry[] = [],
    seen = new Set<string>();
  for (const p of files(src)) {
    const s = readFileSync(p, 'utf8'),
      file = relative(src, p);
    const re = /(?<![\w.$])t\(|\{\s*en:\s*/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(s))) {
      const a = quoted(s, skip(s, m.index + m[0].length));
      if (!a) continue;
      let i = skip(s, a[1]);
      if (m[0].includes('{')) {
        const k = /^es:\s*/.exec(s.slice(i, i + 12));
        if (!k) continue;
        i += k[0].length;
      }
      const b = quoted(s, i);
      if (!b) continue;
      const before = s.slice(Math.max(0, m.index - 40), m.index),
        voice = /(\w+):\s*\[?\s*$/.exec(before)?.[1] ?? '',
        [en, es] = [a[0], b[0]];
      const key = `${en}|${es}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: createHash('sha1').update(key).digest('hex').slice(0, 7),
        file,
        line: s.slice(0, m.index).split('\n').length,
        voice: voice === 't' ? 'choice' : voice,
        en,
        es,
      });
    }
  }
  return out;
}
const all = collect(),
  [cmd, lang, ...rest] = process.argv.slice(2),
  dir = join(root, 'tools/lang', lang ?? '');
const done = (): Record<string, string> => {
  const o: Record<string, string> = {};
  if (existsSync(dir))
    for (const f of readdirSync(dir)
      .filter((x) => x.endsWith('.json'))
      .sort())
      Object.assign(o, JSON.parse(readFileSync(join(dir, f), 'utf8')));
  return o;
};
if (!cmd) {
  const n = new Map<string, [number, number]>();
  for (const e of all) {
    const v = n.get(e.file) ?? [0, 0];
    n.set(e.file, [v[0] + 1, v[1] + e.en.split(/\s+/).length]);
  }
  for (const [f, [c, w]] of n)
    console.log(`${String(c).padStart(5)} texts ${String(w).padStart(6)} words  ${f}`);
  console.log(`${all.length} texts, ${all.reduce((k, e) => k + e.en.split(/\s+/).length, 0)} words`);
} else if (cmd === 'list') {
  const d = done();
  for (const e of all.filter((e) => !rest.length || rest.some((f) => e.file.endsWith(f))))
    console.log(
      `${e.id} ${e.file.split('/').pop()}:${e.line} [${e.voice}]\n   EN ${JSON.stringify(e.en)}\n   ES ${JSON.stringify(e.es)}${d[e.id] ? `\n   ${lang.toUpperCase()} ${JSON.stringify(d[e.id])}` : ''}`,
    );
} else if (cmd === 'build') {
  const d = done(),
    cjk = lang === 'zh' || lang === 'ja',
    bad: string[] = [],
    book: Record<string, string> = {};
  const per = new Map<string, Set<string>>();
  for (const e of all) (per.get(e.en) ?? per.set(e.en, new Set()).get(e.en)!).add(d[e.id] ?? '');
  const slots = (s: string): string => (s.match(/\{\w+\}/g) ?? []).sort().join();
  const LIMIT: Record<string, number> = cjk
    ? { say: 48, write: 56, tell: 84, choice: 17 }
    : { say: 105, write: 125, tell: 170, choice: 38 };
  for (const e of all) {
    const x = d[e.id],
      say = (m: string): void => {
        bad.push(
          `${e.id} ${e.file}:${e.line} [${e.voice}] ${m}\n     EN ${e.en}\n     ${lang.toUpperCase()} ${x ?? '-'}`,
        );
      };
    if (x === undefined) {
      say('not translated');
      continue;
    }
    if (!x.trim() && e.en.trim()) say('empty');
    if (slots(x) !== slots(e.en)) say('the {slots} are not the same');
    if ((x.split('*').length - 1) % 2) say('a * without its partner');
    if (LIMIT[e.voice] && [...x.replace(/\*/g, '')].length > LIMIT[e.voice])
      say(`too long: ${[...x].length} signs, at most ${LIMIT[e.voice]}`);
    if (/[—–]/.test(x)) say('dash');
    if (cjk && /[,.!?](?=\p{sc=Han}|\p{sc=Hiragana}|\p{sc=Katakana}|$)/u.test(x) && !/^[\x00-\x7f]*$/.test(x))
      say('use 。，！？ instead of . , ! ?');
    if (e.voice === 'write' && !cjk && /\p{Lu}/u.test(x)) say('capital letter in her own handwriting');
    if (cjk) {
      const long = words(x, lang as 'zh').find((w) => [...w.s].length > 12 && !/^[\x00-\x7f]*$/.test(w.s));
      if (long) say(`a piece of ${[...long.s].length} signs cannot be broken: ${long.s}`);
    }
    book[per.get(e.en)!.size > 1 ? `${e.en}|${e.es}` : e.en] = x;
  }
  const ids = new Set(all.map((e) => e.id)),
    old = Object.keys(d).filter((k) => !ids.has(k));
  mkdirSync(join(src, 'content/lang'), { recursive: true });
  writeFileSync(
    join(src, `content/lang/${lang}.ts`),
    `// Made by tools/strings.ts from tools/lang/${lang}. Change it there.\nconst book: Record<string, string> = {\n${Object.entries(
      book,
    )
      .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
      .join('\n')}\n};\nexport default book;\n`,
  );
  console.log(
    `${Object.keys(book).length} of ${all.length} texts in ${lang}, ${bad.length} remarks, ${old.length} translations of lines that no longer exist`,
  );
  for (const b of bad.slice(0, rest.includes('--all') ? 1e9 : 40)) console.log('  ' + b);
  if (bad.length) process.exitCode = 1;
}
