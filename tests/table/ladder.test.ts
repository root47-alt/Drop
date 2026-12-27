import { describe, expect, it } from 'vitest';
import { flakeRate, lampNote, TAKES } from '../../src/table/ladder.ts';
import { pieceFor, type Piece } from '../../src/table/pieces.ts';

const LOWEST = 57;
const PIECES = [0, 2, 5].map(pieceFor);
/** The most lamps anybody has seen flare in one go, and then some. */
const LONG_CHAIN = Array.from({ length: 30 }, (_, nth) => nth);

/** The note that is really heard, as a midi number. */
function heightOf(piece: Piece, nth: number, from = 0): number {
  const { take, rate } = lampNote(piece, nth, from);
  return LOWEST + take * 4 + 12 * Math.log2(rate);
}

describe('the ladder of the lamps', () => {
  it.each(PIECES)('plays the scale of $track, one step for every lamp', (piece) => {
    for (const nth of LONG_CHAIN) {
      const wanted = piece.scale[nth % 5] % 12;
      expect(heightOf(piece, nth) % 12).toBeCloseTo(wanted, 6);
    }
  });

  it.each(PIECES)('climbs in $track until it has to go round, and never becomes shrill', (piece) => {
    const heights = LONG_CHAIN.map((nth) => heightOf(piece, nth));
    const turn = heights.findIndex((height, i) => i > 0 && height < heights[i - 1]);
    expect(turn).toBeGreaterThanOrEqual(13);
    expect(Math.max(...heights)).toBeLessThan(91);
    expect(Math.min(...heights.slice(turn))).toBeGreaterThanOrEqual(79);
  });

  it.each(PIECES)('never bends a recording by more than two semitones in $track', (piece) => {
    for (const nth of LONG_CHAIN) {
      const { take, rate } = lampNote(piece, nth);
      expect(take).toBeGreaterThanOrEqual(0);
      expect(take).toBeLessThan(TAKES);
      expect(Math.abs(12 * Math.log2(rate))).toBeLessThanOrEqual(2 + 1e-9);
    }
  });

  it('gets stronger with every lamp, but never too strong', () => {
    const strengths = LONG_CHAIN.map((nth) => lampNote(PIECES[0], nth).strength);
    expect(strengths[0]).toBe(0);
    for (const nth of LONG_CHAIN.slice(1)) expect(strengths[nth]).toBeGreaterThan(strengths[nth - 1]);
    expect(strengths.at(-1)).toBeLessThan(1);
  });

  it('starts higher when the chain begins further up', () => {
    expect(heightOf(PIECES[0], 0, 2)).toBeCloseTo(heightOf(PIECES[0], 2), 6);
  });
});

describe('the flakes in the purse', () => {
  const RECORDED = 86;

  it.each(PIECES)('climb in the scale of $track, and never higher than a piccolo', (piece) => {
    const heights = LONG_CHAIN.slice(0, 12).map((nth) => RECORDED + 12 * Math.log2(flakeRate(piece, nth)));
    for (const height of heights) {
      const apart = piece.scale.map((note) => Math.abs((((height - note) % 12) + 18) % 12) - 6);
      expect(Math.min(...apart.map(Math.abs))).toBeCloseTo(0, 6);
    }
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
    expect(heights.at(-1)).toBeLessThan(108);
  });
});
