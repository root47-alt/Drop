/** The light on its way into her head: which recording lasts as long as the gauge needs. Pure numbers, tested in tests/table/gulp.test.ts. */
import { clamp } from '../engine/ease.ts';

/** After so many milliseconds the light arrives in each recording of `into_head` (tools/audio/sfx_lamps.py). The longer, the higher. */
export const ARRIVALS: readonly number[] = [850, 1050, 1300, 1650, 1950, 2300, 2700];
/** A recording is played a little faster or slower to fit. With more than this one would hear that it is out of tune. */
const MOST_STRETCH = 1.05;
const IN_A_HURRY = 2;

export interface Gulp {
  /** Which recording. */
  take: number;
  /** How much faster it is played. */
  rate: number;
  /** After so many milliseconds the light has arrived. */
  arrives: number;
}

/** The hum of a light that is on its way for `ms` milliseconds. */
export function gulpFor(ms: number): Gulp {
  const distances = ARRIVALS.map((arrival) => Math.abs(Math.log(arrival / ms)));
  const take = distances.indexOf(Math.min(...distances));
  const rate = clamp(ARRIVALS[take] / ms, 1 / MOST_STRETCH, MOST_STRETCH);
  return { take, rate, arrives: ARRIVALS[take] / rate };
}

/** Whoever hurries hears one quick gulp, however much it is. */
export const QUICK_GULP: Gulp = { take: 0, rate: IN_A_HURRY, arrives: ARRIVALS[0] / IN_A_HURRY };
