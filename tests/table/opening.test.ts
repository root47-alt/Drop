/** The very first night fills the table bit by bit: what is there, and what comes with which step. */
import { describe, expect, it } from 'vitest';
import { FIRST_RUN_SEED } from '../../src/content/lessons.ts';
import type { Choice, Run } from '../../src/rules/model.ts';
import { comingWith, missingAt, THINGS, type Thing } from '../../src/table/lessons/opening.ts';
import { playInSteps } from '../../src/table/steps.ts';
import { cardOfMouth, firstRun } from '../../tools/run/firstrun.ts';
import { tableWith } from '../rules/table.ts';

/** Plays this choice like the table shows it, and tells what came with which event. */
function arrivals(run: Run, choice: Choice): Partial<Record<Thing, string>> {
  let missing: readonly Thing[] = missingAt(run);
  const came: Partial<Record<Thing, string>> = {};
  for (const { event, run: then } of playInSteps(run, choice)) {
    const coming = comingWith(event, then, missing);
    for (const thing of coming) came[thing] = event.type;
    missing = missing.filter((thing) => !coming.includes(thing));
  }
  return came;
}

const takeWhatHerMouthSays = (run: Run): Choice => ({ do: 'take', card: cardOfMouth(run) });

describe('the very first night', () => {
  it('begins with nothing but her cards and your pictures', () => {
    expect(missingAt(firstRun(FIRST_RUN_SEED))).toEqual([...THINGS]);
  });

  it('brings the light with the first pair, and the notebook with the next tags', () => {
    const run = firstRun(FIRST_RUN_SEED);
    expect(arrivals(run, takeWhatHerMouthSays(run))).toEqual({
      charge: 'pair',
      notebook: 'points',
      sign: 'points',
    });
  });

  it('brings the switch and her head after two pairs', () => {
    const run = firstRun(FIRST_RUN_SEED);
    play(run, 1);
    expect(arrivals(run, takeWhatHerMouthSays(run))).toEqual({
      row: 'caught',
      head: 'points',
      switch: 'points',
    });
  });

  it('brings the jar as soon as the switch would bring some dust', () => {
    const run = firstRun(FIRST_RUN_SEED);
    run.limit = 1_000_000;
    play(run, 2);
    expect(missingAt(run)).toContain('dust');
    run.limit = 1;
    expect(missingAt(run)).not.toContain('dust');
  });

  it('brings the moons only when there is a second round', () => {
    const run = firstRun(FIRST_RUN_SEED);
    run.limit = 1_000_000;
    play(run, 2);
    expect(arrivals(run, { do: 'switch' })).toEqual({ night: 'deal' });
    expect(missingAt(run)).not.toContain('night');
  });

  it('never happens again', () => {
    expect(missingAt(tableWith([]))).toEqual([]);
    const sameNightAgain = firstRun(FIRST_RUN_SEED);
    sameNightAgain.stats.rounds = 5;
    expect(missingAt(sameNightAgain)).toEqual([]);
  });
});

/** Takes so many cards that her mouth points at. */
function play(run: Run, cards: number): void {
  for (let taken = 0; taken < cards; taken++) playInSteps(run, takeWhatHerMouthSays(run));
}
