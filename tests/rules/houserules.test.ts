/** Every house rule does what stands on her note, and her two notes keep their promises. */
import { describe, expect, it } from 'vitest';
import { canTalk } from '../../src/rules/claims.ts';
import {
  HOUSE_RULE_IDS,
  houseRule,
  payFor,
  possibleRules,
  type HouseRuleId,
} from '../../src/rules/houserules.ts';
import type { Choice, Run } from '../../src/rules/model.ts';
import { dustWith, LIMITS, limitWith, NIGHTS, startNight } from '../../src/rules/night.ts';
import { pairsBeforeTheSwitch } from '../../src/rules/round.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { newLamp } from '../../src/rules/shop.ts';
import { darkSockets, litSockets, touchedSocket, workingLamp } from '../../src/rules/sockets.ts';
import { HARDEST_TARIFF } from '../../src/rules/tariffs.ts';
import { flip, layCards, putSticker, shine, tableWith, take, wattsIn } from './table.ts';

const tell = () => {};
const only = (run: Run, action: Choice['do']): Choice[] =>
  choices(run).filter((choice) => choice.do === action);

describe('house rules', () => {
  const nightWith = (id: HouseRuleId, seed = 1): Run => {
    const run = tableWith(['moon', 'cellar', 'grow'], seed);
    run.tomorrow = [id];
    startNight({ run, tell });
    return run;
  };

  it('each has a name, a text and a piece of advice in both languages', () => {
    for (const id of HOUSE_RULE_IDS) {
      const { name, text, advice } = houseRule(id);
      for (const words of [name, text, advice])
        expect(Math.min(words.en.length, words.es.length), id).toBeGreaterThan(3);
    }
  });

  it('silent parts say nothing all night', () => {
    for (const [rule, part] of [
      ['eyesShut', 'eyes'],
      ['flatAntennae', 'antennae'],
      ['foldedWings', 'wings'],
    ] as const) {
      for (let seed = 1; seed <= 30; seed++) {
        const run = nightWith(rule, seed);
        expect(run.table.claims.map((claim) => claim.part)).not.toContain(part);
      }
    }
  });

  it('open book: one more part points before every card, but not at the words: a tariff counts on that', () => {
    const run = nightWith('openBook');
    expect(run.table.claims).toHaveLength(3);
    layCards(run, 'spool', 'cat', 'blackout');
    run.table.free = false;
    take(run, 'blackout');
    expect(run.table.wordClaims).toHaveLength(2);
  });

  it('loose contact: nobody points at the card for every third pair, and that pair brings 4 amps', () => {
    const run = tableWith([]);
    run.tonight = ['looseContact'];
    layCards(run, 'spool', 'cat', 'key', 'cake', 'lamp', 'snail', 'blackout');
    take(run, 'spool');
    expect(run.table.claims).not.toEqual([]);
    take(run, 'cat');
    expect(run.table.claims).toEqual([]);
    take(run, 'key');
    expect(run.table.meter.amps).toBe(1 + 4);
    take(run, 'cake');
    take(run, 'lamp');
    expect(run.table.claims).toEqual([]);
    expect(run.table.meter.amps).toBe(1 + 4);
  });

  it('full moon: one picture lies open, all round long', () => {
    const run = nightWith('fullMoon');
    const shining = (): string[] => run.table.fan.flatMap(({ picture, open }) => (open ? [picture!.id] : []));
    const [picture] = shining();
    expect(shining()).toHaveLength(1);
    run.table.free = false;
    const other = run.table.fan.find((card) => card.picture && !card.open)!.picture!.id;
    take(run, other);
    expect(shining()).toEqual([picture]);
  });

  it('a bow: one and a half times the amps for the pair that wears it', () => {
    const run = tableWith([]);
    run.tonight = ['bow'];
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    run.table.meter = { volts: 0, amps: 10 };
    run.table.magic.bow = 0;
    take(run, 'spool');
    expect(run.table.meter.amps).toBe(15);
    expect(run.table.magic.bow).not.toBeNull();
    run.table.magic.bow = run.table.fan.findIndex(({ picture }) => !picture);
    take(run, 'cat');
    expect(run.table.meter.amps).toBe(15);
  });

  it('fingers in her ears: no word helps', () => {
    expect(canTalk(nightWith('earsShut'))).toBe(false);
  });

  it('sticky finger: the first lamp does nothing, but its color still counts', () => {
    const run = tableWith(['red', 'rose', 'mint', 'violet', 'prism']);
    run.tonight = ['stickyFinger'];
    expect([touchedSocket(run), workingLamp(run, 0), workingLamp(run, 1)?.id]).toEqual([0, null, 'rose']);
    layCards(run, 'spool', 'cat', 'blackout');
    run.table.pairs = 1;
    take(run, 'cat');
    expect(wattsIn(flip(run))).toBe(5 * 3);
  });

  it('sticky finger: her lamp is as good as dark for those who count', () => {
    const run = tableWith(['red', 'rose', null, 'mint']);
    const dark = darkSockets(run);
    expect(litSockets(run)).toEqual([0, 1, 3]);
    run.tonight = ['stickyFinger'];
    expect(litSockets(run)).toEqual([1, 3]);
    expect(darkSockets(run)).toBe(dark + 1);
  });

  it('sticky finger: it lies on the first lamp, wherever that hangs', () => {
    const run = tableWith([null, 'red', 'rose']);
    run.tonight = ['stickyFinger'];
    expect([touchedSocket(run), workingLamp(run, 1)]).toEqual([1, null]);
  });

  it('cold start: the first card is not free', () => {
    expect(nightWith('openBook').table.free).toBe(true);
    expect(nightWith('coldStart').table.free).toBe(false);
  });

  it('clean cards: stickers do nothing', () => {
    const run = tableWith([]);
    putSticker(run, 'cat', 'bolt');
    layCards(run, 'spool', 'cat', 'blackout');
    run.tonight = ['cleanBacks'];
    take(run, 'cat');
    expect(run.table.meter.volts).toBe(5);
  });

  it('hand on the switch: it works from the fourth pair on', () => {
    expect(pairsBeforeTheSwitch(nightWith('handOnSwitch'))).toBe(4);
    const run = tableWith([]);
    run.tonight = ['handOnSwitch'];
    layCards(run, 'spool', 'cat', 'key', 'cake', 'lamp', 'blackout');
    for (const picture of ['spool', 'cat', 'key'] as const) take(run, picture);
    expect(only(run, 'switch')).toEqual([]);
    take(run, 'cake');
    expect(only(run, 'switch')).toHaveLength(1);
  });

  it('all at once: only the best round counts', () => {
    const run = tableWith([]);
    run.tonight = ['allAtOnce'];
    for (const watts of [40, 70, 50]) shine(run, watts);
    expect(run.head).toBe(70);
  });

  it('kissy night: one kiss more in every round', () => {
    expect(nightWith('kissyNight').table.kissed).toHaveLength(2);
    expect(nightWith('openBook').table.kissed).toHaveLength(1);
  });

  it('two Blackouts: two of her eight cards', () => {
    const { fan } = nightWith('twoBlackouts').table;
    expect([fan.length, fan.filter(({ picture }) => !picture).length]).toEqual([8, 2]);
  });

  it('sun is coming: three rounds', () => {
    expect(nightWith('hurry').rounds).toBe(3);
  });
});

