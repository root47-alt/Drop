/**
 * The free demo has nights 0 to 3 (src/content/demo.ts). This takes the rest out of its build, so that nobody can read the end of the story in its files
 * or make the full game out of it: later nights and evenings, twelve of the endings, the endless mode, all lines for a second week, their translations, their pictures and their music.
 *   npm run build:demo             vite build --mode demo  ->  dist-demo, then checks that none of the removed lines is in there
 *   npx vite --mode demo           the demo in the browser while working on it. A picture that is not in the demo answers 404, as it would later
 *   node tools/demo.ts             what is taken out, counted
 */
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';
import { LAST_NIGHT, LATER } from '../src/content/demo.ts';
import type { Dare, Ending, EveningScript, T, Truth } from '../src/content/types.ts';

const root = resolve(import.meta.dirname, '..'), CONTENT = join(root, 'src/content'), WHOLE = ['goodnight', 'lightsout'], blank: T = { en: '', es: '' }, unknown: T = { en: '???', es: '???' };
type Mod = Record<string, unknown>;
/** What stays of a file. The game copes with everything that is missing (src/content/index.ts). A truth or a dare of a later night keeps its place, so that "all of them" stays out of reach. */
const CUT: Record<string, (m: Mod) => Mod> = {
  night4: () => ({}), night5: () => ({}), night6: () => ({}), night7: () => ({}), insomnia: () => ({}),
  evenings: (m) => ({ evenings: (m.evenings as EveningScript[]).filter((e) => e.day < LAST_NIGHT) }),
  endings: (m) => ({ endings: (m.endings as Ending[]).map((e) => (WHOLE.includes(e.id) ? e : { id: e.id, n: e.n, name: unknown, hint: e.hint, beats: [], closer: blank })) }),
  relight: (m) => ({ relight: m.relight, short: Object.fromEntries(Object.entries(m.short as Record<string, unknown>).filter(([k]) => parseInt(k) <= LAST_NIGHT)) }),
  presents: (m) => ({ asks: m.asks, askedAll: m.askedAll }),
  truths: (m) => ({ truths: (m.truths as Truth[]).map((x) => (x.from > LAST_NIGHT ? { id: x.id, from: x.from, q: blank, a: [] } : x)) }),
  dares: (m) => ({ silentDares: [], dares: (m.dares as Dare[]).map((x) => (x.from > LAST_NIGHT ? { id: x.id, from: x.from, t: blank, beats: [] } : x)) }),
};
/** The files with lines for a second week. Nobody gets that far here. */
const AGAIN = /^(night[0-3]|truths|dares|evenings|endings)$/;
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
/** Takes out what is only said in a second week: `enterAgain`, `leaveAgain`, and the first half of every { if: { again: true } }. */
const once = (x: unknown): unknown => {
  if (Array.isArray(x)) return x.flatMap((b) => (isObj(b) && isObj(b.if) && b.if.again === true ? (once(b.else ?? []) as unknown[]) : [once(b)]));
  if (!isObj(x)) return x; return Object.fromEntries(Object.entries(x).filter(([k]) => !/^(enter|leave)Again$/.test(k)).map(([k, v]) => [k, once(v)]));
};
/** Words of the endings outside src/content: her own credits after WINNER, and the correction after the last knock on the door. */
const CREDITS = join(root, 'src/ui/strings_ending.ts'), LATE = { CORRECTION: [], FAKE: { title: blank, lines: [], last: blank } };
/** The scenes of the endings, by name. The rest of the code falls away with those that nobody calls. */
const SHOWS = join(root, 'src/scenes/ending/shows.ts'), ACTS = /(export const shows: Record<EndingId, Show> = \{)[^}]*\}/;
const names = readdirSync(CONTENT).filter((f) => f.endsWith('.ts') && f !== 'index.ts').map((f) => basename(f, '.ts')), touched = (n: string): boolean => n in CUT || AGAIN.test(n);
const read = async (file: string): Promise<Mod> => ({ ...((await import(`${pathToFileURL(file).href}?${statSync(file).mtimeMs}`)) as Mod) }); // a dev server that runs for hours must not keep an old version
const kept = async (n: string): Promise<Mod> => { const m = (CUT[n] ?? ((x: Mod) => x))(await read(join(CONTENT, `${n}.ts`))); return (AGAIN.test(n) ? once(m) : m) as Mod; };

