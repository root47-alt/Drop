/** Keys at Watt's counter: what is chosen after you have bought something, and where "down" leads. */
import { describe, expect, it } from 'vitest';
import { ways } from '../../src/table/shop/keys.ts';

/** A thing on the page, as far as the keys care about it. */
const thing = (isSold = false): HTMLElement => ({ hasAttribute: () => isSold }) as unknown as HTMLElement;

const [first, second, third] = [thing(), thing(), thing()];
const [socket, trickOfMine, newspaper, otherNote] = [thing(), thing(), thing(), thing()];
const [trick, sticker, wayOut] = [thing(), thing(), thing()];
const sold = thing(true);

/** The counter, with this on it, and with the moth on one of the things. */
function counter(chosen: HTMLElement | null, onTheCable: HTMLElement[], onTheCounter: HTMLElement[]) {
  const places = { onYourString: [socket], onTheCable, onTheCounter };
  const all = { ...places, inYourPockets: () => [trickOfMine], papers: () => [newspaper, otherNote] };
  return ways(all, () => chosen);
}

describe('what is chosen next at the counter', () => {
  const goods = [trick, sticker, wayOut];

  it('begins with the first lamp that is still there', () => {
    expect(counter(null, [sold, second, third], goods).first!()).toBe(second);
  });

  it('is the next lamp when one was bought, or the one before it at the end of the cable', () => {
    expect(counter(sold, [first, sold, third], goods).first!()).toBe(third);
    expect(counter(sold, [first, second, sold], goods).first!()).toBe(second);
  });

  it('stays on the counter when something was bought there', () => {
    expect(counter(sold, [first], [sold, sticker, wayOut]).first!()).toBe(sticker);
  });

  it('is the way out when no lamp is left', () => {
    expect(counter(sold, [sold], goods).first!()).toBe(wayOut);
  });
});

describe('the lowest row of the counter', () => {
  const goods = [sticker, wayOut];
  const lowest = (chosen: HTMLElement) => counter(chosen, [first], goods).rows!()[2];

  it('has only goods for somebody who comes down from the lamps', () => {
    expect(lowest(first)).toEqual(goods);
  });

  it('leads on to her other note and to the newspaper', () => {
    expect(lowest(sticker)).toEqual([newspaper, otherNote, ...goods]);
    expect(lowest(newspaper)).toEqual([newspaper, otherNote, ...goods]);
  });
});
