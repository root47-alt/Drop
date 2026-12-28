/** The credits are an electricity bill, and somebody will check it. */
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CORRECTION, CREDITS, type BillLine } from '../src/content/credits.ts';

const TOTAL_WATTS = 354;

const totalOf = (lines: readonly BillLine[]): number =>
  lines.reduce((sum, line) => sum + ('who' in line ? (line.watts ?? 0) : 0), 0);

describe('the electricity bill', () => {
  it('has the same total for everybody, whether they have seen her leave for the moon or not', () => {
    expect(totalOf(CREDITS)).toBe(TOTAL_WATTS);
    expect(totalOf(CREDITS.filter(({ moon }) => !moon))).toBe(TOTAL_WATTS);
  });

  it('has a drawing for everybody who stands on it', () => {
    const consumers = [...CREDITS, ...CORRECTION].filter((line) => 'who' in line);
    const withoutDrawing = consumers
      .map(({ id }) => id)
      .filter((id) => id !== 'mouth') // hers is the kiss that she leaves everywhere
      .filter((id) => !existsSync(`public/art/credits/${id}.webp`));
    expect(withoutDrawing).toEqual([]);
  });
});
