/** The page after a run: how far you came, what you have found, and the button that everybody presses. */
import type { CardTable } from './cardtable.ts';

export type AfterRun = 'again' | 'title';

export async function showResult(table: CardTable): Promise<AfterRun> {
  await table.g.wait(2500);
  return 'title';
}
