/** The number at the switch is what the switch sends, however many lamps have their word in the last moment. */
import { describe, expect, it } from 'vitest';
import { trueSum } from '../../src/table/truesum.ts';
import { flip, tableWith, wattsIn } from '../rules/table.ts';

function charged(...[lamps, volts, amps]: [Parameters<typeof tableWith>[0], number, number]) {
  const run = tableWith(lamps);
  run.table.pairs = 2;
  run.table.meter = { volts, amps };
  return run;
}

describe('the sum at the switch', () => {
  it('is volts times amps as long as no lamp waits for the switch', () => {
    expect(trueSum(charged(['gold'], 4, 2))).toMatchObject({ watts: 8, times: 1, sockets: [] });
  });

  it('counts the lamps that multiply only then, and says which ones', () => {
    const run = charged(['gold', 'siren', null, 'disco'], 4, 2);
    run.table.caught = ['mouth', 'mouth', 'eyes', 'eyes', 'wings'];
    const { watts, times, sockets } = trueSum(run);
    expect(watts).toBe(4 * 2 * times!);
    expect(times).toBeGreaterThan(1);
    expect(sockets).not.toContain(0);
    expect(wattsIn(flip(run))).toBe(watts);
  });

  it('says no factor if it is not a whole number', () => {
    const run = charged(['piggy'], 4, 3);
    run.dust = 1;
    expect(trueSum(run)).toMatchObject({ watts: 4 * 7, times: null, sockets: [0] });
  });

  it('is nothing as long as there is nothing on the meter', () => {
    expect(trueSum(charged(['disco'], 0, 1))).toEqual({ watts: 0, head: 0, times: 1, sockets: [] });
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
