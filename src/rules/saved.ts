/** Runs that come out of a save file. The game may have grown since they were saved. */
import { LAMP_IDS } from './lamps.ts';
import type { Run } from './model.ts';
import { newRun, noStats } from './run.ts';
import { emptyShop } from './shop.ts';
import { TRICK_IDS } from './tricks.ts';

/** The saved run, if it can still be played. Whatever the rules have learned to count since then begins at nothing. */
export function playable(saved: Run | null | undefined): Run | null {
  if (!saved || !knowsItsThings(saved)) return null;
  const today = newRun(0);
  const magic = { ...today.table.magic, ...saved.table.magic };
  return {
    ...today,
    ...saved,
    table: { ...today.table, ...saved.table, magic },
    shop: saved.shop && { ...emptyShop(), ...saved.shop },
    stats: { ...noStats(), ...saved.stats },
  };
}

/** Lamps and tricks may have left the game since. */
function knowsItsThings({ sockets, tricks }: Run): boolean {
  const knowsTheLamps = sockets.every((lamp) => !lamp || LAMP_IDS.includes(lamp.id));
  return knowsTheLamps && tricks.every((id) => TRICK_IDS.includes(id));
}
