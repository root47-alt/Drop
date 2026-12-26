import { describe, expect, it } from 'vitest';
import { evenings } from '../src/content/index.ts';
import * as R from '../src/game/run.ts';
import { LIVE, type Part } from '../src/game/talk.ts';

/** The first hand of a night that is played by electric light: on night 5 the candle hand comes first. */
const bright = (n: number): number => R.WEEK[n].findIndex((h) => h.special !== 'candle' && h.special !== 'practice');
/** Plays the calendar only: evening `day`, then the night after it. Returns what @nolights said and who really acts. */
function after(day: number, seed: number, again = false): { said: Part; acting: Part[] } {
  const r = R.newRun(seed, again); r.night = day; R.startNight(r); const said = R.train(r); R.train(r); R.nextNight(r); expect(r.night).toBe(day + 1); expect(r.practised).toBe(said); R.startNight(r);
  let acting: Part[] = []; for (r.hand = 0; r.hand <= bright(day + 1); r.hand++) acting = R.prepareHand(r, false).cfg.acting; return { said, acting };
}

describe('the evening', () => {
  it('@nolights tells the truth about the coming night', () => {
    for (let seed = 1; seed < 120; seed++) for (const again of [false, true]) {
      for (const day of [1, 2, 3, 4]) { const x = after(day, seed, again); expect(x.acting, `day ${day} seed ${seed}`).toContain(x.said); }
      expect(after(5, seed, again).acting).toEqual([...LIVE]); expect(after(6, seed, again).acting).toEqual([]);
    }
  });
  it('trains every part now and then', () => { const seen = new Set<Part>(); for (let s = 1; s < 60; s++) seen.add(after(2, s).said); expect(seen.size).toBe(LIVE.length); });
  it('counts a bulb you add on top of what the coming night gives you', () => {
    for (let day = 1; day <= 6; day++) { const r = R.newRun(day); r.night = day; R.startNight(r); R.loseLights(r, 2); R.topUp(r, day + 1); const base = R.lights(r); expect(base).toBeGreaterThanOrEqual(R.MIN_LIGHTS[day + 1]); R.apply(r, { light: 1 }); R.nextNight(r); R.startNight(r); expect(R.lights(r)).toBe(Math.min(R.SOCKETS, base + 1)); }
  });
  it('has a post for whatever she trained, every day', () => { for (const e of evenings) for (const p of LIVE) expect(e.practised?.[p as 'eyes'].t.en.length).toBeGreaterThan(10); });
});
