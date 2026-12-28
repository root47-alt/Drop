/** A run that comes from the demo goes on in the full game, and nobody counts it twice. */
import { describe, expect, it } from 'vitest';
import { afterRun, beginRun, keepBooks } from '../../src/rules/books.ts';
import { DEED_IDS } from '../../src/rules/deeds.ts';
import { goalsFor, nextGoals, offerOnly } from '../../src/rules/goals.ts';
import type { Run } from '../../src/rules/model.ts';
import { FIRST_PLAN, isNewcomer, newProfile, type Profile } from '../../src/rules/profile.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { layAside, stillWaiting, takeUp } from '../../src/rules/waiting.ts';
import { shine } from './table.ts';

/** She has just fallen asleep on this night (counted from 1), and Watt's counter is open. */
function wonNight(night: number): Run {
  const run = newRun(4);
  run.night = night - 1;
  shine(run, run.limit * 2);
  return run;
}

/** Somebody who has played this run up to here. */
const playerOf = (run: Run, before = newProfile()): Profile => keepBooks(beginRun(before, FIRST_PLAN), run);

/** What a save file makes of it. */
const saved = <Data>(data: Data): Data => JSON.parse(JSON.stringify(data));

describe('a run that waits', () => {
  it('has left the table, and stands in the books like any other', () => {
    const run = wonNight(4);
    const { profile, waiting } = layAside(playerOf(run), run);
    expect(profile).toMatchObject({ runs: 1, wins: 0, streak: 0, bestNight: 4, running: null });
    expect(profile.endings).toEqual([]);
    expect(waiting.run).toEqual(run);
    expect(waiting.running.plan).toEqual(FIRST_PLAN);
  });

  it('goes on at the same counter with the same lamps, also out of a save file', () => {
    const run = wonNight(4);
    const { waiting } = layAside(playerOf(run), run);
    const goesOn = stillWaiting(saved(waiting))!.run;
    expect(goesOn).toEqual(run);
    play(goesOn, { do: 'next night' });
    expect(goesOn).toMatchObject({ phase: 'card', night: 4 });
  });

  it('counts once, whatever becomes of it', () => {
    const run = wonNight(4);
    const { profile, waiting } = layAside(playerOf(run), run);
    const goingOn = takeUp(profile, waiting);
    expect(goingOn.runs).toBe(0);
    expect(isNewcomer(goingOn)).toBe(false);

    const lost = afterRun(goingOn, { ...waiting.run, night: 5, phase: 'lost' });
    expect(lost.profile).toMatchObject({ runs: 1, wins: 0, bestNight: 6 });
    const won = { ...waiting.run, night: 6, phase: 'won' as const };
    won.stats = { ...won.stats, won: true };
    expect(afterRun(goingOn, won).profile).toMatchObject({ runs: 1, wins: 1, streak: 1 });
  });

  it('has more to do where it goes on than where it comes from', () => {
    offerOnly(['mouth', 'halfway']);
    const run = wonNight(3);
    const { profile, waiting } = layAside(playerOf(run), run);
    offerOnly(DEED_IDS);
    expect(waiting.running.goals).toEqual(['mouth', 'halfway']);
    expect(takeUp(profile, waiting).running!.goals).toEqual(goalsFor(profile, FIRST_PLAN));
    expect(nextGoals(profile).length).toBeGreaterThan(2);
  });

  it('is none if it cannot be played any more, or if there never was one', () => {
    const run = wonNight(4);
    const { waiting } = layAside(playerOf(run), run);
    const old = saved(waiting);
    old.run.sockets[0]!.id = 'gas lantern' as never;
    expect(stillWaiting(old)).toBeNull();
    expect(stillWaiting(undefined)).toBeNull();
  });
});
