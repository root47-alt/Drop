/** A pair counts once more, and one can see and hear which lamp is behind it: the toast pops up, the cuckoo calls. */
import type { LampId } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import { actingLamp } from '../../rules/sockets.ts';
import type { CardTable } from '../cardtable.ts';

export function countAgain({ strand, sounds }: CardTable, nth: number, run: Run): void {
  const lamp = lampBehind(run, nth);
  if (lamp) strand.flare(lamp.socket);
  sounds.pairCountsAgain(nth, lamp?.id);
}

/** The second count belongs to the first of these lamps, the third to the next one, or to the same one if she has kissed it. Sugar and stickers let a pair count again too, without a lamp. */
function lampBehind(run: Run, nth: number): { id: LampId; socket: number } | undefined {
  const helpers = run.sockets.flatMap((_, socket) => {
    const id = actingLamp(run, socket)?.id;
    return id && repeatsNow(run, id) ? [{ id, socket }] : [];
  });
  return helpers[Math.min(nth - 2, helpers.length - 1)];
}

/** These two do their work without an event of their own (see `countPair` in the rules). */
function repeatsNow(run: Run, id: LampId): boolean {
  if (id === 'toast') return run.table.pairs === 4;
  return id === 'cuckoo' && run.pairsTonight % 3 === 0;
}
