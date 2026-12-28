/** Somebody plays without any idea: every string on every tariff, whatever is possible. Nothing impossible may come of it. */
import { describe, expect, it } from 'vitest';
import { afterRun, beginRun, keepBooks } from '../../src/rules/books.ts';
import { LAMP_IDS } from '../../src/rules/lamps.ts';
import type { Choice, Event, Run } from '../../src/rules/model.ts';
import { risks } from '../../src/rules/odds.ts';
import { newProfile } from '../../src/rules/profile.ts';
import { randomFrom, rollBelow } from '../../src/rules/random.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { playable } from '../../src/rules/saved.ts';
import { STRING_IDS } from '../../src/rules/strings.ts';
import { HARDEST_TARIFF } from '../../src/rules/tariffs.ts';
import { TRICK_IDS } from '../../src/rules/tricks.ts';

/** Without a gift of light now and then, nobody like this would ever see the later nights. */
const GIFT = 400;
/** The week, and the first nights after it. */
const NIGHTS_ENOUGH = 10;

const somebody = (seed: number) => {
  const dice = randomFrom(seed);
  return {
    oneOf: <T>(things: readonly T[]): T => things[rollBelow(dice, things.length)],
    onceIn: (times: number): boolean => rollBelow(dice, times) === 0,
  };
};

const givesUp = (choice: Choice): boolean => choice.do === 'give up' || choice.do === 'call it a night';

/** First what to do, then where: or a full shop would be nothing but buying. Nobody gives up all the time. */
function whatever({ oneOf, onceIn }: ReturnType<typeof somebody>, all: readonly Choice[]): Choice {
  const brave = all.filter((choice) => !givesUp(choice));
  const possible = onceIn(10) || !brave.length ? all : brave;
  const what = oneOf([...new Set(possible.map((choice) => choice.do))]);
  return oneOf(possible.filter((choice) => choice.do === what));
}

function expectNothingImpossible(run: Run): void {
  // What is no number becomes null in a save file, so this finds it as well.
  const saved: Run = JSON.parse(JSON.stringify(run));
  expect(playable(saved)).toEqual(run);
  const { dust, fuses, head, limit, tricks, table } = run;
  expect(Math.min(dust, fuses, head, table.meter.volts, table.meter.amps)).toBeGreaterThanOrEqual(0);
  expect(limit).toBeGreaterThan(0);
  expect(tricks.length).toBeLessThanOrEqual(3);
  if (run.phase === 'card') for (const risk of risks(run)) expect(risk).toBeLessThanOrEqual(1);
}

describe('whatever you do', () => {
  for (const start of STRING_IDS)
    it(`nothing impossible happens on the string ${start}`, () => {
      for (let tariff = 1; tariff <= HARDEST_TARIFF; tariff++) {
        const player = somebody(tariff);
        const run = newRun(tariff, { start, tariff, lamps: LAMP_IDS, tricks: TRICK_IDS });
        let profile = beginRun(newProfile(), { start, tariff });
        while (run.phase !== 'lost' && run.night < NIGHTS_ENOUGH) {
          if (run.phase === 'card' && player.onceIn(4)) run.table.meter.amps += GIFT * 4 ** run.night;
          const events: Event[] = [];
          play(run, whatever(player, choices(run)), (event) => events.push(event));
          expectNothingImpossible(run);
          profile = keepBooks(profile, run, events);
        }
        expect(afterRun(profile, run).news.goals.length).toBeGreaterThan(0);
      }
    });
});