describe('what she writes on her notes', () => {
  it('nothing that would change nothing', () => {
    const run = tableWith(['moon', 'ghost']);
    expect(possibleRules(run, 6)).not.toContain('cleanBacks');
    run.pictures[0].sticker = 'bolt';
    expect(possibleRules(run, 6)).toEqual(HOUSE_RULE_IDS);
    run.sockets[1] = null; // nothing to kiss besides the first one
    expect(possibleRules(run, 6)).not.toContain('kissyNight');
    run.sockets = [newLamp('moon'), newLamp('ghost'), newLamp('warm')];
    for (const lamp of run.sockets.slice(1)) lamp!.underGlass = true;
    expect(possibleRules(run, 6), 'what lies under glass has its kiss already').not.toContain('kissyNight');
    run.tariff = HARDEST_TARIFF; // no first card is free there
    expect(possibleRules(run, 6)).not.toContain('coldStart');
    run.sockets = [null, null];
    expect(possibleRules(run, 6)).not.toContain('stickyFinger');
  });

  it('the hardest rules only later in the week, and always enough for two notes with two rules', () => {
    const run = tableWith(['moon']);
    expect(possibleRules(run, 1)).not.toContain('twoBlackouts');
    for (let night = 0; night < NIGHTS; night++)
      expect(possibleRules(run, night).length).toBeGreaterThanOrEqual(4);
  });
});

