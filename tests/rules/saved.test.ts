import { describe, expect, it } from 'vitest';
import type { Run } from '../../src/rules/model.ts';
import { randomFrom, rollBelow } from '../../src/rules/random.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { playable } from '../../src/rules/saved.ts';

/** What a save file makes of a run. */
const saved = (run: Run): Run => JSON.parse(JSON.stringify(run));

describe('a run from a save file', () => {
  it('goes on after every single choice', () => {
    const dice = randomFrom(8);
    const run = newRun(8);
    while (choices(run).length && run.phase !== 'won') {
      const possible = choices(run);
      play(run, possible[rollBelow(dice, possible.length)]);
      expect(playable(saved(run))).toEqual(saved(run));
    }
  });

  it('counts from nothing whatever the rules have learned to count since', () => {
    const run = saved(newRun(1));
    const older = saved(run);
    delete (older as Partial<Run>).fresh;
    delete (older.stats as Partial<Run['stats']>).tricks;
    expect(playable(older)).toEqual(run);
  });

  it('is left alone if one of its lamps has left the game', () => {
    const run = saved(newRun(1));
    run.sockets[0]!.id = 'gas lantern' as never;
    expect(playable(run)).toBeNull();
  });

  it('may be missing', () => {
    expect(playable(null)).toBeNull();
    expect(playable(undefined)).toBeNull();
  });
});
