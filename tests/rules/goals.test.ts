import { describe, expect, it } from 'vitest';
import { achievementsOf } from '../../src/content/achievements.ts';
import { afterRun, beginRun, closeBooks, doneSince, keepBooks, type News } from '../../src/rules/books.ts';
import { addsUp, DEED_IDS, deedKind, type DeedId } from '../../src/rules/deeds.ts';
import {
  GOALS,
  comingNow,
  goalHelpedBy,
  goalsFor,
  goalsOf,
  nearestGoal,
  nextGoals,
  SURPRISES,
  type Goal,
} from '../../src/rules/goals.ts';
import { LAMP_IDS } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { FIRST_PLAN, newProfile, openedBy, rangeOf, type Profile } from '../../src/rules/profile.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { bringToTheCounter } from '../../src/rules/shop.ts';
import { tableWith } from './table.ts';

/** Somebody who has only these goals left. */
const profileWithOnly = (...open: DeedId[]): Profile => ({
  ...newProfile(),
  deeds: DEED_IDS.filter((id) => !open.includes(id)),
});

/** A run in which nothing has happened yet that a deed could ask for. */
function quietRun(): Run {
  const run = tableWith([]);
  run.night = 0;
  return run;
}

const over = (run: Run): Run => ({ ...run, phase: 'lost' });
const idsOf = (goals: readonly Goal[]): DeedId[] => goals.map(({ deed }) => deed);

