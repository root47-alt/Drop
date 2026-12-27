/** A pair that counts more than once: the lamp that does it has to flare and to speak. */
import { describe, expect, it } from 'vitest';
import type { LampId } from '../../src/rules/lamps.ts';
import { newRun } from '../../src/rules/run.ts';
import { newLamp } from '../../src/rules/shop.ts';
import type { CardTable } from '../../src/table/cardtable.ts';
import { countAgain } from '../../src/table/moments/again.ts';

/** What one sees (sockets) and hears (lamps) of the counts after the first one. */
function watch(lamps: LampId[], { pairs, tonight, times }: Record<'pairs' | 'tonight' | 'times', number>) {
  const run = newRun(7);
  run.sockets = run.sockets.map((_, socket) => (lamps[socket] ? newLamp(lamps[socket]) : null));
  run.table.pairs = pairs;
  run.pairsTonight = tonight;
  const seen: number[] = [];
  const heard: (LampId | undefined)[] = [];
  const table = {
    strand: { flare: (socket: number) => void seen.push(socket) },
    sounds: { pairCountsAgain: (_nth: number, lamp?: LampId) => void heard.push(lamp) },
  } as unknown as CardTable;
  for (let nth = 2; nth <= times; nth++) countAgain(table, nth, run);
  return { seen, heard };
}

describe('a pair that counts again', () => {
  it('is the work of the toast at the fourth pair of a round', () => {
    const { seen, heard } = watch(['warm', 'toast'], { pairs: 4, tonight: 4, times: 2 });
    expect(seen).toEqual([1]);
    expect(heard).toEqual(['toast']);
  });

  it('is the work of the cuckoo at every third pair of the night, also when a lamp copies it', () => {
    const { seen, heard } = watch(['cuckoo', 'fairy'], { pairs: 2, tonight: 6, times: 3 });
    expect(seen).toEqual([0, 1]);
    expect(heard).toEqual(['cuckoo', 'cuckoo']);
  });

  it('is the work of one lamp twice if she has kissed it', () => {
    const { seen } = watch(['warm', 'cuckoo'], { pairs: 3, tonight: 3, times: 3 });
    expect(seen).toEqual([1, 1]);
  });

  it('has no lamp if it was sugar or a sticker', () => {
    const { seen, heard } = watch(['toast', 'cuckoo'], { pairs: 2, tonight: 2, times: 2 });
    expect(seen).toEqual([]);
    expect(heard).toEqual([undefined]);
  });
});
