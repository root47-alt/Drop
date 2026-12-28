import { describe, expect, it } from 'vitest';
import { PARTS } from '../../src/rules/model.ts';
import {
  besideHer,
  HER_FAN,
  HER_HAND,
  ON_THE_TABLE,
  THE_PAIR,
  wayAround,
  type Place,
} from '../../src/table/ways.ts';

const LAMP_ON_THE_LEFT: Place = [240, 190];
const LAMP_BESIDE_HER: Place = [612, 226];
const LAMP_ON_THE_RIGHT: Place = [1308, 226];
const HER_GAUGE: Place = [960, 84];
const POCKET: Place = [1616, 482];
const VOLTS: Place = [1640, 660];
const AMPS: Place = [1760, 660];
const MOONS: Place = [140, 410];

/** Her eyes and her mouth, as she sits at the table. */
const EYES_AND_MOUTH: Place[] = [
  [880, 480],
  [1030, 470],
  [960, 550],
];

/** How near a flight comes to a place. */
function nearest(from: Place, to: Place, [x, y]: Place): number {
  const middle = wayAround(from, to);
  const legs: [Place, Place][] = [
    [from, middle],
    [middle, to],
  ];
  const distances = legs.flatMap(([start, end]) =>
    Array.from({ length: 101 }, (_, step) =>
      Math.hypot(
        start[0] + ((end[0] - start[0]) * step) / 100 - x,
        start[1] + ((end[1] - start[1]) * step) / 100 - y,
      ),
    ),
  );
  return Math.min(...distances);
}

describe('the ways over the table', () => {
  it('rises a little when nothing is in the way', () => {
    expect(wayAround(POCKET, VOLTS)).toEqual([1628, 412]);
  });

  it.each([
    ['a lamp gives volts', LAMP_ON_THE_LEFT, VOLTS],
    ['a letter goes to her hand', POCKET, HER_HAND],
    ['a flashlight goes to her cards', POCKET, HER_FAN],
    ['a coffee goes to the moons', POCKET, MOONS],
    ['a lamp on the left makes the sum on the table bigger', LAMP_ON_THE_LEFT, ON_THE_TABLE],
    ['a lamp beside her makes the sum on the table bigger', LAMP_BESIDE_HER, ON_THE_TABLE],
    ['a lamp on the right makes the sum on the table bigger', LAMP_ON_THE_RIGHT, ON_THE_TABLE],
    ['the sum goes to her head', ON_THE_TABLE, HER_GAUGE],
    ['the meter lays its watts on the table', VOLTS, ON_THE_TABLE],
    ['a caught lie gives amps', THE_PAIR, AMPS],
  ] as const)('leaves her eyes and her mouth free when %s', (_, from, to) => {
    for (const place of EYES_AND_MOUTH) expect(nearest(from, to, place)).toBeGreaterThan(100);
  });

  it('carries the amps of a caught lie past the word that says so', () => {
    for (const part of PARTS) expect(nearest(THE_PAIR, AMPS, besideHer(part, 'right'))).toBeGreaterThan(90);
  });

  it('leaves room between the lamps and the words beside her, and between two of these words', () => {
    const LOWEST_LABEL_OF_A_LAMP = 343;
    const HALF_A_WORD = 40;
    const heights = PARTS.map((part) => besideHer(part, 'right')[1]).sort((a, b) => a - b);
    expect(heights[0] - HALF_A_WORD).toBeGreaterThan(LOWEST_LABEL_OF_A_LAMP);
    for (const [nth, y] of heights.slice(1).entries())
      expect(y - heights[nth]).toBeGreaterThanOrEqual(2 * HALF_A_WORD);
  });

  it('keeps the words beside her as far from her face on both sides', () => {
    for (const part of PARTS) {
      const [left, high] = besideHer(part, 'left');
      const [right, asHigh] = besideHer(part, 'right');
      expect(960 - left).toBe(right - 960);
      expect(high).toBe(asHigh);
    }
  });
});