describe('goals', () => {
  it('are the first six deeds that are still to be done', () => {
    const goals = goalsOf(newProfile(), null);
    expect(goals).toHaveLength(GOALS);
    expect(idsOf(goals)).toEqual(DEED_IDS.filter((id) => !SURPRISES.includes(id)).slice(0, GOALS));
    for (const { deed, have, need, brings } of goals) {
      expect(have).toBe(0);
      expect(need).toBe(deedKind(deed).goal);
      expect(brings).toEqual(openedBy(deed));
    }
  });

  it('always hold two that come to everybody with time, as long as there are any', () => {
    const addingUp = DEED_IDS.filter(addsUp);
    expect(addingUp.length).toBeGreaterThanOrEqual(8);
    let profile = newProfile();
    for (const done of addingUp) {
      const left = addingUp.filter((id) => !profile.deeds.includes(id));
      const open = nextGoals(profile);
      expect(open).toHaveLength(GOALS);
      expect(open.filter(addsUp)).toEqual(left.slice(0, 2));
      profile = { ...profile, deeds: [...profile.deeds, done] };
    }
    expect(nextGoals(profile)).toHaveLength(GOALS);
  });

  it('stand in the order of the list', () => {
    const open = nextGoals({ ...newProfile(), deeds: ['mouth', 'halfway'] });
    expect(open).toEqual(DEED_IDS.filter((id) => open.includes(id)));
  });

  it('never name what only bad luck brings', () => {
    let profile = newProfile();
    while (nextGoals(profile).length) {
      for (const id of nextGoals(profile)) expect(SURPRISES).not.toContain(id);
      profile = { ...profile, deeds: [...profile.deeds, ...nextGoals(profile)] };
    }
    expect(profile.deeds).toHaveLength(DEED_IDS.length - SURPRISES.length);
  });

  it('say how far one has come: in this run, or in all of them', () => {
    const profile = { ...profileWithOnly('rich', 'nights'), nightsWon: 5 };
    const run = quietRun();
    run.stats.mostDust = 17;
    const have = (from: Run | null): Record<string, number> =>
      Object.fromEntries(goalsOf(profile, from).map((goal) => [goal.deed, goal.have]));
    expect(have(run)).toEqual({ rich: 17, nights: 5 });
    expect(have(null)).toEqual({ rich: 0, nights: 5 });
  });

  it('stay for the whole run, also when they are done', () => {
    const begun = beginRun(newProfile(), FIRST_PLAN);
    const run = quietRun();
    const before = idsOf(goalsOf(begun, run));
    run.stats.caught.mouth = 99;
    const profile = keepBooks(begun, run);
    expect(profile.deeds).toEqual(['mouth']);
    expect(idsOf(goalsOf(profile, run))).toEqual(before);
    expect(goalsOf(profile, run).find(({ deed }) => deed === 'mouth')).toMatchObject({
      have: deedKind('mouth').goal,
      need: deedKind('mouth').goal,
    });
  });

  it('move up when the run is over', () => {
    const run = quietRun();
    run.stats.caught.mouth = 99;
    const { news, profile } = afterRun(beginRun(newProfile(), FIRST_PLAN), over(run));
    expect(news.arrived).toEqual([{ deed: 'mouth', brings: openedBy('mouth'), isEarly: false }]);
    expect(idsOf(news.goals)).toEqual(nextGoals(profile));
    expect(news.goals.filter(({ isNew }) => isNew)).toHaveLength(1);
    expect(news.goals.at(-1)!.isNew).toBe(true);
  });

  it('are all that a run brings at once, except for what bad luck brings', () => {
    const run = quietRun();
    expect(nextGoals(newProfile())).not.toContain('hugeOverload');
    Object.assign(run.stats, { mostOverload: 1000, lostRounds: 99 });
    expect(keepBooks(beginRun(newProfile(), FIRST_PLAN), run).deeds).toEqual(['unlucky']);
  });

  it('are done at the first card if they were reached before they moved up', () => {
    const need = deedKind('nights').goal;
    const profile = { ...profileWithOnly('nights'), nightsWon: need + 20 };
    const [goal] = goalsOf(profile, null);
    expect(goal).toMatchObject({ have: need, need });
    expect(keepBooks(beginRun(profile, FIRST_PLAN), quietRun()).deeds).toContain('nights');
  });

  it('that move up when a run is over are never full already', () => {
    const { lamps, ...profile } = newProfile();
    const books = beginRun({ ...profile, lamps: { ...lamps, owned: LAMP_IDS.slice(0, 45) } }, FIRST_PLAN);
    const { news } = afterRun({ ...books, nightsWon: 60 }, over(quietRun()));
    for (const { have, need } of news.goals) expect(have).toBeLessThan(need);
    expect(news.arrived.map(({ deed }) => deed)).toEqual(['nights', 'lampKinds']);
  });

  it('of the run of the day bring no string', () => {
    const daily = { ...FIRST_PLAN, day: '2026-12-27' };
    const profile = profileWithOnly('win', 'rich');
    expect(goalsFor(profile, daily)).toEqual(['rich']);
    expect(beginRun(profile, daily).running!.goals).toEqual(['rich']);
  });

  it('of a run where nothing counts but the cards never wait for her sleep', () => {
    expect(goalsFor(profileWithOnly('sleepTalk', 'rich'), { ...FIRST_PLAN, justCards: true })).toEqual([
      'rich',
    ]);
  });

  it('know which one was nearly done', () => {
    const profile = beginRun(profileWithOnly('rich', 'nights', 'present'), FIRST_PLAN);
    const run = quietRun();
    expect(nearestGoal(goalsOf(profile, run))).toBeNull();
    run.stats.mostDust = 19;
    expect(nearestGoal(goalsOf(profile, run))).toMatchObject({ deed: 'rich', have: 19, need: 20 });
    run.stats.mostDust = 20;
    expect(nearestGoal(goalsOf(profile, run))).toBeNull();
  });
});

describe('something that you have never had', () => {
  const collector = (...stickers: Profile['stickers']['owned']): Profile => ({
    ...profileWithOnly('stickerKinds', 'collector'),
    stickers: { seen: [], owned: stickers },
  });

  it('helps with a goal that asks for different ones, as soon as half of it is done', () => {
    const run = quietRun();
    expect(goalHelpedBy(collector('bell', 'bolt'), run, 'stickers', 'lips')).toBeNull();
    const goal = goalHelpedBy(collector('bell', 'bolt', 'star'), run, 'stickers', 'lips');
    expect(goal).toMatchObject({ deed: 'stickerKinds', have: 3, need: 6 });
  });

  it('only helps if it is another one, and if the goal is on the list', () => {
    const run = quietRun();
    const threeOfThem = collector('bell', 'bolt', 'star');
    expect(goalHelpedBy(threeOfThem, run, 'stickers', 'bell')).toBeNull();
    expect(goalHelpedBy(threeOfThem, run, 'tricks', 'photo')).toBeNull();
    const withoutGoals = { ...threeOfThem, deeds: [...DEED_IDS] };
    expect(goalHelpedBy(withoutGoals, run, 'stickers', 'lips')).toBeNull();
  });
});

