/** Which button comes next in this direction, judged only by the places on the screen. */
import type { Box } from './box.ts';

export type Dir = 'left' | 'right' | 'up' | 'down';

/** A box as somebody sees it who walks in one direction: where it begins and ends on the way, and how far it reaches to the sides. */
interface Ahead {
  begin: number;
  end: number;
  left: number;
  right: number;
}

const LOOKING: Record<Dir, (box: Box) => Ahead> = {
  right: ({ x0, y0, x1, y1 }) => ({ begin: x0, end: x1, left: y0, right: y1 }),
  left: ({ x0, y0, x1, y1 }) => ({ begin: -x1, end: -x0, left: y0, right: y1 }),
  down: ({ x0, y0, x1, y1 }) => ({ begin: y0, end: y1, left: x0, right: x1 }),
  up: ({ x0, y0, x1, y1 }) => ({ begin: -y1, end: -y0, left: x0, right: x1 }),
};

export function nearest<A>(from: Box, others: readonly A[], boxOf: (one: A) => Box, way: Dir): A | null {
  const isAcross = way === 'left' || way === 'right';
  const here = LOOKING[way](from);
  let best: A | null = null;
  let shortest = Infinity;
  for (const one of others) {
    const length = lengthOfWay(here, LOOKING[way](boxOf(one)), isAcross);
    if (length >= shortest) continue;
    shortest = length;
    best = one;
  }
  return best;
}

/** Whatever lies straight ahead is near, and what lies beside is far. Infinite for everything that does not lie in this direction. */
function lengthOfWay(here: Ahead, there: Ahead, isAcross: boolean): number {
  const between = middleOf(there) - middleOf(here);
  const depth = Math.min(here.end - here.begin, there.end - there.begin);
  if (between < Math.max(6, depth * 0.35)) return Infinity;
  // Whatever stands above a wide thing is not to the right of it.
  if (there.end <= here.end) return Infinity;
  const gap = Math.max(0, there.begin - here.end);
  const beside = Math.max(0, there.left - here.right, here.left - there.right);
  if (isAcross && beside > gap + 20) return Infinity;
  const askew = Math.abs((there.left + there.right - here.left - here.right) / 2);
  return gap + beside * 3 + askew * 0.35 + between * 0.1;
}

const middleOf = ({ begin, end }: Ahead): number => (begin + end) / 2;

/** The one of a row that hangs nearest to a column. Of two that are equally near the first one. */
export function nearestToColumn<A>(column: number, row: readonly A[], boxOf: (one: A) => Box): A {
  let best = row[0];
  let shortest = Infinity;
  for (const one of row) {
    const { x0, x1 } = boxOf(one);
    const away = Math.abs((x0 + x1) / 2 - column);
    if (away >= shortest - 1) continue;
    shortest = away;
    best = one;
  }
  return best;
}
