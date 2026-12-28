/** Runs that come out of a save file. The game may have grown since they were saved, and some names may have left it. */
import { HOUSE_RULE_IDS } from './houserules.ts';
import { LAMP_IDS } from './lamps.ts';
import type { Run, Wares } from './model.ts';
import { newRun, noStats } from './run.ts';
import { emptyShop } from './shop.ts';
import { STICKER_IDS } from './stickers.ts';
import { STRING_IDS } from './strings.ts';
import { TRICK_IDS } from './tricks.ts';

/** The saved run, if it can still be played. */
export function playable(saved: Run | null | undefined): Run | null {
  const run = saved ? broughtUpToDate(saved) : null;
  return run && knowsItsThings(run) ? run : null;
}

/** Whatever the rules have learned to count since then begins at nothing, and Watt sells only what there still is. */
function broughtUpToDate(saved: Run): Run {
  const today = newRun(0);
  const run = { ...today, ...saved };
  return {
    ...run,
    range: stillForSale(run.range),
    fresh: stillForSale(run.fresh),
    table: { ...today.table, ...saved.table, magic: { ...today.table.magic, ...saved.table.magic } },
    shop: saved.shop && { ...emptyShop(), ...saved.shop },
    stats: { ...noStats(), ...saved.stats },
  };
}

const stillForSale = ({ lamps, tricks }: Wares): Wares => ({
  lamps: lamps.filter((id) => LAMP_IDS.includes(id)),
  tricks: tricks.filter((id) => TRICK_IDS.includes(id)),
});

/** What hangs on the string, sticks on a picture, lies on the counter or is written on a note must still be in the game. */
function knowsItsThings({ start, sockets, tricks, pictures, tonight, tomorrow, shop }: Run): boolean {
  const lamps = [...sockets.map((lamp) => lamp?.id), ...(shop?.lamps ?? [])];
  const stickers = [...pictures.map(({ sticker }) => sticker), shop?.sticker];
  const rules = [...tonight, ...tomorrow, ...(shop?.notes.flat() ?? [])];
  return (
    STRING_IDS.includes(start) &&
    knowsAll(lamps, LAMP_IDS) &&
    knowsAll([...tricks, shop?.trick], TRICK_IDS) &&
    knowsAll(stickers, STICKER_IDS) &&
    knowsAll(rules, HOUSE_RULE_IDS)
  );
}

const knowsAll = <Id>(ids: readonly (Id | null | undefined)[], names: readonly Id[]): boolean =>
  ids.every((id) => !id || names.includes(id));
