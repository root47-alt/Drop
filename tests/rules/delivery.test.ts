import { describe, expect, it } from 'vitest';
import { afterRun, beginRun, closeBooks } from '../../src/rules/books.ts';
import { DEED_IDS } from '../../src/rules/deeds.ts';
import { countWaiting, MOST_AT_ONCE, nextDeliveries } from '../../src/rules/delivery.ts';
import { completeProfile, FIRST_PLAN, newProfile, rangeOf, type Profile } from '../../src/rules/profile.ts';
import { tableWith } from './table.ts';

/** Somebody who has done everything in the first run. */
const veteran: Profile = { ...newProfile(), deeds: [...DEED_IDS] };

function lostRun() {
  const run = tableWith([]);
  run.phase = 'lost';
  return run;
}

const playOn = (profile: Profile) => afterRun(beginRun(profile, FIRST_PLAN), lostRun());

describe('what a deed opens', () => {
  it('comes a few things at a time, until everything is there', () => {
    let profile = veteran;
    for (let waiting = countWaiting(profile); waiting > 0; waiting -= MOST_AT_ONCE) {
      const { profile: after, news } = playOn(profile);
      expect(news.arrived).toHaveLength(Math.min(waiting, MOST_AT_ONCE));
      expect(news.waiting).toBe(waiting - news.arrived.length);
      profile = after;
    }
    expect([...profile.arrived].sort()).toEqual([...DEED_IDS].sort());
    expect(rangeOf(profile).strings).toHaveLength(7);
  });

  it('is known from then on, but not yours', () => {
    const { profile, news } = playOn(veteran);
    for (const { lamps, tricks } of news.arrived) {
      expect(profile.lamps.seen).toEqual(expect.arrayContaining(lamps));
      expect(profile.tricks.seen).toEqual(expect.arrayContaining(tricks));
    }
    expect(profile.lamps.owned).toEqual([]);
  });

  it('can be seen one run ahead', () => {
    const { profile, news } = playOn(veteran);
    expect(news.next).toEqual(nextDeliveries(profile));
    expect(playOn(profile).news.arrived).toEqual(news.next);
  });

  it('comes later if the run made room for a new one', () => {
    const run = tableWith([]);
    run.stats.mostDust = 20;
    const profile = closeBooks(beginRun(newProfile(), FIRST_PLAN), run);
    expect(profile).toMatchObject({ runs: 1, deeds: ['rich'], arrived: [] });
    expect(playOn(profile).news.arrived.map(({ deed }) => deed)).toEqual(['rich']);
  });

  it('stays open for whoever had it before there were deliveries', () => {
    expect(completeProfile({ deeds: ['win'] }).arrived).toEqual(['win']);
  });
});
