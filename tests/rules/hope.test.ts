/** When the table may offer to end a night: only if it is as good as lost, and without giving anything away. */
import { describe, expect, it } from 'vitest';
import { isBeyondHope } from '../../src/rules/hope.ts';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { layCards, tableWith } from './table.ts';

/** The last round of a night, before its first card. She can take a million watts. */
function lastRound(...lamps: LampId[]): Run {
  const run = tableWith(lamps);
  layCards(run, 'key', 'spool', 'snail', 'lamp', 'teacup', 'bell', 'blackout');
  run.round = run.rounds - 1;
  return run;
}

describe('a night that cannot be won any more', () => {
  it('is one that needs far more light than the best of all rounds could bring', () => {
    expect(isBeyondHope(lastRound('red', 'toast'))).toBe(true);
  });

  it('is not lost as long as one good round would do', () => {
    const run = lastRound('red', 'toast');
    run.head = run.limit - 150;
    expect(isBeyondHope(run)).toBe(false);
  });

  it('cannot be judged before the second round, or while nobody plays', () => {
    expect(isBeyondHope({ ...lastRound(), round: 0 })).toBe(false);
    expect(isBeyondHope({ ...lastRound(), phase: 'shop' })).toBe(false);
  });

  it('can always be saved by lamps that know no end', () => {
    for (const lamp of ['dice', 'microphone'] as const) expect(isBeyondHope(lastRound(lamp))).toBe(false);
  });

  it('needs one single round for everything if she only takes it all at once', () => {
    const run = lastRound('red', 'toast');
    run.head = run.limit - 150;
    run.tonight = ['allAtOnce'];
    expect(isBeyondHope(run)).toBe(true);
  });

  it('is judged on a sheet of paper: nothing has happened', () => {
    const run = lastRound('red', 'black', 'phone');
    const before = structuredClone(run);
    isBeyondHope(run);
    expect(run).toEqual(before);
  });
});
