import { describe, expect, it } from 'vitest';
import { Landings } from '../../src/table/landings.ts';

/** Something in the air, and what brings it down. */
function takeOff(): { flight: Promise<void>; arrive: () => void } {
  let arrive = (): void => {};
  const flight = new Promise<void>((done) => {
    arrive = done;
  });
  return { flight, arrive };
}

const aMoment = (): Promise<void> => new Promise((done) => setTimeout(done));

describe('numbers that fly to the meter', () => {
  it('count one after the other, also if the last one arrives first', async () => {
    const landings = new Landings();
    const [pair, lie] = [takeOff(), takeOff()];
    const counted: string[] = [];
    landings.expect(pair.flight, () => counted.push('+1 V'));
    landings.expect(lie.flight, () => counted.push('+3 A'));

    lie.arrive();
    await aMoment();
    expect(counted).toEqual([]);

    pair.arrive();
    await landings.all;
    expect(counted).toEqual(['+1 V', '+3 A']);
  });

  it('keep nobody waiting if nothing is in the air', async () => {
    await expect(new Landings().all).resolves.toBeUndefined();
  });
});
