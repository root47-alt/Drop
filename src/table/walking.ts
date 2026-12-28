/**
 * How the arrow keys walk over the table.
 * The lamps hang above. Her cards (or the two words) and the switch lie in one row below them. Your tricks hang over
 * the switch, and one gets to them from there: so the way to the switch is the same whether you own a trick or not.
 * In a duel the way up leads to the lamp that you could give her, and from there to the others.
 */
import type { Dir } from '../ui/nav.ts';

export interface OnTheTable<Thing> {
  lamps: readonly Thing[];
  /** The ones among them that would help you in a duel. */
  gifts: readonly Thing[];
  tricks: readonly Thing[];
  /** Her cards, or the two words. */
  middle: readonly Thing[];
  lever: Thing;
  /** Parts of her in the notebook, while they can be paid. */
  parts: readonly Thing[];
}

/** From top to bottom. `at` is where you are. */
export function rowsFrom<Thing>(at: Thing | null, table: OnTheTable<Thing>): Thing[][] {
  const { lamps, gifts, tricks, middle, lever, parts } = table;
  const isAbove = lamps.some((lamp) => lamp === at);
  const isOnTheRight = at === lever || tricks.some((trick) => trick === at);
  const above = gifts.length && !isAbove ? gifts : lamps;
  return [[...above], isOnTheRight ? [...tricks] : [], [...middle, lever], ...parts.map((part) => [part])];
}

/** Where the keys begin in a row. If two lie in the middle, the arrow to the left takes the left one. */
export const middleOf = (length: number, towards?: Dir): number =>
  Math.floor((towards === 'left' ? length - 1 : length) / 2);

/** The row ends here, but something else lies on this side. */
export function beside<Thing>(at: Thing | null, towards: Dir, table: OnTheTable<Thing>): Thing | undefined {
  const { tricks, middle, parts } = table;
  if (towards === 'left' && at === middle[0]) return parts[0];
  if (towards === 'left' && at === tricks[0]) return middle.at(-1);
  if (towards === 'right' && at === middle.at(-1)) return tricks[0];
  if (towards === 'right' && parts.some((part) => part === at)) return middle[0];
  return undefined;
}
