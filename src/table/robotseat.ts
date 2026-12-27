/**
 * A robot in your chair. Only for tests.
 * ?table=7&auto=reader        it plays the whole run (reader, glance, blind)
 * ?table=7&auto=reader&until=word   it stands up at this moment, and it is your turn
 */
import { newRobot, think, type Robot } from '../../tools/run/robots.ts';
import type { Run } from '../rules/model.ts';
import { askForChoice } from './asking.ts';
import type { CardTable } from './cardtable.ts';

const READS: Record<string, Robot['reads']> = { reader: 'well', glance: 'glance', blind: 'blind' };

/** Moments that are worth looking at. */
const MOMENTS: Record<string, (run: Run) => boolean> = {
  word: (run) => run.phase === 'word' && run.table.words > 0,
  shop: (run) => run.phase === 'shop',
  sticker: (run) => run.phase === 'shop' && !!run.shop?.sticker,
  rule: (run) => run.phase === 'card' && run.tonight.length > 0,
  trick: (run) => run.phase === 'card' && run.tricks.length > 0,
  dizzy: (run) => run.phase === 'card' && run.head > run.limit * 0.6,
  full: (run) => run.phase === 'card' && run.sockets.filter(Boolean).length >= 7,
  charged: (run) => run.phase === 'card' && run.table.pairs >= 3,
};

export function sitDown(table: CardTable, kind: string, until: string | null): void {
  const reads = READS[kind] ?? 'glance';
  const robot = newRobot(reads, reads === 'blind' ? 'random' : 'well', table.run.seed + 17);
  const isMyTurn = (run: Run) => !!until && !!MOMENTS[until]?.(run);
  let left = false;
  table.choose = async () => {
    left ||= isMyTurn(table.run);
    return left ? askForChoice(table) : think(table.run, robot);
  };
}
