import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
vi.hoisted(() => { const x = globalThis as { document?: unknown; window?: unknown }; x.document ??= { baseURI: 'http://localhost/', documentElement: {} }; x.window ??= x; }); // no page here, only the words of one
import { endings } from '../src/content/index.ts';
import type { Beat } from '../src/content/types.ts';
import { LANGS, marked, setBook, setLang, tr, type Lang, type T } from '../src/engine/i18n.ts';
import { fold, glue, small, weigh, words } from '../src/engine/words.ts';
import { marks, ROWS, steamName } from '../src/scenes/draw.ts';
import { answer, messages } from '../src/scenes/ending/shows.ts';

const top = path.resolve(import.meta.dirname, '..'), at = (f: string): string => path.join(top, 'src', f);
const tool = await import(/* @vite-ignore */ new URL('../tools/fonts.mjs', import.meta.url).href) as { SETS: Record<string, Record<string, string>>; LATIN: string[]; signsIn(file: string): Set<number> };
const books: Partial<Record<Lang, Record<string, string>>> = {}; for (const { id } of LANGS) if (fs.existsSync(at(`content/lang/${id}.ts`))) books[id] = ((await import(/* @vite-ignore */ new URL(`../src/content/lang/${id}.ts`, import.meta.url).href)) as { default: Record<string, string> }).default;
/** The languages whose book is there. Without one the game does not offer the language. */
const written = Object.entries(books) as [Lang, Record<string, string>][]; for (const [l, b] of written) setBook(l, b);
const latin = tool.LATIN.map((f) => tool.signsIn(path.join(top, 'node_modules/@fontsource', `${f}-normal.woff2`))), files = (l: string): Record<string, Set<number>> => Object.fromEntries(Object.keys(tool.SETS[l] ?? {}).map((role) => [role, tool.signsIn(at(`ui/fonts/${l}-${role}.woff2`))]));
const lost = (text: string, sets: Set<number>[]): string => [...new Set(text)].filter((c) => c.codePointAt(0)! >= 32 && !sets.some((s) => s.has(c.codePointAt(0)!))).join('');
/** A key of a book is the English text, or English|Spanish. */
const source = (key: string): T => { const [en, es] = key.split('|'); return { en: en!, es: es ?? '' }; }, slots = (s: string): string => (s.match(/\{\w+\}/g) ?? []).sort().join();
const flat = (l: readonly Beat[]): Beat[] => l.flatMap((b) => ('if' in b ? [...flat(b.then), ...flat(b.else ?? [])] : 'ask' in b ? b.ask.flatMap((c) => flat(c.then ?? [])) : [b])), told = (id: string): T[] => flat(endings.find((e) => e.id === id)!.beats).flatMap((b) => ('tell' in b ? [b.tell] : []));

describe('letters', () => {
  for (const [l, book] of written) it(`${l}: every sign of the book is in the font files (if not: node tools/fonts.mjs ${l})`, () => { expect(lost(Object.values(book).join(''), [...Object.values(files(l)), ...latin])).toBe(''); });
  it('the names of the languages are there in every language', () => { const mine = files('names'); for (const { id, name } of LANGS) expect(lost(name, mine[id] ? [mine[id]] : latin), id).toBe(''); });
  it('the css of a language asks for the files that exist, and every font came with its licence', () => {
    for (const l of ['zh', 'ja']) { const css = fs.readFileSync(at(`ui/fonts/${l}.css`), 'utf8'), asked = [...css.matchAll(/url\('\.\/([\w-]+\.woff2)'\)/g)].map((m) => m[1]!); expect([...new Set(asked)].sort()).toEqual(Object.keys(tool.SETS[l]!).map((r) => `${l}-${r}.woff2`).sort()); for (const role of ['title', 'num', 'body', 'hand']) expect(css).toContain(`--${role}:`); }
    const fonts = new Set(Object.values(tool.SETS).flatMap((s) => Object.values(s))), have = fs.readdirSync(at('ui/fonts/licences')).map((f) => f.replace('.txt', '').toLowerCase().replaceAll(' ', '-')); expect(have.sort()).toEqual([...fonts].sort()); for (const f of fs.readdirSync(at('ui/fonts/licences'))) expect(fs.readFileSync(at(`ui/fonts/licences/${f}`), 'utf8')).toMatch(/SIL Open Font License,\s+Version 1\.1/);
  });
});

