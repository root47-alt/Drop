/** She has flopped on the seventh night. The papers leave, your lamps say good night, and she sleeps. */
import { TABLE } from '../../content/table.ts';
import type { CardTable } from '../cardtable.ts';

/** In the recording every lamp has its own note, from the first to the last, and they come slower and slower. */
const NEXT_NOTE_MS = 119;
const SLOWER_MS = 8;
const BANNER_MS = 2700;

export async function weekIsWon({ g, hud, strand, sounds }: CardTable): Promise<void> {
  hud.el.classList.add('gone');
  hud.floats.banner(g.tr(TABLE.won), [960, 330], 'gold', BANNER_MS);
  sounds.won();
  for (const [socket, { lamp }] of strand.hangings.entries()) {
    if (lamp) strand.flare(socket);
    await g.wait(NEXT_NOTE_MS + SLOWER_MS * socket);
  }
  await g.wait(1200);
}
