/** Keys and pad at Watt's counter: where the arrows lead, and what is chosen when nothing is. */
import type { Dir, NavOpt } from '../../ui/nav.ts';

/** Everything that can be chosen, row by row from top to bottom, and from the left to the right. */
export interface Places {
  onYourString: readonly HTMLElement[];
  /** Hangs in the middle of your string, but only after the week. */
  kiss: HTMLElement;
  newspaper: HTMLElement;
  onTheCable: readonly HTMLElement[];
  inYourPockets: () => readonly HTMLElement[];
  /** Her notes for tomorrow. */
  notes: readonly HTMLElement[];
  /** From the trick to the bell. */
  goods: readonly HTMLElement[];
  wayOut: HTMLElement;
}

export interface Ways extends Pick<NavOpt, 'rows' | 'first'> {
  /** Beyond the end of a row. */
  beyond: (dir: Dir) => HTMLElement | undefined;
}

/**
 * `chosen` is what the moth sits on. It may have been sold a moment ago.
 * The way out is a row of its own: whoever comes down from the lamps meets the goods first. Along the counter it is the last thing on the right.
 */
export function ways(places: Places, chosen: () => HTMLElement | null): Ways {
  const { onYourString, kiss, newspaper, onTheCable, inYourPockets, notes, goods, wayOut } = places;
  const middle = onYourString.length / 2;
  const above = [...onYourString.slice(0, middle), kiss, ...onYourString.slice(middle)];
  const onTheCounter = [...notes, ...goods];
  return {
    rows: () => [above, [newspaper, ...onTheCable, ...inYourPockets()], onTheCounter, [wayOut]],
    first: () =>
      besideSold(above, chosen()) ??
      besideSold(onTheCable, chosen()) ??
      besideSold(goods, chosen()) ??
      onTheCable.find(isThere) ??
      goods.find(isThere) ??
      wayOut,
    beyond: (dir) => {
      const last = onTheCounter.findLast(isThere);
      if (dir === 'right' && chosen() === last) return wayOut;
      return dir === 'left' && chosen() === wayOut ? last : undefined;
    },
  };
}

/** Whoever has just bought or sold something stays there: its neighbour is next. */
function besideSold(row: readonly HTMLElement[], sold: HTMLElement | null): HTMLElement | undefined {
  const place = row.indexOf(sold!);
  if (place < 0) return undefined;
  return row.slice(place).find(isThere) ?? row.slice(0, place).findLast(isThere);
}

/** The place of something that has been sold is still there, but nobody can choose it. */
const isThere = (thing: HTMLElement): boolean => !thing.hasAttribute('inert');
