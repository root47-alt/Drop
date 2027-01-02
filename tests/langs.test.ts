/** The other languages: every sign has a letter in the font files, no text has lost anything, and lines end where a reader would stop. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { LANGS, marked, setBook, setLang, tr, type Lang, type T } from '../src/engine/i18n.ts';
import { fold, glue, weigh, words } from '../src/engine/words.ts';
import { collect } from '../tools/strings/collect.ts';

type Book = Record<string, string>;
type Signs = Set<number>;

vi.stubGlobal('document', { documentElement: {} }); // it is told about a new language, but here is no page

const TOP = path.resolve(import.meta.dirname, '..');
const inSrc = (file: string): string => path.join(TOP, 'src', file);
const fontTool = (await import(/* @vite-ignore */ new URL('../tools/fonts.mjs', import.meta.url).href)) as {
  SETS: Record<string, Record<string, string>>;
  LATIN: string[];
  signsIn(file: string): Signs;
};

/** The languages whose book is there. Without one the game does not offer the language. */
const BOOKS: [Lang, Book][] = [];
for (const { id } of LANGS) {
  if (!fs.existsSync(inSrc(`content/lang/${id}.ts`))) continue;
  const address = new URL(`../src/content/lang/${id}.ts`, import.meta.url).href;
  const { default: book } = (await import(/* @vite-ignore */ address)) as { default: Book };
  setBook(id, book);
  BOOKS.push([id, book]);
}

const latinSigns = fontTool.LATIN.map((font) =>
  fontTool.signsIn(path.join(TOP, 'node_modules/@fontsource', `${font}-normal.woff2`)),
);
const signsOf = (lang: string): Record<string, Signs> =>
  Object.fromEntries(
    Object.keys(fontTool.SETS[lang] ?? {}).map((role) => [
      role,
      fontTool.signsIn(inSrc(`ui/fonts/${lang}-${role}.woff2`)),
    ]),
  );
/** The signs of a text for which none of the fonts has a letter. */
const missingIn = (text: string, fonts: readonly Signs[]): string =>
  [...new Set(text)]
    .filter((sign) => sign.codePointAt(0)! >= 32 && !fonts.some((font) => font.has(sign.codePointAt(0)!)))
    .join('');

describe('letters', () => {
  for (const [lang, book] of BOOKS)
    it(`${lang}: every sign of the book is in the font files (if not: node tools/fonts.mjs ${lang})`, () => {
      const text = Object.values(book).join('');
      expect(missingIn(text, [...Object.values(signsOf(lang)), ...latinSigns])).toBe('');
    });

  it('the names of the languages are there in every language', () => {
    const fonts = signsOf('names');
    for (const { id, name } of LANGS)
      expect(missingIn(name, fonts[id] ? [fonts[id]] : latinSigns), id).toBe('');
  });

  it('the css of a language asks for the files that exist', () => {
    for (const lang of ['zh', 'ja']) {
      const css = fs.readFileSync(inSrc(`ui/fonts/${lang}.css`), 'utf8');
      const asked = [...css.matchAll(/url\('\.\/([\w-]+\.woff2)'\)/g)].map(([, file]) => file);
      const there = Object.keys(fontTool.SETS[lang]).map((role) => `${lang}-${role}.woff2`);
      expect([...new Set(asked)].sort()).toEqual(there.sort());
      for (const role of ['title', 'num', 'body', 'hand']) expect(css).toContain(`--${role}:`);
    }
  });

  it('every font came with its licence', () => {
    const fonts = new Set(Object.values(fontTool.SETS).flatMap((set) => Object.values(set)));
    const licences = fs.readdirSync(inSrc('ui/fonts/licences'));
    const names = licences.map((file) => file.replace('.txt', '').toLowerCase().replaceAll(' ', '-'));
    expect(names.sort()).toEqual([...fonts].sort());
    for (const file of licences)
      expect(fs.readFileSync(inSrc(`ui/fonts/licences/${file}`), 'utf8')).toMatch(
        /SIL Open Font License,\s+Version 1\.1/,
      );
  });
});

describe('books', () => {
  /** A key of a book is the English text, or English|Spanish. */
  const sourceOf = (key: string): T => {
    const [en, es = ''] = key.split('|');
    return { en, es };
  };
  const slotsIn = (text: string): string => (text.match(/\{\w+\}/g) ?? []).sort().join();

  // The menu offers every language that has a book. Half a book would show half of the game in English.
  it('a book has every text of the game', () => {
    for (const [lang, book] of BOOKS) {
      const missing = collect().filter(({ en, es }) => !(en in book) && !(`${en}|${es}` in book));
      expect(missing.length, `${lang} is not finished`).toBe(0);
    }
  });

  for (const [lang, book] of BOOKS)
    it(`${lang}: no star on the screen, no slot lost`, () => {
      setLang(lang);
      for (const [key, text] of Object.entries(book)) {
        const source = sourceOf(key);
        expect(slotsIn(text), key).toBe(slotsIn(source.en));
        expect(tr(source), key).not.toContain('*');
        const shown = words(marked(source), lang).map(({ s }) => s);
        expect(shown.join(''), key).not.toMatch(/[*\p{Co}]/u);
        const hasPairsOfStars = (text.split('*').length - 1) % 2 === 0;
        if (lang === 'zh' || lang === 'ja') expect(hasPairsOfStars, `a star is alone: ${text}`).toBe(true);
        else expect(text, key).not.toContain('*');
      }
      setLang('en');
    });
});

