import { describe, expect, it } from 'vitest';
import { ARRIVALS, gulpFor, QUICK_GULP } from '../../src/table/gulp.ts';
import { fillingTime } from '../../src/table/hud/headgauge.ts';

/** The lamps are farther away than this only on paper: so long the light runs along the cable. */
const ON_THE_CABLE = 125;
const CHARGES = [0.05, 0.3, 0.6, 0.95, 1.2, 2.5, 3.5, 6, 9, 14, 80, 1200];

describe('the hum of the light on its way into her head', () => {
  it('ends when the number over her head has arrived, give or take a tenth', () => {
    for (const charge of CHARGES) {
      const ms = ON_THE_CABLE + fillingTime(0, charge);
      expect(gulpFor(ms).arrives / ms, `${charge}`).toBeGreaterThan(0.9);
      expect(gulpFor(ms).arrives / ms, `${charge}`).toBeLessThan(1.1);
    }
  });

  it('gets longer and higher the more light it is', () => {
    const takes = CHARGES.map((charge) => gulpFor(ON_THE_CABLE + fillingTime(0, charge)).take);
    expect(takes).toEqual([...takes].sort((a, b) => a - b));
    expect(takes.at(-1)).toBe(ARRIVALS.length - 1);
  });

  it('is never audibly out of tune', () => {
    for (let ms = 700; ms < 3000; ms += 50)
      expect(Math.abs(Math.log2(gulpFor(ms).rate))).toBeLessThan(1 / 12);
  });

  it('is over in half a second when you hurry', () => {
    expect(QUICK_GULP.arrives).toBeLessThan(500);
  });
});
