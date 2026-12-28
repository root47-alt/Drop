import { describe, expect, it } from 'vitest';
import type { Run, Shop } from '../../src/rules/model.ts';
import { randomFrom, rollBelow } from '../../src/rules/random.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { playable } from '../../src/rules/saved.ts';
import { openShop } from '../../src/rules/shop.ts';

/** What a save file makes of a run. */
const saved = (run: Run): Run => JSON.parse(JSON.stringify(run));

/** A run that stands at Watt's counter. */
function inTheShop(): Run {
  const run = newRun(1);
  openShop({ run, tell: () => {} });
  return run;
}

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

  it('is left alone if something in it has left the game', () => {
    const gone = 'gas lantern' as never;
    const uses: Record<string, (run: Run, shop: Shop) => void> = {
      'a lamp': (run) => (run.sockets[0]!.id = gone),
      'a trick': (run) => run.tricks.push(gone),
      'a sticker': (run) => (run.pictures[0].sticker = gone),
      'a house rule': (run) => run.tonight.push(gone),
      'its string': (run) => (run.start = gone),
      'a lamp for sale': (_, shop) => (shop.lamps[0] = gone),
      'a note for tomorrow': (_, shop) => shop.notes.push([gone]),
    };
    for (const [name, use] of Object.entries(uses)) {
      const run = saved(inTheShop());
      expect(playable(run), 'before').not.toBeNull();
      use(run, run.shop!);
      expect(playable(run), name).toBeNull();
    }
  });

  it('goes on without what Watt cannot sell any more', () => {
    const run = saved(newRun(1));
    const older = saved(run);
    older.range.lamps.push('gas lantern' as never);
    older.range.tricks.push('magic wand' as never);
    expect(playable(older)).toEqual(run);
  });

  it('may be missing', () => {
    expect(playable(null)).toBeNull();
    expect(playable(undefined)).toBeNull();
  });
});
