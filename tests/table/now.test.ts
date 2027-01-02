import { describe, expect, it } from 'vitest';
import { HOUSE_RULE_IDS, type HouseRuleId } from '../../src/rules/houserules.ts';
import { LAMP_IDS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { newRun } from '../../src/rules/run.ts';
import { newLamp, openShop } from '../../src/rules/shop.ts';
import { tomorrowWith } from '../../src/table/shop/ahead.ts';
import { nowOf, nowOnTheCounter, stoppedBy, withLamp } from '../../src/table/shop/now.ts';
import { tableWith } from '../rules/table.ts';

/** You stand at Watt's counter, with these lamps on your string. */
function atTheCounter(...lamps: (LampId | null)[]): Run {
  const run = tableWith(lamps);
  openShop({ run, tell: () => {} });
  run.shop!.notes = [[], []];
  return run;
}

/** The number in the sentence of a lamp: so many amps for each thing that it counts. */
const each = (id: LampId): number => Number(/\+(\d+) A/.exec(lampKind(id).text.en)![1]);

describe('what a lamp on your string does right now', () => {
  it('counts what hangs there', () => {
    expect(nowOf(atTheCounter('chandelier', 'warm', 'moon'), 0)).toEqual({
      volts: 0,
      amps: 3 * each('chandelier'),
      times: 1,
    });
    expect(nowOf(atTheCounter('twin', 'moth', 'red'), 0)!.amps).toBe(2 * each('twin'));
    expect(nowOf(atTheCounter('saver', 'warm'), 0)!.amps).toBe(6 * each('saver'));
  });

  it('counts the dust that you have now, not what tomorrow will bring', () => {
    const run = atTheCounter('piggy');
    run.dust = 7;
    expect(nowOf(run, 0)!.amps).toBe(7 * each('piggy'));
  });

  it('counts every house rule of this run', () => {
    const run = atTheCounter('cone');
    run.pastRules = ['openBook', 'hurry'];
    expect(nowOf(run, 0)!.amps).toBe(tomorrowWith(run).pastRules.length * each('cone'));
  });

  it('says nothing about a lamp whose own sentence says it all', () => {
    for (const id of ['warm', 'eye', 'siren', 'candle'] as const)
      expect(nowOf(atTheCounter(id, 'red'), 0), id).toBeNull();
  });

  it('knows whose work a copying lamp does', () => {
    expect(nowOf(atTheCounter('toast', 'fairy'), 1)).toMatchObject({ copies: 'toast' });
    expect(nowOf(atTheCounter('mirror', 'toast'), 0)).toMatchObject({ copies: 'toast' });
    expect(nowOf(atTheCounter('mirror', 'taped'), 0)).toMatchObject({ copies: 'taped', times: 2 });
    expect(nowOf(atTheCounter('toast', 'fairy', 'fairy'), 2)).toMatchObject({ copies: 'toast' });
    expect(nowOf(atTheCounter(null, 'fairy'), 1)).toEqual({ copies: null, volts: 0, amps: 0, times: 1 });
  });

  it('knows whether a lamp that waits for others has what it wants', () => {
    expect(nowOf(atTheCounter('prism', 'red', 'rose', 'mint', 'violet'), 0)!.times).toBe(3);
    expect(nowOf(atTheCounter('prism', 'red', 'rose', 'mint'), 0)!.times).toBe(1);
    expect(nowOf(atTheCounter('fireflies', 'red'), 0)!.times).toBe(3);
    expect(nowOf(atTheCounter('fireflies', 'red', 'rose', 'mint', 'violet'), 0)!.times).toBe(1);
  });

  it('counts for the lamp that does the counting of another one', () => {
    const { copies, amps } = nowOf(atTheCounter('chandelier', 'fairy', 'warm'), 1)!;
    expect([copies, amps]).toEqual(['chandelier', 3 * each('chandelier')]);
  });

  it('does not count on her kisses or on her house rules', () => {
    const run = atTheCounter('chandelier', 'warm');
    const before = nowOf(run, 0);
    run.table.kissed = [0];
    run.shop!.notes = [['kissyNight'], ['fullMoon']];
    expect(nowOf(run, 0)).toEqual(before);
  });

  it('counts for a lamp on the counter as well, even if every socket is taken', () => {
    expect(nowOnTheCounter(atTheCounter('warm', 'moon'), 'chandelier')!.amps).toBe(3 * each('chandelier'));
    const full = atTheCounter('warm', 'warm', 'warm', 'warm', 'warm', 'warm', 'warm', 'warm');
    expect(nowOnTheCounter(full, 'chandelier')!.amps).toBe(8 * each('chandelier'));
  });

  it('says nothing about a full string if it depends on the lamp that goes', () => {
    const full = atTheCounter('red', 'rose', 'mint', 'violet', 'warm', 'warm', 'warm', 'warm');
    expect(nowOnTheCounter(full, 'prism')).toBeNull();
  });

  it('says nothing about a copying lamp before one knows who hangs beside it', () => {
    expect(nowOnTheCounter(atTheCounter('toast'), 'fairy')).toMatchObject({ copies: 'toast' });
    const full = atTheCounter('warm', 'warm', 'warm', 'warm', 'warm', 'warm', 'warm', 'toast');
    expect(nowOnTheCounter(full, 'fairy')).toBeNull();
  });

  it('only looks: neither the run nor the string changes', () => {
    const run = atTheCounter('chandelier', 'warm', 'fairy');
    const before = structuredClone(run);
    nowOf(run, 0);
    nowOf(run, 2);
    expect(withLamp(run, 'moon', 5).sockets[5]!.id).toBe('moon');
    expect(run).toEqual(before);
  });
});

describe('a lamp that can do nothing tomorrow', () => {
  /** You stand at the counter, every picture wears a sticker, and she has chosen these house rules. */
  function beforeANightWith(rules: HouseRuleId[], seed: number): Run {
    const run = atTheCounter();
    run.random = newRun(seed).random;
    for (const picture of run.pictures) picture.sticker = 'star';
    run.shop!.notes = [rules, []];
    return run;
  }
  /** What can be done depends on the pictures that she deals. So many evenings are tried. */
  const EVENINGS = Array.from({ length: 20 }, (_, seed) => seed + 1);
  const canDoSomething = (id: LampId, rules: HouseRuleId[]): boolean =>
    EVENINGS.some((seed) => {
      const evening = tomorrowWith(beforeANightWith(rules, seed));
      return lampKind(id).canWork?.(evening, newLamp(id)) ?? true;
    });

  it('names the house rule that stops it, for every lamp and every rule', () => {
    for (const id of LAMP_IDS.filter((lamp) => canDoSomething(lamp, []))) {
      for (const rule of HOUSE_RULE_IDS) {
        const isStopped = !canDoSomething(id, [rule]);
        expect(stoppedBy(beforeANightWith([rule], 1), newLamp(id)), `${id}, ${rule}`).toBe(
          isStopped ? rule : null,
        );
      }
    }
  });

  it('finds it among two rules, and only in the note that you have chosen', () => {
    const run = beforeANightWith(['hurry', 'eyesShut'], 1);
    expect(stoppedBy(run, newLamp('eye'))).toBe('eyesShut');
    run.shop!.chosenNote = 1;
    expect(stoppedBy(run, newLamp('eye'))).toBeNull();
  });

  it('knows that she can read, even with her fingers in her ears', () => {
    const run = beforeANightWith(['earsShut'], 1);
    expect(stoppedBy(run, newLamp('phone'))).toBe('earsShut');
    run.tricks = ['letter'];
    expect(stoppedBy(run, newLamp('phone'))).toBeNull();
  });

  it('knows what a lamp of yours has collected already', () => {
    const run = beforeANightWith(['earsShut'], 1);
    const microphone = newLamp('microphone');
    expect(stoppedBy(run, microphone)).toBe('earsShut');
    expect(stoppedBy(run, { ...microphone, grown: 20 })).toBeNull();
  });
});
