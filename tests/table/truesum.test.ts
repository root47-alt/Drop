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
    expect(trueSum(charged(['gold'], 4, 2))).toMatchObject({
      watts: 8,
      meter: { volts: 4, amps: 2 },
      sockets: [],
    });
  });

  it('counts the lamps that multiply only then, and says which ones', () => {
    const run = charged(['gold', 'siren', null, 'disco'], 4, 2);
    run.table.caught = ['mouth', 'mouth', 'eyes', 'eyes', 'wings'];
    const { watts, meter, sockets } = trueSum(run);
    expect(meter.volts).toBe(4);
    expect(meter.amps).toBeGreaterThan(2);
    expect(watts).toBe(4 * meter.amps);
    expect(sockets).not.toContain(0);
    expect(wattsIn(flip(run))).toBe(watts);
  });

  it('knows the amps after a lamp that adds some', () => {
    const run = charged(['piggy'], 4, 3);
    run.dust = 1;
    expect(trueSum(run)).toMatchObject({ watts: 4 * 7, meter: { volts: 4, amps: 7 }, sockets: [0] });
  });

  it('counts a lamp with a kiss on it twice', () => {
    const run = charged(['lava'], 17, 1);
    run.pairsTonight = 1;
    run.table.kissed = [0];
    expect(trueSum(run)).toMatchObject({ watts: 17 * 5, meter: { volts: 17, amps: 5 }, sockets: [0] });
  });

  it('grows with every lie, also when one lamp adds and another one multiplies', () => {
    const run = charged(['lava', 'lipstick'], 5, 2);
    run.pairsTonight = 1;
    run.table.caught = ['mouth', 'mouth'];
    const { meter } = trueSum(run);
    expect(trueSum(run)).toMatchObject({ watts: 5 * 8, meter: { volts: 5, amps: 8 }, sockets: [0, 1] });
    run.table.meter.amps++;
    expect(trueSum(run).meter.amps).toBeGreaterThan(meter.amps);
  });

  it('is nothing as long as there is nothing on the meter', () => {
    expect(trueSum(charged(['disco'], 0, 1))).toEqual({
      watts: 0,
      head: 0,
      meter: { volts: 0, amps: 1 },
      sockets: [],
    });
  });

  it('is what a safety bulb saves half of, whatever hangs beside it', () => {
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
