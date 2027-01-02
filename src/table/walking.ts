/**
 * How the arrow keys walk over the table.
 * The lamps hang above. Her cards (or the two words) and the switch lie in one row below them. Your tricks hang over
 * the switch, and one gets to them from there: so the way to the switch is the same whether you own a trick or not.
 * In a duel the way up leads to the lamp that you could give her, and from there to the others.
 * Whoever goes on where there is nothing more to choose comes to the things that only say what they are: your own
 * pictures below her cards, the light in her head above the lamps, the papers on the left, the numbers on the right.
 */
import type { Dir } from '../ui/nav.ts';
import type { Way } from './explaining.ts';

export interface OnTheTable<Thing> {
  /** What says what it is, from top to bottom. */
  around: Readonly<Record<Way, readonly Thing[]>>;
  lamps: readonly Thing[];
  /** The ones among them that would help you in a duel. */
  gifts: readonly Thing[];
  tricks: readonly Thing[];
  /** Her cards, or the two words. */
  middle: readonly Thing[];
  lever: Thing;
  /** Right of the switch: the way out of a night that is lost. */
  wayOut: readonly Thing[];
  /** Parts of her in the notebook, while they can be paid. */
  parts: readonly Thing[];
  /** Your own ones. */
  pictures: readonly Thing[];
}

/** The same table without the things that only say what they are. */
export const onlyChoices = <Thing>(table: OnTheTable<Thing>): OnTheTable<Thing> => ({
  ...table,
  around: { up: [], left: [], right: [] },
  wayOut: [],
  pictures: [],
});

/** Everything in a column has a row of its own. */
const column = <Thing>(things: readonly Thing[]): Thing[][] => things.map((thing) => [thing]);

/** From top to bottom. `at` is where you are. */
export function rowsFrom<Thing>(at: Thing | null, table: OnTheTable<Thing>): Thing[][] {
  const { around, lamps, gifts, tricks, middle, lever, wayOut, parts, pictures } = table;
  const isAt = (things: readonly Thing[]): boolean => things.some((thing) => thing === at);
  const side = [around.left, around.right].find(isAt);
  if (side) return column(side);
  const isAbove = isAt(lamps) || isAt(around.up);
  const isOnTheRight = at === lever || isAt(wayOut) || isAt(tricks);
  return [
    ...column(around.up),
    gifts.length && !isAbove ? [...gifts] : [...lamps],
    isOnTheRight ? [...tricks] : [],
    [...middle, lever, ...wayOut],
    ...column(parts),
    [...pictures],
  ];
}

/** Where the keys begin in a row. If two lie in the middle, the arrow to the left takes the left one. */
export const middleOf = (length: number, towards?: Dir): number =>
  Math.floor((towards === 'left' ? length - 1 : length) / 2);

/** The row ends here, but something else lies on this side: the first one of these that can be reached. */
export function beside<Thing>(at: Thing | null, towards: Dir, table: OnTheTable<Thing>): readonly Thing[] {
  const { around, tricks, middle, lever, wayOut, parts } = table;
  const isAt = (things: readonly Thing[]): boolean => things.some((thing) => thing === at);
  const lowest = (way: Way): readonly Thing[] => around[way].slice(-1);
  if (towards === 'left') {
    if (at === middle[0]) return [...parts, ...lowest('left')];
    if (isAt(parts)) return lowest('left');
    if (at === tricks[0]) return middle.slice(-1);
    if (isAt(around.right)) return [lever, ...middle.slice(-1)];
  }
  if (towards === 'right') {
    if (at === middle.at(-1)) return [...tricks, ...lowest('right')];
    if (at === lever || isAt(wayOut) || at === tricks.at(-1)) return lowest('right');
    if (isAt(parts) || isAt(around.left)) return middle;
  }
  return [];
}