/** Every text in a value. */
const texts = (x: unknown, out: T[] = []): T[] => { if (Array.isArray(x)) for (const y of x) texts(y, out); else if (isObj(x)) { if (typeof x.en === 'string' && typeof x.es === 'string') out.push(x as unknown as T); else for (const y of Object.values(x)) texts(y, out); } return out; };
const key = (t: T): string => `${t.en}|${t.es}`;
/** The texts that are in the full game and not in the demo. One that is also said somewhere else stays. */
export async function gone(): Promise<T[]> {
  const stay = new Set<string>(), out = new Map<string, T>(); for (const n of names) if (touched(n)) for (const x of texts(await kept(n))) stay.add(key(x));
  const rest = [...walk(join(root, 'src'))].filter((f) => f.endsWith('.ts') && !/[\\/](lang|lab)[\\/]/.test(f) && !(f.startsWith(CONTENT) && touched(basename(f, '.ts'))) && f !== CREDITS).map((f) => readFileSync(f, 'utf8')).join('\n') + JSON.stringify(Object.entries(await read(CREDITS)).filter(([k]) => !(k in LATE)));
  const late = await read(CREDITS), had = names.filter(touched).map((n) => join(CONTENT, `${n}.ts`)), said = [...(await Promise.all(had.map(read))).flatMap((m) => texts(m)), ...texts([late.CORRECTION, late.FAKE])];
  for (const x of said) if (x.en && !stay.has(key(x)) && !rest.includes(JSON.stringify(x.en).slice(1, -1)) && !rest.includes(x.en.replaceAll("'", "\\'"))) out.set(key(x), x);
  return [...out.values()];
}
function* walk(dir: string): Generator<string> { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) yield* walk(p); else yield p; } }

/** Looks for the removed lines in a finished build. Short ones ("Go.", "???") may be there by chance. */
export async function leaks(dist: string): Promise<string[]> {
  const js = [...walk(join(dist, 'assets'))].filter((f) => f.endsWith('.js')).map((f) => readFileSync(f, 'utf8')).join('\n').replace(/\\(['"`$])/g, '$1').replace(/\\n/g, '\n');
  const whole = (await Promise.all(names.map((n) => (touched(n) ? kept(n) : read(join(CONTENT, `${n}.ts`)))))).flatMap((m) => texts(m)).flatMap((x) => [x.en, x.es]).join('\n');
  const bad = (await gone()).flatMap((x) => [x.en, x.es]).filter((s) => s.length > 14 && js.includes(s) && !whole.includes(s) /* a few words of it can be part of a line that stays */); return [...bad, ...[...walk(dist)].map((f) => relative(dist, f).replaceAll('\\', '/')).filter((f) => LATER.test(f))];
}

/** For vite.config.ts, in the mode "demo" only. */
export function demo(): Plugin {
  const module = (m: Mod): string => Object.entries(m).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`).join('\n') || 'export {};'; let out = '', making = false, books: Promise<Set<string>> | null = null;
  return {
    name: 'demo', enforce: 'pre',
    configResolved(c) { out = resolve(c.root, c.build.outDir); making = c.command === 'build'; },
    async load(id) {
      const file = resolve(id.split('?')[0]), n = basename(file, '.ts'); if (file === CREDITS) return module({ ...(await read(CREDITS)), ...LATE });
      if (file === SHOWS) { const s = readFileSync(file, 'utf8'); if (!ACTS.test(s)) throw new Error('tools/demo.ts does not find the table of the endings in shows.ts any more'); return s.replace(ACTS, `$1 ...Object.fromEntries(Object.keys(UNDER).map((k) => [k, { cues: {}, rest: () => {} } as Show])) as Record<EndingId, Show>, ${WHOLE.join(', ')} }`); }
      if (!file.endsWith('.ts') || !file.startsWith(CONTENT)) return null;
      if (/[\\/]lang[\\/]/.test(file)) { const drop = await (books ??= gone().then((l) => new Set(l.flatMap((x) => [x.en, key(x)])))), m = (await read(file)) as { default: Record<string, string> }; return `export default ${JSON.stringify(Object.fromEntries(Object.entries(m.default).filter(([k]) => !drop.has(k))))};`; }
      return touched(n) ? module(await kept(n)) : null;
    },
    configureServer(s) { s.middlewares.use((q, r, next) => { if (LATER.test(decodeURI((q.url ?? '').split('?')[0]).replace(/^\//, ''))) { r.statusCode = 404; r.end(); } else next(); }); },
    async closeBundle() {
      if (!making || !existsSync(join(out, 'assets'))) return; let n = 0, size = 0; for (const f of [...walk(out)]) if (LATER.test(relative(out, f).replaceAll('\\', '/'))) { n++; size += statSync(f).size; rmSync(f); }
      const bad = await leaks(out); if (bad.length) throw new Error(`The demo still contains ${bad.length} things of the later nights:\n  ${bad.slice(0, 20).join('\n  ')}`); console.log(`demo: ${(await gone()).length} texts and ${n} files (${Math.round(size / 1e5) / 10} MB) of the later nights are not in it`);
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const l = await gone(); console.log(`${l.length} texts, ${l.reduce((n, x) => n + x.en.split(/\s+/).length, 0)} words are not in the demo`); const files = [...walk(join(root, 'public'))].map((f) => relative(join(root, 'public'), f).replaceAll('\\', '/')).filter((f) => LATER.test(f)); console.log(`${files.length} files:\n  ${files.join('\n  ')}`);
  const d = join(root, 'dist-demo'); if (existsSync(d)) { const bad = await leaks(d); console.log(bad.length ? `STILL IN dist-demo:\n  ${bad.join('\n  ')}` : 'dist-demo is clean'); if (bad.length) process.exitCode = 1; }
}