describe('notes with house rules', () => {
  const inTheShopAfterNight = (night: number, tariff = 1): Run => {
    const run = tableWith(['moon', 'ghost']);
    Object.assign(run, { night, tariff, limit: 1, fuses: 1 });
    shine(run, 1);
    return run;
  };

  it('there are none for the second night, and two to choose from after that', () => {
    expect(inTheShopAfterNight(0).shop!.notes).toEqual([[]]);
    expect(inTheShopAfterNight(0, 2).shop!.notes).toHaveLength(2);
    for (let night = 1; night < NIGHTS - 1; night++) {
      const { notes } = inTheShopAfterNight(night).shop!;
      expect(notes.map((rules) => rules.length)).toEqual([1, 1]);
      expect(notes[0]).not.toEqual(notes[1]);
      expect(payFor(notes[0])).toBeLessThanOrEqual(payFor(notes[1]));
    }
  });

  it('the note you choose holds, and a nasty one pays when the night begins', () => {
    const run = inTheShopAfterNight(3);
    run.shop!.notes = [['openBook'], ['cleanBacks']];
    run.dust = 0;
    play(run, { do: 'choose note', note: 1 });
    play(run, { do: 'next night' });
    expect(run.tonight).toEqual(['cleanBacks']);
    expect(run.dust).toBe(payFor(['cleanBacks']));
    expect(run.dust).toBeGreaterThan(0);
  });

  it('each of them knows its own watts and its own dust', () => {
    const run = inTheShopAfterNight(3);
    run.shop!.notes = [['openBook'], ['fullMoon', 'hurry']];
    const [kind, nasty] = run.shop!.notes;
    expect([limitWith(run, []), limitWith(run, kind)]).toEqual([LIMITS[4], LIMITS[4] * 1.25]);
    expect([dustWith(run, kind), dustWith(run, nasty)]).toEqual([0, payFor(nasty)]);
    for (const note of [0, 1]) {
      const promised = limitWith(run, run.shop!.notes[note]);
      const later = structuredClone(run);
      play(later, { do: 'choose note', note });
      play(later, { do: 'next night' });
      expect(later.limit).toBe(promised);
    }
  });

  it('for the last night dust is worth nothing, and for the second too much: there every dust makes her a twentieth weaker', () => {
    for (const night of [1, NIGHTS - 1]) {
      const run = inTheShopAfterNight(night - 1, 2);
      run.shop!.notes = [['kissyNight'], ['hurry']];
      const [kind, nasty] = run.shop!.notes;
      expect([dustWith(run, nasty), limitWith(run, kind)]).toEqual([0, LIMITS[night]]);
      expect(limitWith(run, nasty) / LIMITS[night]).toBeCloseTo(0.85, 1);
      const { dust } = run;
      play(run, { do: 'choose note', note: 1 });
      play(run, { do: 'next night' });
      expect([run.dust, run.stats.paidNotes]).toEqual([dust, 0]);
    }
  });

  it('nobody has chosen what holds in the very first night, so it pays nothing either', () => {
    for (let seed = 1; seed < 30; seed++) expect(newRun(seed, { tariff: 2, start: 'album' }).dust).toBe(0);
  });

  it('when the same night comes again, there is nothing to choose and nothing to earn', () => {
    const run = tableWith(['moon']);
    run.tonight = ['cleanBacks'];
    for (let round = 0; round < 4; round++) shine(run, 1);
    expect(run.shop!.notes).toEqual([['cleanBacks']]);
    expect(only(run, 'choose note')).toEqual([]);
    const { dust } = run;
    play(run, { do: 'next night' });
    expect(run.tonight).toEqual(['cleanBacks']);
    expect(run.dust).toBe(dust);
  });
});
