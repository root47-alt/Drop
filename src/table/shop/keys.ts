/** Keys and pad at Watt's counter: where the arrows lead, and where they begin. */
import type { Dir, NavOpt } from '../../ui/nav.ts';

/** Everything that can be chosen, row by row from top to bottom, and from the left to the right. */
export interface Places {
  onYourString: readonly HTMLElement[];
  /** Hangs in the middle of your string, but only after the week. */
  kiss: HTMLElement;
  /** Not every evening. */
  newspaper: HTMLElement | null;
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
 * `chosen` is what the moth sits on. It may have been sold a moment ago: then she still sits at its empty place.
 * The way out is a row of its own: whoever comes down from the lamps meets the goods first. Along the counter it is the last thing on the right.
 */
export function ways(places: Places, chosen: () => HTMLElement | null): Ways {
  const { onYourString, kiss, newspaper, onTheCable, inYourPockets, notes, goods, wayOut } = places;
  const middle = onYourString.length / 2;
  const above = [...onYourString.slice(0, middle), kiss, ...onYourString.slice(middle)];
  const onTheCounter = [...notes, ...goods];
  const toRead = newspaper ? [newspaper] : [];
  return {
    rows: () => [above, [...toRead, ...onTheCable, ...inYourPockets()], onTheCounter, [wayOut]],
    first: () => onTheCable.find(isThere) ?? goods.find(isThere) ?? wayOut,
    beyond: (dir) => {
      const place = onTheCounter.indexOf(chosen()!);
      const isLast = place >= 0 && !onTheCounter.slice(place + 1).some(isThere);
      if (dir === 'right' && isLast) return wayOut;
      return dir === 'left' && chosen() === wayOut ? onTheCounter.findLast(isThere) : undefined;
    },
  };
}

/** The place of something that has been sold is still there, but nobody can choose it. */
const isThere = (thing: HTMLElement): boolean => !thing.hasAttribute('inert');
