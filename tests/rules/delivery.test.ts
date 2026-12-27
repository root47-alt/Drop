import { describe, expect, it } from 'vitest';
import { afterRun, beginRun, closeBooks } from '../../src/rules/books.ts';
import { DEED_IDS } from '../../src/rules/deeds.ts';
import { countWaiting, mostAfterRun } from '../../src/rules/delivery.ts';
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
    for (let nth = 1; countWaiting(profile) > 0; nth++) {
      const waiting = countWaiting(profile);
      const { profile: after, news } = playOn(profile);
      expect(news.arrived).toHaveLength(Math.min(waiting, mostAfterRun(nth)));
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
    let { profile, news } = playOn(veteran);
    for (let nth = 2; nth < 8; nth++) {
      const promised = news.next;
      ({ profile, news } = playOn(profile));
      expect(news.arrived).toEqual(promised);
    }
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
