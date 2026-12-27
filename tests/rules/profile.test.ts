import { describe, expect, it } from 'vitest';
import { afterRun, beginRun, keepBooks } from '../../src/rules/books.ts';
import { DEED_IDS, type DeedId } from '../../src/rules/deeds.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import { ENDING_IDS } from '../../src/rules/endings.ts';
import { deedsToAimAt, isClose, nearestDeed, nextPicture } from '../../src/rules/nearly.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import {
  bestLiar,
  bestWith,
  completeProfile,
  FIRST_PLAN,
  hardestOpenTariff,
  newOnTheWall,
  newProfile,
  openedBy,
  rangeOf,
  type Plan,
  type Profile,
} from '../../src/rules/profile.ts';
import { randomFrom, rollBelow } from '../../src/rules/random.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { HARDEST_TARIFF } from '../../src/rules/tariffs.ts';
import { layCards, tableWith, take } from './table.ts';

/** A run with this plan that has come to its end in the given night (counted from 1). */
function finished(plan: Plan, night: number, watts: number): Run {
  const run = newRun(1, plan);
  const won = night >= NIGHTS;
  Object.assign(run, { night: night - 1, phase: night === NIGHTS ? 'won' : 'lost' });
  Object.assign(run.stats, { bestWatts: watts, won });
  return run;
}

/** Begins a run and ends it. */
function after(profile: Profile, plan: Plan, night: number, watts = 100) {
  return afterRun(beginRun(profile, plan), finished(plan, night, watts));
}

describe('a profile', () => {
  it('grows out of any old save', () => {
    expect(completeProfile(undefined)).toEqual(newProfile());
    expect(completeProfile({ runs: 3 })).toEqual({ ...newProfile(), runs: 3 });
  });

  it('forgets names that have left the game', () => {
    const old = JSON.parse(
      '{"deeds":["win","flying"],"lamps":{"seen":["gold","torch"]},"moons":{"gold":2,"torch":1},"plan":{"start":"nets"}}',
    );
    const profile = completeProfile(old);
    expect(profile.deeds).toEqual(['win']);
    expect(profile.lamps).toEqual({ seen: ['gold'], owned: [] });
    expect(profile.moons).toEqual({ gold: 2 });
    expect(profile.plan).toEqual(FIRST_PLAN);
  });

  it('opens nothing that needs a deed before the deed has brought it', () => {
    const range = rangeOf(newProfile());
    expect(range.strings).toEqual(['leftovers']);
    expect(range.lamps).not.toContain('disco');
    expect(rangeOf({ ...newProfile(), arrived: ['confession'] }).lamps).toContain('disco');
  });

  it('gets exactly one new thing for every deed', () => {
    for (const deed of DEED_IDS) {
      const { lamps, tricks, strings } = openedBy(deed);
      expect(lamps.length + tricks.length + strings.length, deed).toBe(1);
    }
  });
});

describe('the books of a run', () => {
  it('count a deed at once, and tell of it when the run is over', () => {
    const run = tableWith(['gold']);
    run.stats.mostDust = 20;
    const during = keepBooks(beginRun(newProfile(), FIRST_PLAN), run);
    expect(during.deeds).toEqual(['rich']);
    run.phase = 'lost';
    const { news } = afterRun(during, run);
    expect(news.arrived).toEqual([{ deed: 'rich', lamps: ['piggy'], tricks: [], strings: [] }]);
  });

  it('do not change the profile they are given', () => {
    const before = beginRun(newProfile(), FIRST_PLAN);
    const copy = structuredClone(before);
    afterRun(before, finished(FIRST_PLAN, 4, 900));
    expect(before).toEqual(copy);
  });

  it('note what was seen on the counter and what hung on the string', () => {
    const run = tableWith(['gold', 'eye']);
    run.shop = {
      lamps: ['moth', null],
      trick: 'photo',
      sticker: 'star',
      rerolls: 0,
      notes: [[]],
      chosenNote: 0,
    };
    const profile = keepBooks(newProfile(), run);
    expect(profile.lamps).toEqual({ seen: ['gold', 'eye', 'moth'], owned: ['gold', 'eye'] });
    expect(profile.tricks).toEqual({ seen: ['photo'], owned: [] });
    expect(profile.running!.firsts).toEqual(['gold', 'eye']);
    expect(newOnTheWall({ ...profile, admired: ['gold'] })).toEqual(['eye']);
    expect(keepBooks(profile, run).running!.firsts).toEqual(['gold', 'eye']);
  });

  it('remember whose lies ended in a Blackout', () => {
    const run = tableWith([]);
    layCards(run, 'key', 'bell', 'blackout');
    run.tonight = ['earsShut'];
    const events: Event[] = [
      { type: 'reveal', card: 2, blackouts: [2], claims: [claim('eyes', 0, true), claim('wings', 2, false)] },
      { type: 'reveal', card: 0, blackouts: [2], claims: [claim('mouth', 0, true)] },
    ];
    const { fooled } = keepBooks(newProfile(), run, events).running!;
    expect(fooled).toEqual({ mouth: 0, eyes: 1, antennae: 0, wings: 0 });
    expect(bestLiar(fooled)).toBe('eyes');
    expect(bestLiar({ mouth: 0, eyes: 0, antennae: 0, wings: 0 })).toBeNull();
  });
});

