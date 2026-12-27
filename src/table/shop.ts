/** Watt's counter between two nights: lamps, a trick, a sticker, and what tomorrow brings. */
import type { CardTable } from './cardtable.ts';

/** Stays at the counter until you leave for the next night. */
export async function visitShop(table: CardTable): Promise<void> {
  // Until the counter is built, the night goes on at once. A robot buys by itself.
  const isRobot = table.g.q.has('auto');
  while (table.run.phase === 'shop') {
    await table.perform(isRobot ? await table.choose(table) : { do: 'next night' });
  }
}
