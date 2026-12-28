/** Keys at Watt's counter: what is chosen after you have bought something, and where the rows lead. */
import { describe, expect, it } from 'vitest';
import { ways } from '../../src/table/shop/keys.ts';

/** A thing on the page, as far as the keys care about it. */
const thing = (isSold = false): HTMLElement => ({ hasAttribute: () => isSold }) as unknown as HTMLElement;

const [first, second, third] = [thing(), thing(), thing()];
const [left, right, trickOfMine, newspaper, wayOut] = [thing(), thing(), thing(), thing(), thing()];
const [kiss, noKiss] = [thing(), thing(true)];
const [oneNote, otherNote] = [thing(), thing()];
const [trick, sticker, bell] = [thing(), thing(), thing()];
const sold = thing(true);

/** The counter, with this on it, and with the moth on one of the things. */
function counter(
  chosen: HTMLElement | null,
  onTheCable: HTMLElement[],
  goods: HTMLElement[],
  glass = noKiss,
) {
  const places = { onYourString: [left, right], kiss: glass, newspaper, onTheCable, goods, wayOut };
  const all = { ...places, inYourPockets: () => [trickOfMine], notes: [oneNote, otherNote] };
  return ways(all, () => chosen);
}

describe('what is chosen next at the counter', () => {
  const goods = [trick, sticker, bell];

  it('begins with the first lamp that is still there', () => {
    expect(counter(null, [sold, second, third], goods).first!()).toBe(second);
  });

  it('is the next lamp when one was bought, or the one before it at the end of the cable', () => {
    expect(counter(sold, [first, sold, third], goods).first!()).toBe(third);
    expect(counter(sold, [first, second, sold], goods).first!()).toBe(second);
  });

  it('stays on the counter when something was bought there', () => {
    expect(counter(sold, [first], [sold, sticker, bell]).first!()).toBe(sticker);
  });

  it('is a thing on the counter when no lamp is left, and the way out when nothing is left', () => {
    expect(counter(sold, [sold], goods).first!()).toBe(trick);
    expect(counter(sold, [sold], [sold]).first!()).toBe(wayOut);
  });
});

describe('the rows of the counter', () => {
  const goods = [trick, sticker, bell];
  const at = (chosen: HTMLElement) => counter(chosen, [first], goods);

  it('lead from your lamps over the goods to the way out, and never past it', () => {
    expect(at(first).rows!()).toEqual([
      [left, noKiss, right],
      [newspaper, first, trickOfMine],
      [oneNote, otherNote, ...goods],
      [wayOut],
    ]);
  });

  it('go on from the last thing on the counter to the way out, and back', () => {
    expect(at(bell).beyond('right')).toBe(wayOut);
    expect(at(wayOut).beyond('left')).toBe(bell);
    expect(counter(sticker, [first], [trick, sticker, sold]).beyond('right')).toBe(wayOut);
  });

  it('end everywhere else', () => {
    expect(at(sticker).beyond('right')).toBeUndefined();
    expect(at(wayOut).beyond('right')).toBeUndefined();
    expect(at(first).beyond('left')).toBeUndefined();
  });
});
