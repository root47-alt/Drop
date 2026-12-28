/** The paper of the spare fuse on Watt's counter. */
import { describe, expect, it } from 'vitest';
import { COUNTER } from '../../src/content/counter.ts';
import type { Run } from '../../src/rules/model.ts';
import { play } from '../../src/rules/run.ts';
import { fusePrice, openShop } from '../../src/rules/shop.ts';
import { aboutTheFuse } from '../../src/table/shop/fusepaper.ts';
import { tableWith } from '../rules/table.ts';

function atTheCounterWithoutAFuse(): Run {
  const run = tableWith(['warm', 'red']);
  openShop({ run, tell: () => {} });
  run.fuses = 0;
  return run;
}

describe('the paper of the spare fuse', () => {
  it('says what it is good for', () => {
    expect(aboutTheFuse(atTheCounterWithoutAFuse())).toBe(COUNTER.fuse[1]);
  });

  it('says after a lost night that yours has burned out', () => {
    const run = atTheCounterWithoutAFuse();
    run.again = true;
    expect(aboutTheFuse(run)).toBe(COUNTER.burnedOut);
  });

  it('says why the price is another one, once you have bought one', () => {
    const run = atTheCounterWithoutAFuse();
    const firstPrice = fusePrice(run);
    run.dust = firstPrice;
    play(run, { do: 'buy fuse' });
    run.fuses = 0;
    run.again = true;
    expect(fusePrice(run)).toBeGreaterThan(firstPrice);
    expect(aboutTheFuse(run)).toBe(COUNTER.dearerFuse);
  });
});
