/** "Just cards": a run without a last night, without an ending, and with a name for how far it came. */
import { describe, expect, it } from 'vitest';
import { afterRun, beginRun, keepBooks } from '../../src/rules/books.ts';
import { nextGoals, goalsFor } from '../../src/rules/goals.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import { dustWith, isLastNight, limitWith, NIGHTS } from '../../src/rules/night.ts';
import {
  farthestWith,
  FIRST_PLAN,
  hardestOpenTariff,
  mayPlayJustCards,
  newProfile,
  type Plan,
  type Profile,
} from '../../src/rules/profile.ts';
import { nextRank, rankOf, RANKS } from '../../src/rules/ranks.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { playable } from '../../src/rules/saved.ts';
import { newLamp } from '../../src/rules/shop.ts';

const PLAN: Plan = { ...FIRST_PLAN, justCards: true };

/** She is one flip of the switch away from sleep, in this night (counted from 1). */
function almostAsleep(night: number, plan = PLAN): Run {
  const run = newRun(3, plan);
  Object.assign(run, { night: night - 1, head: run.limit - 1 });
  run.table.pairs = 2;
  run.table.meter = { volts: 20, amps: 1 };
  return run;
}

/** Flips the switch, and keeps the books as the game does after every choice. */
function winTheNight(run: Run, profile: Profile): { profile: Profile; told: Event['type'][] } {
  const events: Event[] = [];
  play(run, { do: 'switch' }, (event) => events.push(structuredClone(event)));
  return { profile: keepBooks(profile, run, events), told: events.map(({ type }) => type) };
}

const lose = (run: Run): Run => Object.assign(run, { phase: 'lost', shop: null });

describe('just cards', () => {
  it('opens with the first week that is won', () => {
    expect(mayPlayJustCards(newProfile())).toBe(false);
    const run = almostAsleep(NIGHTS, FIRST_PLAN);
    const { profile } = winTheNight(run, beginRun(newProfile(), FIRST_PLAN));
    const after = afterRun(profile, run);
    expect(mayPlayJustCards(after.profile)).toBe(true);
    expect(after.news.opensJustCards).toBe(true);
    const again = afterRun({ ...after.profile, running: null }, run);
    expect(again.news.opensJustCards).toBe(false);
  });

  it('is a race that she wins in the end: after the week her limit grows faster and faster', () => {
    const run = newRun(3, PLAN);
    const limitOf = (night: number): number => limitWith(Object.assign(run, { night: night - 2 }), []);
    const growth = [8, 9, 10, 11, 12, 13, 14].map((night) => limitOf(night) / limitOf(night - 1));
    expect(growth.slice(0, 2)).toEqual([2, 2]);
    for (const [nth, step] of growth.slice(2).entries()) expect(step).toBeGreaterThan(growth[nth + 1]);
  });

  it('goes straight on after the seventh night', () => {
    const run = almostAsleep(NIGHTS);
    const { told } = winTheNight(run, beginRun(newProfile(), PLAN));
    expect(told).toContain('won');
    expect(run.phase).toBe('shop');
    expect(run.stats.won).toBe(true);
    expect(run.shop?.hasKiss).toBe(true);
    play(run, { do: 'next night' });
    expect(run.night).toBe(NIGHTS);
    expect(run.phase).toBe('card');
  });

  it('has no last night: daring pays there as in every other one', () => {
    const [week, cards] = [FIRST_PLAN, PLAN].map((plan) => almostAsleep(NIGHTS - 1, plan));
    for (const run of [week, cards]) play(run, { do: 'switch' });
    expect(dustWith(week, ['hurry'])).toBe(0);
    expect(dustWith(cards, ['hurry'])).toBeGreaterThan(0);
    expect(limitWith(cards, ['hurry'])).toBeGreaterThan(limitWith(week, ['hurry']));
    expect(isLastNight(almostAsleep(NIGHTS))).toBe(false);
  });

  it('counts as a won run when it is over, with the lamps that won the week', () => {
    const before = beginRun(newProfile(), PLAN);
    const run = almostAsleep(NIGHTS);
    run.sockets[3] = newLamp('moon');
    const { profile } = winTheNight(run, before);
    expect(hardestOpenTariff(profile)).toBe(1);
    run.sockets[3] = null; // sold
    play(run, { do: 'next night' });
    const { profile: after, news } = afterRun(profile, lose(run));
    expect(after).toMatchObject({ runs: 1, wins: 1, bestNight: NIGHTS + 1 });
    expect(news.tariffs).toContain(2);
    expect(news.moons).toContain('moon');
    expect(farthestWith(after, 'leftovers')).toBe(NIGHTS + 1);
  });

  it('has no ending, and takes none away from another run', () => {
    const run = lose(almostAsleep(4));
    const { profile, news } = afterRun(beginRun(newProfile(), PLAN), run);
    expect(news.ending).toBeNull();
    expect(profile.endings).toEqual([]);
    expect(profile.earned).toEqual([]);
  });

  it('is offered again by the page before a run', () => {
    expect(beginRun(newProfile(), PLAN).plan).toEqual(PLAN);
  });

  it('asks for nothing that she only says in her sleep', () => {
    const open = nextGoals(newProfile());
    const profile = { ...newProfile(), deeds: [...open] };
    while (!nextGoals(profile).includes('sleepTalk')) profile.deeds.push(...nextGoals(profile));
    expect(goalsFor(profile, FIRST_PLAN)).toContain('sleepTalk');
    expect(goalsFor(profile, PLAN)).not.toContain('sleepTalk');
  });

  it('is still what it was when it comes out of a save file', () => {
    const run = newRun(5, PLAN);
    expect(playable(structuredClone(run))?.justCards).toBe(true);
    const { justCards: _, ...older } = newRun(5, FIRST_PLAN);
    expect(playable(older as Run)?.justCards).toBe(false);
  });

  it('leaves the choices of a week as they are', () => {
    expect(choices(newRun(5, PLAN))).toEqual(choices(newRun(5, FIRST_PLAN)));
  });
});

describe('what a run lights up', () => {
  it('grows from one room to the sun', () => {
    const nights = RANKS.map(({ from }) => from);
    expect(nights).toEqual([...nights].sort((a, b) => a - b));
    expect(rankOf(1)).toBe(RANKS[0]);
    expect(rankOf(8).from).toBe(7);
    expect(rankOf(99)).toBe(RANKS.at(-1));
  });

  it('always has something bigger, except for the sun', () => {
    expect(nextRank(0)).toBe(RANKS[0]);
    expect(nextRank(7)?.from).toBe(9);
    expect(nextRank(20)).toBeNull();
  });
});
