import { describe, expect, it } from 'vitest';
import { HOUSE_RULE_IDS, houseRule } from '../../src/rules/houserules.ts';
import type { Run } from '../../src/rules/model.ts';
import { limitWith } from '../../src/rules/night.ts';
import { openShop } from '../../src/rules/shop.ts';
import { nightOf, tomorrowWith } from '../../src/table/shop/ahead.ts';
import { tableWith } from '../rules/table.ts';

function atTheCounter(): Run {
  const run = tableWith(['warm', 'red']);
  openShop({ run, tell: () => {} });
  return run;
}

describe('the night that a saved run waits in', () => {
  it('is the one that is on, and at the counter the next one', () => {
    const run = tableWith(['warm', 'red']);
    const tonight = run.night + 1;
    expect(nightOf(run)).toBe(tonight);
    openShop({ run, tell: () => {} });
    expect(nightOf(run)).toBe(tonight + 1);
  });

  it('is the same night once more after she has stayed awake', () => {
    const run = atTheCounter();
    run.again = true;
    expect(nightOf(run)).toBe(run.night + 1);
  });
});

describe('a look ahead from the counter', () => {
  it('shows the next night as it begins, and leaves tonight alone', () => {
    const run = atTheCounter();
    const before = structuredClone(run);
    const later = tomorrowWith(run);
    expect([later.night, later.phase]).toEqual([run.night + 1, 'card']);
    expect(run).toEqual(before);
  });

  it('keeps the promise of every note: her house rule, and how much light she can take with it', () => {
    for (const id of HOUSE_RULE_IDS) {
      const run = atTheCounter();
      run.shop!.notes = [[], [id]];
      const later = tomorrowWith(run, 1);
      expect(later.tonight, id).toContain(id);
      expect(later.limit, id).toBe(limitWith(run, [id]));
    }
  });
});

describe('the sentence of a house rule about how much she can take', () => {
  // A note shows the number itself, so it leaves out the last sentence of these rules (notes.ts).
  const lastSentence = (text: string): string => text.split(/(?<=[.!?])\s+/).at(-1)!;

  it('is the last one of every rule that changes it, and no other rule talks about it', () => {
    for (const id of HOUSE_RULE_IDS) {
      const { text, limit } = houseRule(id);
      expect(/\bcan( only)? take\b/.test(lastSentence(text.en)), `${id}: ${text.en}`).toBe(!!limit);
      expect(/\baguanta\b/.test(lastSentence(text.es)), `${id}: ${text.es}`).toBe(!!limit);
    }
  });

  it('is never the only one', () => {
    for (const { text } of HOUSE_RULE_IDS.map(houseRule).filter(({ limit }) => limit))
      for (const words of [text.en, text.es]) expect(lastSentence(words)).not.toBe(words);
  });
});