const claim = (part: 'mouth' | 'eyes' | 'wings', card: number, lie: boolean) => ({ part, card, lie });

describe('after a run', () => {
  it('a won one opens the next tariff, a lost one does not', () => {
    const lost = after(newProfile(), FIRST_PLAN, 6);
    expect(lost.news.tariff).toBeNull();
    expect(hardestOpenTariff(lost.profile)).toBe(1);
    const won = after(lost.profile, FIRST_PLAN, NIGHTS);
    expect(won.news.tariff).toBe(2);
    expect(hardestOpenTariff(won.profile)).toBe(2);
    expect(after(won.profile, FIRST_PLAN, NIGHTS).news.tariff).toBeNull();
  });

  it('knows the first win with every tariff, also with the hardest one, after which none opens', () => {
    const almostThere: Plan = { start: 'leftovers', tariff: HARDEST_TARIFF - 1 };
    const { profile } = after(newProfile(), almostThere, NIGHTS);
    expect(hardestOpenTariff(profile)).toBe(HARDEST_TARIFF);
    const hardest: Plan = { start: 'gossip', tariff: HARDEST_TARIFF };
    const first = after(profile, hardest, NIGHTS);
    expect(first.news).toMatchObject({ isFirstWin: true, tariff: null });
    expect(hardestOpenTariff(first.profile)).toBe(HARDEST_TARIFF);
    const second = after(first.profile, { ...hardest, start: 'leftovers' }, NIGHTS);
    expect(second.news.isFirstWin).toBe(false);
    expect(after(newProfile(), FIRST_PLAN, 3).news.isFirstWin).toBe(false);
  });

  it('keeps the best of every string and tariff', () => {
    let { profile } = after(newProfile(), FIRST_PLAN, 3, 500);
    ({ profile } = after(profile, FIRST_PLAN, 2, 900));
    expect(profile.best.leftovers).toEqual({ 1: { night: 3, watts: 900, wins: 0 } });
    ({ profile } = after(profile, { start: 'leftovers', tariff: 2 }, NIGHTS, 700));
    expect(bestWith(profile, 'leftovers')).toEqual({ night: NIGHTS, watts: 700, wins: 1, tariff: 2 });
    expect(bestWith(profile, 'gossip')).toBeNull();
  });

  it('gives a moon to every lamp that has won, and lets it grow with harder tariffs', () => {
    const second: Plan = { ...FIRST_PLAN, tariff: 2 };
    const lamps = newRun(1, FIRST_PLAN).sockets.flatMap((lamp) => lamp?.id ?? []);
    const won = after(newProfile(), FIRST_PLAN, NIGHTS);
    expect([...won.news.moons].sort()).toEqual([...lamps].sort());
    expect(won.profile.moons[lamps[0]]).toBe(1);
    expect(after(won.profile, second, 6).news.moons).toEqual([]);
    const harder = after(won.profile, second, NIGHTS);
    expect(harder.news.moons).toHaveLength(lamps.length);
    expect(harder.profile.moons[lamps[0]]).toBe(2);
    expect(after(harder.profile, FIRST_PLAN, NIGHTS).news.moons).toEqual([]);
  });

  it('explains the moons only when the very first ones appear', () => {
    const lost = after(newProfile(), FIRST_PLAN, 3);
    expect(lost.news.isFirstMoon).toBe(false);
    const won = after(lost.profile, FIRST_PLAN, NIGHTS);
    expect(won.news.isFirstMoon).toBe(true);
    expect(after(won.profile, { ...FIRST_PLAN, tariff: 2 }, NIGHTS).news.isFirstMoon).toBe(false);
  });

  it('counts runs, wins and runs won in a row', () => {
    let { profile } = after(newProfile(), FIRST_PLAN, NIGHTS);
    ({ profile } = after(profile, FIRST_PLAN, NIGHTS));
    expect(profile).toMatchObject({ runs: 2, wins: 2, streak: 2, longestStreak: 2 });
    ({ profile } = after(profile, FIRST_PLAN, 1));
    expect(profile).toMatchObject({ runs: 3, wins: 2, streak: 0, longestStreak: 2 });
  });

  it('speaks of records from the second run on', () => {
    const first = after(newProfile(), FIRST_PLAN, 3, 500);
    expect(first.news.records).toEqual([]);
    const second = after(first.profile, FIRST_PLAN, 3, 800);
    expect(second.news.records).toEqual(['watts']);
    expect(after(second.profile, FIRST_PLAN, 2, 100).news.records).toEqual([]);
  });

  it('counts a run once, also if the winner stays up', () => {
    const won = after(newProfile(), FIRST_PLAN, NIGHTS, 9000);
    const later = afterRun(won.profile, finished(FIRST_PLAN, NIGHTS + 2, 90_000));
    expect(later.profile).toMatchObject({ runs: 1, wins: 1, streak: 1, bestNight: 9, bestWatts: 90_000 });
    expect(later.profile.running).toBeNull();
    expect(later.news.tariff).toBeNull();
  });

  it('counts only the first try at the run of a day, with its endless nights', () => {
    const plan: Plan = { ...FIRST_PLAN, day: '2026-12-27' };
    const won = after(newProfile(), plan, NIGHTS, 9000);
    const later = afterRun(won.profile, finished(plan, NIGHTS + 1, 50_000));
    expect(later.profile.days).toEqual({ '2026-12-27': { night: 8, watts: 50_000, won: true } });
    expect(after(later.profile, plan, 2).profile.days).toEqual(later.profile.days);
    expect(after(later.profile, plan, NIGHTS + 3, 90_000).profile.days).toEqual(later.profile.days);
  });

  it('the start page remembers the last choice, but not the run of the day', () => {
    const profile = beginRun(newProfile(), { start: 'leftovers', tariff: 3 });
    expect(beginRun(profile, { start: 'gossip', tariff: 7, day: '2026-12-27' }).plan).toEqual(profile.plan);
  });
});

