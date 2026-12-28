/** Puts a text into lines and gives every letter its place, the way a finger would write it into dust. */
import { newCanvas } from '../../engine/dom.ts';
import { getLang } from '../../engine/i18n.ts';
import { fold, spaceless, words } from '../../engine/words.ts';
import { face } from '../../ui/loud.ts';

export interface Letter {
  sign: string;
  x: number;
  y: number;
  turn: number;
  scale: number;
}

/** A text with all its letters. Everything counts from the upper left corner of the block. */
export interface Block {
  letters: Letter[];
  /** How large the letters are, in pixels. */
  size: number;
  width: number;
  height: number;
}

/** One line of the text: its words, where each of them begins, and how long the line is. */
interface Row {
  words: { text: string; x: number }[];
  width: number;
}

/** There is so much room for letters on the table. The text takes the largest size that fits. */
const ROOM = { width: 770, height: 262 } as const;
const SIZES = [190, 150, 124, 108, 94, 82, 72, 64, 58] as const;
/** From one line to the next, in sizes. */
const LINE = 0.98;

export const NOTHING: Block = { letters: [], size: 60, width: 0, height: 0 };

/** The same numbers for the same seed, 0 to 1. */
export const dice = (nth: number, seed: number): number => {
  const x = Math.sin(nth * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function layOut(text: string, seed: number): Block {
  if (!text) return NOTHING;
  let block = NOTHING;
  for (const size of SIZES) {
    block = inSize(text, size, seed);
    if (block.height <= ROOM.height && block.width <= ROOM.width) break;
  }
  return block;
}

function inSize(text: string, size: number, seed: number): Block {
  const [, pen] = newCanvas(1, 1);
  pen.font = `${size}px ${face('hand')}`;
  const widthOf = (sign: string): number => pen.measureText(sign).width;
  const rows = breakIntoRows(text, widthOf);
  const width = Math.max(...rows.map((row) => row.width));
  const letters: Letter[] = [];
  rows.forEach((row, nth) => {
    const left = (width - row.width) / 2;
    const wave = nth * 2 + seed;
    signsOf(row, widthOf).forEach(({ sign, x }, i) => {
      const upAndDown = 0.03 * Math.sin(i * 0.55 + wave) + 0.03 * (dice(letters.length, seed) - 0.5);
      letters.push({
        sign,
        x: left + x,
        y: (nth + 0.76) * size * LINE + size * upAndDown,
        // A finger is not a printer.
        turn: 0.08 * (dice(letters.length, seed + 3) - 0.5),
        scale: 1 + 0.1 * (dice(letters.length, seed + 5) - 0.5),
      });
    });
  });
  return { letters, size, width, height: rows.length * size * LINE };
}

function signsOf(row: Row, widthOf: (sign: string) => number): { sign: string; x: number }[] {
  return row.words.flatMap(({ text, x }) => {
    const signs = [...text];
    return signs.map((sign, i) => ({ sign, x: x + widthOf(signs.slice(0, i).join('')) }));
  });
}

function breakIntoRows(text: string, widthOf: (sign: string) => number): Row[] {
  const lang = getLang();
  const pieces = words(text, lang).map(({ s, space }) => {
    const piece = space ? ' ' : s;
    return { text: piece, isSpace: !piece.trim(), width: widthOf(piece) };
  });
  const breaks = spaceless(lang) ? goodBreaks(pieces) : null;
  const rows: Row[] = [{ words: [], width: 0 }];
  let x = 0;
  const startRow = (): void => {
    rows.push({ words: [], width: 0 });
    x = 0;
  };
  pieces.forEach((piece, i) => {
    if (piece.isSpace) {
      if (x) x += piece.width;
    } else {
      if (!breaks && x && x + piece.width > ROOM.width) startRow();
      const row = rows.at(-1)!;
      row.words.push({ text: piece.text, x });
      x += piece.width;
      row.width = x;
    }
    if (breaks?.has(i)) startRow();
  });
  return rows;
}

/** Chinese and Japanese have no spaces: a line ends where a reader stops. */
function goodBreaks(pieces: readonly { text: string; width: number }[]): Set<number> {
  let x = 0;
  const onOneLine = pieces.map(({ text, width }) => {
    const piece = { s: text, x, w: width };
    x += width;
    return piece;
  });
  return new Set(fold(onOneLine, ROOM.width));
}
