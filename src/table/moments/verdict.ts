/** How something has ended, in the words of the game: large letters on the table. */
import type { T } from '../../engine/i18n.ts';
import type { CardTable } from '../cardtable.ts';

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
