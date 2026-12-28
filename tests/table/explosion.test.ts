/** One beat for every lamp that makes the sum bigger, and the whole thing is never longer than one likes to watch. */
import { describe, expect, it } from 'vitest';
import type { LampId } from '../../src/rules/lamps.ts';
import { PARTS, type Run } from '../../src/rules/model.ts';
import { newProfile } from '../../src/rules/profile.ts';
import { beatMs, explosionIn, recordBefore, strengthOf } from '../../src/table/explosion.ts';
import { playInSteps, type Step } from '../../src/table/steps.ts';
import { layCards, tableWith } from '../rules/table.ts';

const NO_RECORD = Infinity;

/** Two pairs on the table, so the switch may go down. */
function charged(lamps: (LampId | null)[], volts: number, amps: number, limit: number): Run {
  const run = tableWith(lamps);
  run.table.pairs = 2;
  run.table.meter = { volts, amps };
  run.limit = limit;
  return run;
}

const flipped = (run: Run): Step[] => playInSteps(run, { do: 'switch' });
const allBeats = (beats: number): number =>
  Array.from({ length: beats }, (_, nth) => beatMs(nth)).reduce((sum, ms) => sum + ms, 0);

describe('the explosion at the switch', () => {
  it('begins with the charge on the meter, and has a beat for every lamp that makes it more', () => {
    const run = charged(['gold', 'siren', 'disco'], 4, 2, 1000);
    run.table.caught = [...PARTS, ...PARTS, ...PARTS]; // more than enough for the siren and the disco ball
    expect(explosionIn(flipped(run), NO_RECORD)).toMatchObject({ from: { volts: 4, amps: 2 }, beats: 2 });
  });

  it('counts the jackpot as a beat, and begins before it has doubled the amperes', () => {
    const run = charged([], 10, 3, 1000);
    layCards(run, 'key', 'blackout');
    run.table.claims = [];
    const explosion = explosionIn(playInSteps(run, { do: 'take', card: 0 }), NO_RECORD)!;
    expect(explosion.beats).toBe(1);
    expect(explosion.from.amps).toBe(3);
  });

  it('is none if the switch has not been touched', () => {
    const run = charged([], 10, 3, 1000);
    layCards(run, 'key', 'spool', 'blackout');
    run.table.claims = [];
    expect(explosionIn(playInSteps(run, { do: 'take', card: 0 }), NO_RECORD)).toBeNull();
  });

  it('knows how much she still needs', () => {
    const run = charged([], 10, 5, 100);
    run.head = 60;
    expect(explosionIn(flipped(run), NO_RECORD)).toMatchObject({ needed: 40, isEnough: true, size: 0.5 });
  });

  it('is gigantic if it is many times too much', () => {
    expect(explosionIn(flipped(charged([], 30, 10, 100)), NO_RECORD)!.isGigantic).toBe(true);
    expect(explosionIn(flipped(charged([], 20, 10, 100)), NO_RECORD)!.isGigantic).toBe(false);
  });

  it('is gigantic if it is a record, but only one that is good for something', () => {
    const enough = { isRecord: true, isGigantic: true };
    expect(explosionIn(flipped(charged([], 20, 10, 100)), 150)).toMatchObject(enough);
    const tooLittle = { isRecord: false, isGigantic: false };
    expect(explosionIn(flipped(charged([], 20, 10, 1000)), 150)).toMatchObject(tooLittle);
  });

  it('has to beat the best of all runs, also of this one, but nothing is a record in the very first run', () => {
    const run = charged([], 20, 10, 100);
    run.stats.bestWatts = 300;
    expect(recordBefore({ ...newProfile(), runs: 2, bestWatts: 500 }, run)).toBe(500);
    expect(recordBefore({ ...newProfile(), runs: 2, bestWatts: 100 }, run)).toBe(300);
    expect(recordBefore({ ...newProfile(), runs: 0, bestWatts: 0 }, run)).toBe(Infinity);
  });

  it('is short with one lamp, and with twenty it does not take much more than three seconds', () => {
    expect(allBeats(1)).toBeLessThan(400);
    expect(allBeats(20)).toBeGreaterThan(2000);
    expect(allBeats(20)).toBeLessThan(3200);
  });

  it('hits harder with every lamp, and harder the more light it is', () => {
    const small = { size: 0.1, beats: 4 };
    const large = { size: 2, beats: 4 };
    const hits = [0, 1, 2, 3, 4].map((nth) => strengthOf(small, nth));
    expect(hits).toEqual([...hits].sort((a, b) => a - b));
    expect(strengthOf(large, 4)).toBeGreaterThan(strengthOf(small, 4));
    expect(strengthOf(large, 4)).toBeLessThanOrEqual(1);
  });

  it('hits with everything it has if no lamp has anything to say', () => {
    expect(strengthOf({ size: 0.2, beats: 0 }, 0)).toBe(strengthOf({ size: 0.2, beats: 3 }, 3));
  });
});
