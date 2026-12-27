/** No fuse left: one lamp after the other goes out, until only her eyes are left. */
import type { CardTable } from '../cardtable.ts';

const BETWEEN_LAMPS_MS = 190;
const ONLY_HER_EYES_MS = 1700;

export async function lightsOut(table: CardTable): Promise<void> {
  const { g, fan, partners, strand, hud, mood, sounds } = table;
  fan.clear();
  partners.clear();
  mood.sober();
  hud.say(null);
  await g.wait(500);
  for (const [nth, socket] of strand.litSockets.entries()) {
    strand.putOut(socket);
    sounds.lampDies(nth);
    await g.wait(BETWEEN_LAMPS_MS);
  }
  sounds.lightsOut();
  table.power(0);
  table.showOnlyHer();
  await g.wait(ONLY_HER_EYES_MS);
}
