/** How something has ended, in the words of the game: large letters on the table. */
import { TABLE } from '../../content/table.ts';
import type { T } from '../../engine/i18n.ts';
import type { CardTable } from '../cardtable.ts';
import type { Place } from '../ways.ts';

const SHOWN_MS = 900;
/** The next thing begins while the letters fade. */
export const FADING_MS = 180;

/** Your cards make room for the letters. They come back when she points again, or with the next deal. */
export async function tellHowItEnded(
  table: CardTable,
  text: T,
  values: Record<string, string> = {},
): Promise<void> {
  const { g, hud, partners } = table;
  partners.duck(true);
  hud.floats.verdict(g.tr(text, values), SHOWN_MS);
  await g.wait(SHOWN_MS - FADING_MS);
}

/** A row as long as this was worth something. A shorter one goes quietly. */
const LONG_ROW = 3;
/** On the left of the badge that says what the next lie brings. */
const BESIDE_THE_BADGE: Place = [1590, 560];
const ROW_IS_OVER_MS = 2300;

/** She got away with a lie, or you hold the Blackout: the next lie that you catch is the first one again. */
export function endTheRow({ g, hud, sounds }: CardTable): void {
  const { inARow } = hud.meter;
  hud.meter.showRow(0);
  sounds.gotAway();
  if (inARow < LONG_ROW) return;
  hud.floats.pop(g.tr(TABLE.rowIsOver, { n: inARow }), BESIDE_THE_BADGE, 'row-over', ROW_IS_OVER_MS);
}