describe('what a deed brings', () => {
  it('is there for the next run', () => {
    expect(rangeOf(newProfile()).lamps).not.toContain('piggy');
    expect(rangeOf({ ...newProfile(), deeds: ['rich'] }).lamps).toContain('piggy');
  });

  it('is known from then on, but not yours', () => {
    const run = quietRun();
    run.stats.mostDust = 20;
    const begun = beginRun(profileWithOnly('rich'), FIRST_PLAN);
    const profile = keepBooks(begun, run);
    expect(doneSince(begun, profile)).toEqual(['rich']);
    expect(profile.lamps).toEqual({ seen: ['piggy'], owned: [] });
  });

  it('stays, also if the run makes room for another one', () => {
    const run = quietRun();
    run.stats.mostDust = 20;
    const profile = closeBooks(beginRun(profileWithOnly('rich'), FIRST_PLAN), { ...run, gaveUp: true });
    expect(profile.deeds).toContain('rich');
  });
});

describe('something new on his counter', () => {
  /** A run of somebody who has done nothing yet, one flip away from Watt's counter. */
  function almostAtTheCounter(seed = 5): Run {
    const run = newRun(seed, rangeOf(newProfile()));
    run.table.pairs = 2;
    run.table.meter = { volts: run.limit, amps: 1 };
    return run;
  }

  const moonAndCord = { lamps: ['moon'], tricks: ['cord'] } as const;
  const bring = (run: Run): void =>
    bringToTheCounter(run, { lamps: [...moonAndCord.lamps], tricks: ['cord'] });

  it('lies there the next time you come, in the place of something else', () => {
    const run = almostAtTheCounter();
    bring(run);
    play(run, { do: 'switch' });
    expect(run.shop!.lamps).toHaveLength(4);
    expect(run.shop!.lamps).toContain('moon');
    expect(run.shop).toMatchObject({ trick: 'cord', fresh: moonAndCord });
    expect(run.fresh).toEqual({ lamps: [], tricks: [] });
  });

  it('comes at once if the night that opened the shop has brought it', () => {
    const run = almostAtTheCounter();
    play(run, { do: 'switch' });
    const before = [...run.shop!.lamps];
    bring(run);
    expect(run.shop!.lamps.filter((id) => !before.includes(id))).toEqual(['moon']);
    expect(run.shop).toMatchObject({ trick: 'cord', fresh: moonAndCord });
  });

  it('takes only empty places while you are buying, and waits for the others', () => {
    const run = almostAtTheCounter();
    play(run, { do: 'switch' });
    run.dust = 50;
    play(run, { do: 'buy fuse' });
    const before = [...run.shop!.lamps];
    bring(run);
    expect(run.shop!.lamps).toEqual(before);
    expect(run.fresh.lamps).toEqual(['moon']);
    play(run, { do: 'reroll' });
    expect(run.shop!.lamps).toContain('moon');
    expect(run.shop!.trick).toBe('cord');
  });

  it('hangs where you have just bought something', () => {
    const run = almostAtTheCounter();
    play(run, { do: 'switch' });
    run.dust = 50;
    play(run, { do: 'buy lamp', offer: 2, socket: 5 });
    bring(run);
    expect(run.shop!.lamps[2]).toBe('moon');
  });

  it('wears its ribbon only once', () => {
    const run = almostAtTheCounter();
    bring(run);
    play(run, { do: 'switch' });
    run.dust = 50;
    play(run, { do: 'reroll' });
    expect(run.shop!.fresh).toEqual({ lamps: [], tricks: [] });
  });

  it('is nothing new where everything is there from the start', () => {
    const run = newRun(5);
    bring(run);
    expect(run.fresh).toEqual({ lamps: [], tricks: [] });
    expect(new Set(run.range.lamps).size).toBe(run.range.lamps.length);
  });
});