describe('books', () => {
  for (const [l, book] of written) it(`${l}: no star on the screen, no slot lost`, () => {
    setLang(l); const cjk = l === 'zh' || l === 'ja'; for (const [k, x] of Object.entries(book)) {
      const t = source(k); expect(slots(x), k).toBe(slots(t.en)); expect(tr(t), k).not.toContain('*'); const cut = words(marked(t), l); expect(cut.map((w) => w.s).join(''), k).not.toMatch(/[*\p{Co}]/u);
      if (cjk) expect((x.split('*').length - 1) % 2, `a star without its partner: ${x}`).toBe(0); else expect(x, k).not.toContain('*');
    } setLang('en');
  });
  for (const [l] of written) it(`${l}: what the endings take apart can be taken apart`, () => {
    setLang(l); const done = (list: T[]): boolean => list.every((t) => tr(t) !== t.en); const moon = told('moonrise'), knock = told('knock');
    if (done(moon)) { const all = moon.flatMap((t) => messages(tr(t)).list); expect(all.map((x) => x.time)).toEqual(['9:02', '9:40', '10:15', '10:16', '11:31', '11:32']); for (const t of moon) if (/^Noa: "/.test(t.en)) expect(answer(tr(t)), tr(t)).toBeTruthy(); }
    for (const t of knock) if (t.en.startsWith('Nine days later') && tr(t) !== t.en) expect(tr(t).split(/(?<=[.。])\s*/).filter(Boolean).length, `three sentences, please: ${tr(t)}`).toBeGreaterThanOrEqual(3); setLang('en');
  });
});

describe('the name', () => {
  it('has a grid in every language that a thumb and a pad can use, and letters for it', () => {
    expect(Object.keys(ROWS).sort()).toEqual(LANGS.map((l) => l.id).sort());
    for (const { id } of LANGS) { const rows = ROWS[id], all = rows.join('').replaceAll(' ', ''); expect(rows.length).toBeLessThanOrEqual(5); for (const r of rows) expect([...r].length, id).toBeLessThanOrEqual(13); expect(new Set(all).size, id).toBe([...all].length); expect(lost(all, [...Object.values(files(id)).slice(0, 3), ...latin]), id).toBe(''); if (id !== 'ja') for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') expect(all).toContain(c); }
    for (const c of 'ÁÂÃÇÉÊÍÓÔÕÚ') expect(ROWS.pt.join('')).toContain(c); expect(ROWS.es.join('')).toContain('Ñ');
  });
  it('every sound of Japanese can be put together', () => {
    const keys = new Set(ROWS.ja.join('').replaceAll(' ', '')), can = new Set(keys); for (const k of keys) for (const m of ['゛', '゜'] as const) { const x = marks(k, m); if (x) can.add(x); } for (let c = 0x30a1; c <= 0x30f4; c++) if (!'ヮヰヱ'.includes(String.fromCharCode(c))) expect([...can].join('')).toContain(String.fromCharCode(c));
    expect(marks('ケンタ', '゛')).toBe('ケンダ'); expect(marks('ケンダ', '゛')).toBe('ケンタ'); expect(marks('ハ', '゜')).toBe('パ'); expect(marks('バ', '゜')).toBe('パ'); expect(marks('ウ', '゛')).toBe('ヴ'); for (const x of ['', 'ン', 'ー', 'A', 'ア']) expect(marks(x, '゛')).toBeNull(); expect(marks('カ', '゜')).toBeNull();
  });
  it('comes from Steam as it is, twelve signs at most', () => { expect(steamName('  DarkMoth 99 the great ')).toBe('DarkMoth 99'); expect(steamName('暗夜飞蛾')).toBe('暗夜飞蛾'); expect(steamName('A\u202eB\nC')).toBe('ABC'); expect([...new Intl.Segmenter().segment(steamName('👩‍👩‍👧'.repeat(20)))].length).toBe(12); for (const x of [null, undefined, '', '   ']) expect(steamName(x)).toBe(''); });
  it('is never loud and never full of stars, whatever somebody is called', () => { for (const l of ['en', 'ja'] as const) { setLang(l); const cut = words(marked({ en: 'a test for {name}.', es: 'una prueba para {name}.' }, { name: 'DARK *MOTH*' }), l); expect(cut.some((w) => w.loud), l).toBe(false); expect(cut.map((w) => w.s).join('')).toBe('a test for DARK *MOTH*.'); } setLang('en'); });
  it('has small letters in her handwriting', () => { expect(small('Ávila', 'pt')).toBe('ávila'); expect(small('ルミ', 'ja')).toBe('るみ'); expect(small('ケント', 'zh')).toBe('ケント'); expect(small('ジョー', 'ja')).toBe('じょー'); });
});

describe('words', () => {
  const cut = (s: string, l: Lang): string => words(s, l).map((w) => (w.loud ? `<${w.s}>` : w.s)).join('|');
  it('capitals are loud, and stars where there are none', () => { expect(cut('I am NOT a thief.', 'en')).toBe('I| |am| |<NOT>| |a| |thief.'); expect(words('我*不是*小偷。', 'zh').filter((w) => w.loud).map((w) => w.s).join('')).toBe('不是'); expect(words('「*うそ*」よ。', 'ja').filter((w) => w.loud).map((w) => w.s).join('')).toContain('うそ'); });
  it('no line can start with 。 or end with 「', () => { for (const [s, l] of [['她说：“好吧。”然后走了！', 'zh'], ['「ねえ、いま何時？」 3時4分。', 'ja']] as const) for (const w of words(s, l)) { expect(w.s).not.toMatch(/^[。，、！？：”」）]/); expect(w.s).not.toMatch(/[“「（]$/); } });
  it('does not tear the words of this game', () => {
    for (const [s, l, w] of [['有人把自行车靠在我身上。', 'zh', '自行车'], ['一样能闻到整条街。', 'zh', '整条街'], ['有一张牌配不成对。', 'zh', '一张牌'], ['このままクローゼットにいてもいいのよ。', 'ja', 'クローゼット'], ['まだ追い出されていない。', 'ja', '追い出'], ['きっと礼儀正しいよ', 'ja', '礼儀正しい'], ['だれも言ってくれなかった', 'ja', 'なかった'], ['她的身份证还在你这儿。', 'zh', '身份证'], ['它明明天天跟着我回家。', 'zh', '天天'], ['かならずもどってくる。', 'ja', 'もどってくる'], ['最後に『停電』を持っていたら負け。', 'ja', '『停電』を'], ['羽がよろこびすぎて', 'ja', 'よろこび']] as const) expect(cut(s, l).split('|').some((x) => x.includes(w)), cut(s, l)).toBe(true);
  });
  it('keeps a word whole when only half of it is loud', () => { for (const [s, l] of [['睡不着？真*巧*。', 'zh'], ['*六*楼。', 'zh'], ['わたし*も*！', 'ja']] as const) expect(words(s, l).some((w) => w.hangs), s).toBe(true); expect(words('这张*牌*。', 'zh').filter((w) => w.loud).map((w) => w.s)).toEqual(['牌。']); });
  it('ends a line where a reader would stop, with no more lines than necessary', () => {
    const at = (s: string, wide: number, l: Lang = 'zh'): string => { let x = 0; const p = words(s, l).map((w) => { const e = { s: w.s, x, w: w.s.length }; x += w.s.length; return e; }), ends = fold(p, wide); return p.map((e, i) => e.s + (ends.includes(i) ? '/' : '')).join(''); };
    expect(at('家规。一、不许拍手', 8)).toBe('家规。/一、不许拍手'); expect(at('你打烊了。所以我敲了门', 9)).toBe('你打烊了。/所以我敲了门'); expect(at('夜中の3時に、だれかが窓をたたく。', 10, 'ja')).toBe('夜中の3時に、/だれかが窓をたたく。'); expect(at('还是刚才那张。', 9)).toBe('还是刚才那张。');
  });
  it('puts a space between two sentences only where there is one', () => { expect(glue('pt', 'Oi.', '', 'Tudo?')).toBe('Oi. Tudo?'); expect(glue('zh', '好。', '走吧。')).toBe('好。走吧。'); expect(glue('ja', 'ねえ！', 'いこう。')).toBe('ねえ！ いこう。'); });
  it('a sign of Chinese weighs two letters, a star nothing', () => { expect(weigh('lamp')).toBe(4); expect(weigh('*灯*')).toBeCloseTo(2.1); expect(weigh('ランプ')).toBeCloseTo(6.3); });
  it('reads Noa in every kind of quotation marks', () => {
    for (const s of ['9:02: "coffee?" 9:40: “hm”', '9:02：“咖啡？”，9:40：“嗯”', '9時2分「コーヒー？」、9時40分「うん」']) expect(messages(s).list.map((x) => x.time), s).toEqual(['9:02', '9:40']);
    for (const [s, a] of [['Noa: "how much"', 'how much'], ['诺亚：“多少钱”', '多少钱'], ['ノア「いくら」', 'いくら']] as const) expect(answer(s)).toBe(a); expect(answer('She says nothing.')).toBeNull();
  });
});
