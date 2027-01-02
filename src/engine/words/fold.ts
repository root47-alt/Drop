/**
 * Where the lines of a Chinese or Japanese text should end. A browser only knows how much fits. A reader stops after
 * a sentence, after a comma, in Japanese after a particle.
 */

/** A piece with its place on one endless line. */
export interface Placed {
  s: string;
  x: number;
  w: number;
}

interface Layout {
  /** The lower, the better it can be read. */
  cost: number;
  /** After these pieces a new line begins. */
  ends: number[];
}

/** Gives the pieces after which a new line begins. Never more lines than necessary, so nothing around the text has to move. */
export function fold(pieces: readonly Placed[], width: number): number[] {
  const last = pieces.length - 1;
  const lengthOf = (from: number, to: number) => pieces[to].x + pieces[to].w - pieces[from].x;
  const fits = (from: number, to: number) => from === to || lengthOf(from, to) <= width;
  const costOfLine = (from: number, to: number) => {
    const empty = Math.max(0, 1 - lengthOf(from, to) / width);
    if (to < last) return empty ** 2 * 2.5;
    const isLeftover = empty > 0.7 && costOfEnd(pieces[from - 1].s) > 0;
    return empty ** 2 * 0.8 + (isLeftover ? 1.5 : 0);
  };
  const lines = linesNeeded(pieces.length, fits);
  if (lines < 2) return [];

  /** The best way to write everything up to and including a piece, on so many lines. */
  let best: Layout[] = pieces.map((_, to) => ({
    cost: fits(0, to) ? costOfLine(0, to) : Infinity,
    ends: [],
  }));
  for (let line = 2; line <= lines; line++) {
    best = pieces.map((_, to) => {
      let top: Layout = { cost: Infinity, ends: [] };
      for (let from = to; from > 0 && fits(from, to); from--) {
        const before = best[from - 1];
        const cost = before.cost + costOfEnd(pieces[from - 1].s) + costOfLine(from, to);
        if (cost < top.cost) top = { cost, ends: [...before.ends, from - 1] };
      }
      return top;
    });
  }
  return best[last].ends;
}

function linesNeeded(count: number, fits: (from: number, to: number) => boolean): number {
  let lines = 1;
  let from = 0;
  for (let i = 1; i < count; i++) {
    if (fits(from, i)) continue;
    lines++;
    from = i;
  }
  return lines;
}

/** How much it disturbs a reader if a line ends with this piece. */
function costOfEnd(s: string): number {
  if (/[。！？!?…—～〜♪][」』”’）]?$/.test(s)) return 0;
  if (/[、，：；,:;」』”]$/.test(s)) return 0.6;
  if (/[をはがにへもでとてば]$/.test(s)) return 1.4;
  if (/[才就都也还又再很太更没不别从把被给跟和对向往为比在]$/.test(s)) return 3;
  return 2;
}
