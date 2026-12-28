/** The number at the switch is what the switch sends, however many lamps have their word in the last moment. */
import { describe, expect, it } from 'vitest';
import { LAMP_IDS, lampKind } from '../../src/rules/lamps.ts';
import { trueSum } from '../../src/table/truesum.ts';
import { flip, loseRound, tableWith, wattsIn } from '../rules/table.ts';

function charged(...[lamps, volts, amps]: [Parameters<typeof tableWith>[0], number, number]) {
  const run = tableWith(lamps);
  run.table.pairs = 2;
  run.table.meter = { volts, amps };
  return run;
}

describe('the sum at the switch', () => {
  it('is volts times amps as long as no lamp waits for the switch', () => {
    expect(trueSum(charged(['gold'], 4, 2))).toMatchObject({ watts: 8, gain: null, sockets: [] });
  });

  it('counts the lamps that multiply only then, and says which ones', () => {
    const run = charged(['gold', 'siren', null, 'disco'], 4, 2);
    run.table.caught = ['mouth', 'mouth', 'eyes', 'eyes', 'wings'];
    const { watts, gain, sockets } = trueSum(run);
    expect(gain).toMatchObject({ more: 'times' });
    expect(gain!.by).toBeGreaterThan(1);
    expect(watts).toBe(4 * 2 * gain!.by);
    expect(sockets).not.toContain(0);
    expect(wattsIn(flip(run))).toBe(watts);
  });

  it('says what a lamp adds in the words of the lamp: +4 A, not some factor', () => {
    const run = charged(['piggy'], 4, 3);
    run.dust = 1;
    expect(trueSum(run)).toMatchObject({ watts: 4 * 7, gain: { more: 'amps', by: 4 }, sockets: [0] });
  });

  it('counts a lamp with a kiss on it twice', () => {
    const run = charged(['lava'], 17, 1);
    run.pairsTonight = 1;
    run.table.kissed = [0];
    expect(trueSum(run)).toMatchObject({ watts: 17 * 5, gain: { more: 'amps', by: 4 }, sockets: [0] });
  });

  it('says how many times more it is as soon as one of the lamps multiplies', () => {
    const run = charged(['lava', 'lipstick'], 5, 2);
    run.pairsTonight = 1;
    run.table.caught = ['mouth', 'mouth'];
    expect(trueSum(run)).toMatchObject({ watts: 5 * 8, gain: { more: 'times', by: 4 }, sockets: [0, 1] });
  });

  it('says nothing if that is no whole number', () => {
    const run = charged(['piggy', 'lipstick'], 4, 3);
    run.dust = 1;
    run.table.caught = ['mouth', 'mouth'];
    expect(trueSum(run)).toMatchObject({ watts: 4 * 14, gain: null, sockets: [0, 1] });
  });

  it('is nothing as long as there is nothing on the meter', () => {
    expect(trueSum(charged(['disco'], 0, 1))).toEqual({ watts: 0, head: 0, gain: null, sockets: [] });
  });

  it('is what a glass fuse saves half of, whatever hangs beside it', () => {
    for (const lamp of LAMP_IDS.filter((id) => 'switch' in lampKind(id).on)) {
      const run = charged(['fuse', lamp], 7, 5);
      const { watts } = trueSum(run);
      expect(wattsIn(loseRound(run)), lamp).toBe(Math.ceil(watts / 2));
    }
  });

  it('leaves the run as it is', () => {
    const run = charged(['siren', 'disco'], 6, 3);
    const before = structuredClone(run);
    trueSum(run);
    expect(run).toEqual(before);
  });

  it('knows how much would be in her head then', () => {
    const run = charged([], 5, 3);
    run.head = 100;
    expect(trueSum(run)).toMatchObject({ watts: 15, head: 115 });
  });
});
