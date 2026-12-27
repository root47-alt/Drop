/** Keys and pad at Watt's counter: where the arrows lead, and what is chosen when nothing is. */
import type { NavOpt } from '../../ui/nav.ts';

/** Everything that can be chosen, as it hangs and lies there from the left to the right. */
export interface Places {
  onYourString: readonly HTMLElement[];
  onTheCable: readonly HTMLElement[];
  inYourPockets: () => readonly HTMLElement[];
  papers: () => readonly (HTMLElement | undefined)[];
  /** Goods, and at the very end the way out. */
  onTheCounter: readonly HTMLElement[];
}

/** `chosen` is what the moth sits on. It may have been sold a moment ago. */
export function ways(places: Places, chosen: () => HTMLElement | null): Pick<NavOpt, 'rows' | 'first'> {
  const { onYourString, onTheCable, inYourPockets, papers, onTheCounter } = places;
  const isAtThePapers = (): boolean => papers().includes(chosen()!);
  const isAtTheCounter = (): boolean => onTheCounter.includes(chosen()!);
  // From above you always come down to the goods. The papers beside them are reached along the counter.
  const lowest = () => (isAtThePapers() || isAtTheCounter() ? [...papers(), ...onTheCounter] : onTheCounter);
  return {
    rows: () => [onYourString, [...onTheCable, ...inYourPockets()], lowest()],
    first: () =>
      besideSold(onYourString, chosen()) ??
      besideSold(onTheCable, chosen()) ??
      besideSold(onTheCounter, chosen()) ??
      onTheCable.find(isThere) ??
      onTheCounter.at(-1),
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