describe('what is done before it is on the list', () => {
  /** All three are far down the list. */
  const feats = (): Run => {
    const run = quietRun();
    Object.assign(run.stats, { firstRoundNights: 3, bestWatts: 50_000, longestRow: 12 });
    return run;
  };
  const after = (profile: Profile, run: Run) => afterRun(beginRun(profile, FIRST_PLAN), over(run));
  const deedsIn = (news: News): DeedId[] => news.arrived.map(({ deed }) => deed);

  it('is never asked for again', () => {
    const profile = keepBooks(beginRun(newProfile(), FIRST_PLAN), feats());
    expect(profile.deeds).toEqual([]);
    expect(profile.doneEarly).toEqual(['firstRound', 'bigCharge', 'row']);
    let later = profile;
    while (nextGoals(later).length) {
      for (const id of profile.doneEarly) expect(nextGoals(later)).not.toContain(id);
      later = { ...later, deeds: [...later.deeds, ...nextGoals(later)] };
    }
  });

  it('comes one by one, so that every run leaves something: a string first, the lamps in the order of the list', () => {
    const first = after(newProfile(), feats());
    expect(deedsIn(first.news)).toEqual(['row']);
    expect(first.news.arrived[0].isEarly).toBe(true);
    expect(first.news.waiting).toBe(2);
    expect(rangeOf(first.profile).strings).toEqual(expect.arrayContaining(openedBy('row').strings));
    const second = after(first.profile, quietRun());
    expect(deedsIn(second.news)).toEqual(['firstRound']);
    const third = after(second.profile, quietRun());
    expect(deedsIn(third.news)).toEqual(['bigCharge']);
    expect(third.news.waiting).toBe(0);
    expect(deedsIn(after(third.profile, quietRun()).news)).toEqual([]);
  });

  it('comes in twos while many things are waiting', () => {
    const comingWith = (count: number): number =>
      comingNow({ ...newProfile(), doneEarly: DEED_IDS.slice(0, count) }).length;
    expect([0, 1, 10, 11, 20].map(comingWith)).toEqual([0, 1, 1, 2, 2]);
  });

  it('comes once with a run, also when the player stays up after the week', () => {
    const won: Run = { ...feats(), phase: 'won' };
    won.stats.won = true;
    const week = afterRun(beginRun(newProfile(), FIRST_PLAN), won);
    const endless = afterRun(week.profile, over(won));
    expect(deedsIn(week.news)).toEqual(['row']);
    expect(deedsIn(endless.news)).toEqual(['row']);
    expect(endless.news.waiting).toBe(week.news.waiting);
  });

  it('does not come with a run that does not count', () => {
    const waiting: Profile = { ...newProfile(), doneEarly: ['row'] };
    const givenUp: Run = { ...quietRun(), phase: 'lost', gaveUp: true };
    expect(afterRun(beginRun(waiting, FIRST_PLAN), givenUp).profile.doneEarly).toEqual(['row']);
  });

  it('brings no string in the run of the day', () => {
    const daily = { ...FIRST_PLAN, day: '2026-12-27' };
    const withString = DEED_IDS.find((id) => openedBy(id).strings.length && !SURPRISES.includes(id))!;
    expect(withString).toBe('blackouts');
    const run = quietRun();
    run.stats.blackouts = 99;
    expect(keepBooks(beginRun(newProfile(), daily), run).doneEarly).toEqual([]);
    expect(keepBooks(beginRun(newProfile(), FIRST_PLAN), run).doneEarly).toEqual(['blackouts']);
  });

  it('is an achievement at once: Steam names them all from the first day', () => {
    const profile = keepBooks(beginRun(newProfile(), FIRST_PLAN), feats());
    expect(achievementsOf(profile)).toEqual(['deed.firstRound', 'deed.bigCharge', 'deed.row']);
  });
});