describe('the next picture', () => {
  it('is never one for which you would have to lose', () => {
    const all = ENDING_IDS.map((_, nth) =>
      nextPicture({ ...newProfile(), endings: ENDING_IDS.slice(0, nth) }),
    );
    for (const lost of ['goodnight', 'window', 'sleep', 'stairs', 'lightsout', 'knock']) {
      expect(all).not.toContain(lost);
    }
    expect(all[0]).toBe('bzzt');
  });

  it('is missing when only her knock is still to come', () => {
    const endings = ENDING_IDS.filter((id) => id !== 'knock');
    expect(nextPicture({ ...newProfile(), endings })).toBeNull();
  });
});

describe('the nearest deed', () => {
  it('is one that is still open, and close when half of it is done', () => {
    const run = tableWith([]);
    run.night = 0;
    expect(isClose(nearestDeed(newProfile(), run)!)).toBe(false);
    expect(nearestDeed({ ...newProfile(), deeds: [...DEED_IDS] }, run)).toBeNull();
    run.stats.blackouts = 7;
    run.stats.mostDust = 19;
    expect(nearestDeed(newProfile(), run)).toEqual({ deed: 'rich', have: 19, need: 20 });
    expect(isClose(nearestDeed(newProfile(), run)!)).toBe(true);
    expect(nearestDeed({ ...newProfile(), deeds: ['rich'] }, run)?.deed).toBe('blackouts');
  });

  it('is never one for which you would have to lose', () => {
    const run = tableWith([]);
    Object.assign(run.stats, { lostRounds: 4, lampsOut: 7, biggestLoss: 2999 });
    const names = deedsToAimAt(newProfile(), run).map(({ deed }) => deed);
    for (const bad of ['unlucky', 'kissedOut', 'bigLoss', 'closeCall']) expect(names).not.toContain(bad);
    expect(names).toHaveLength(DEED_IDS.length - 4);
  });

  it('is never one that is done but not written down yet', () => {
    const run = tableWith([]);
    run.stats.mostDust = 23;
    const names = deedsToAimAt(newProfile(), run).map(({ deed }) => deed);
    expect(names).not.toContain('rich');
  });

  it('stands at the top of a list of everything that is still open', () => {
    const run = tableWith([]);
    run.night = 0;
    run.stats.mostDust = 19;
    const profile = { ...newProfile(), deeds: ['win', 'mouth'] as DeedId[] };
    const list = deedsToAimAt(profile, run);
    expect(list[0]).toEqual({ deed: 'rich', have: 19, need: 20 });
    expect(list.map(({ deed }) => deed)).not.toContain('win');
    expect(list).toContainEqual({ deed: 'confession', have: 0, need: 1 });
  });

  it('hears of a Blackout that really was taken', () => {
    const run = tableWith([]);
    layCards(run, 'key', 'blackout');
    run.tonight = ['earsShut'];
    const events = take(run, 'blackout', 'eyes');
    expect(keepBooks(newProfile(), run, events).running!.fooled.eyes).toBe(0);
  });
});