describe('words', () => {
  const loudIn = (text: string, lang: Lang): string =>
    words(text, lang)
      .filter(({ loud }) => loud)
      .map(({ s }) => s)
      .join('');

  it('capitals are loud, and stars where there are none', () => {
    expect(loudIn('I am NOT a thief.', 'en')).toBe('NOT');
    expect(loudIn('我*不是*小偷。', 'zh')).toBe('不是');
    expect(loudIn('「*うそ*」よ。', 'ja')).toContain('うそ');
  });

  it('a star in what is put into a slot is a star, and makes nothing loud', () => {
    const text = { en: 'a test for {what}.', es: 'una prueba para {what}.' };
    for (const lang of ['en', 'ja'] as const) {
      setLang(lang);
      const shown = words(marked(text, { what: 'a dark *moth*' }), lang);
      expect(shown.filter(({ loud }) => loud)).toEqual([]);
      expect(shown.map(({ s }) => s).join('')).toBe('a test for a dark *moth*.');
    }
    setLang('en');
  });

  it('no line can start with 。 or end with 「', () => {
    const texts = [
      ['她说：“好吧。”然后走了！', 'zh'],
      ['「ねえ、いま何時？」 3時4分。', 'ja'],
    ] as const;
    for (const [text, lang] of texts)
      for (const { s } of words(text, lang)) {
        expect(s).not.toMatch(/^[。，、！？：”」）]/);
        expect(s).not.toMatch(/[“「（]$/);
      }
  });

  it('does not tear the words of this game', () => {
    const texts = [
      ['有人把自行车靠在我身上。', 'zh', '自行车'],
      ['一样能闻到整条街。', 'zh', '整条街'],
      ['有一张牌配不成对。', 'zh', '一张牌'],
      ['このままクローゼットにいてもいいのよ。', 'ja', 'クローゼット'],
      ['まだ追い出されていない。', 'ja', '追い出'],
      ['きっと礼儀正しいよ', 'ja', '礼儀正しい'],
      ['だれも言ってくれなかった', 'ja', 'なかった'],
      ['她的身份证还在你这儿。', 'zh', '身份证'],
      ['它明明天天跟着我回家。', 'zh', '天天'],
      ['かならずもどってくる。', 'ja', 'もどってくる'],
      ['最後に『停電』を持っていたら負け。', 'ja', '『停電』を'],
      ['羽がよろこびすぎて', 'ja', 'よろこび'],
    ] as const;
    for (const [text, lang, word] of texts)
      expect(
        words(text, lang).some(({ s }) => s.includes(word)),
        text,
      ).toBe(true);
  });

  it('keeps a word whole when only half of it is loud', () => {
    const texts = [
      ['睡不着？真*巧*。', 'zh'],
      ['*六*楼。', 'zh'],
      ['わたし*も*！', 'ja'],
    ] as const;
    for (const [text, lang] of texts)
      expect(
        words(text, lang).some(({ hangs }) => hangs),
        text,
      ).toBe(true);
    expect(loudIn('这张*牌*。', 'zh')).toBe('牌。');
  });

  it('ends a line where a reader would stop, with no more lines than necessary', () => {
    /** Every sign is one step wide here, and a line has `room` steps. */
    const linesOf = (text: string, room: number, lang: Lang = 'zh'): string => {
      let x = 0;
      const pieces = words(text, lang).map(({ s }) => {
        const piece = { s, x, w: s.length };
        x += s.length;
        return piece;
      });
      const ends = fold(pieces, room);
      return pieces.map(({ s }, nth) => (ends.includes(nth) ? `${s}/` : s)).join('');
    };
    expect(linesOf('家规。一、不许拍手', 8)).toBe('家规。/一、不许拍手');
    expect(linesOf('你打烊了。所以我敲了门', 9)).toBe('你打烊了。/所以我敲了门');
    expect(linesOf('夜中の3時に、だれかが窓をたたく。', 10, 'ja')).toBe('夜中の3時に、/だれかが窓をたたく。');
    expect(linesOf('还是刚才那张。', 9)).toBe('还是刚才那张。');
  });

  it('puts a space between two sentences only where there is one', () => {
    expect(glue('pt', 'Oi.', '', 'Tudo?')).toBe('Oi. Tudo?');
    expect(glue('zh', '好。', '走吧。')).toBe('好。走吧。');
    expect(glue('ja', 'ねえ！', 'いこう。')).toBe('ねえ！ いこう。');
  });

  it('a sign of Chinese weighs two letters, a star nothing', () => {
    expect(weigh('lamp')).toBe(4);
    expect(weigh('*灯*')).toBeCloseTo(2.1);
    expect(weigh('ランプ')).toBeCloseTo(6.3);
  });
});
