import { beforeEach, describe, expect, test } from 'vitest';
import type { Claim, Part, Slips } from '../../src/rules/model.ts';
import type { CardView } from '../../src/scenes/world.ts';
import { FanTags } from '../../src/table/fantags.ts';
import type { TagPictures } from '../../src/table/tags.ts';

const SLIPS: Slips = { lies: 1, truths: 2 };
const lie = (part: Part, card: number): Claim => ({ part, card, lie: true });
const truth = (part: Part, card: number): Claim => ({ part, card, lie: false });

/** Instead of a painting every tag has a word, so that one can read what hangs there. */
const words = {
  open: (part: Part) => part,
  judged: (part: Part, verdict: string) => `${part}: ${verdict}`,
  clip: 'clip',
} as unknown as TagPictures;

let cards: CardView[];
let tags: FanTags;
const onCard = (card: number): unknown[] => cards[card].tags.map(({ tex }) => tex);

beforeEach(() => {
  cards = Array.from({ length: 3 }, () => ({ tags: [], clip: null }) as unknown as CardView);
  tags = new FanTags(words, (card) => cards[card]);
  tags.hang({ part: 'mouth', card: 1 }, SLIPS);
  tags.hang({ part: 'eyes', card: 1 }, SLIPS);
  tags.hang({ part: 'wings', card: 2 }, SLIPS);
});

describe('the tags on her cards', () => {
  test('they know which parts point at a card', () => {
    expect(tags.accusers(1)).toEqual(['mouth', 'eyes']);
    expect(tags.accusers(0)).toEqual([]);
  });

  test('every tag gets its own verdict, also when two hang on one card', () => {
    tags.judge([truth('eyes', 1), lie('mouth', 1)]);
    expect(onCard(1)).toEqual(['mouth: lie', 'eyes: truth']);
    expect(onCard(2)).toEqual(['wings']);
  });

  test('a part that points somewhere else now loses its old tag and needs a new one', () => {
    const fresh = tags.keep([lie('mouth', 0), lie('eyes', 1), lie('wings', 2)]);
    expect(fresh).toEqual([lie('mouth', 0)]);
    expect(onCard(1)).toEqual(['eyes']);
    expect(tags.accusers(1)).toEqual(['eyes']);
  });

  test('all of them stay as long as nobody changes her mind', () => {
    expect(tags.keep([lie('mouth', 1), lie('eyes', 1), lie('wings', 2)])).toEqual([]);
    expect(onCard(1)).toEqual(['mouth', 'eyes']);
  });

  test('a part that nobody asked for before gets a tag', () => {
    const claims = [lie('mouth', 1), lie('eyes', 1), lie('wings', 2), lie('antennae', 0)];
    expect(tags.keep(claims)).toEqual([lie('antennae', 0)]);
  });

  test('only the tags on the card that you look at grow', () => {
    tags.lift(1);
    const sizes = cards.map((card) => card.tags.map(({ k }) => k.to > 1));
    expect(sizes).toEqual([[], [true, true], [false]]);
    tags.lift(null);
    expect(cards[1].tags.every(({ k }) => k.to === 1)).toBe(true);
  });

  test('after a new deal nobody points any more', () => {
    tags.forget();
    expect(tags.accusers(1)).toEqual([]);
  });
});
