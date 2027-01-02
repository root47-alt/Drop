/** No fuse left: one lamp after the other goes out while she talks. The last one takes her sentence with it. */
import { afterRun } from '../../rules/books.ts';
import type { CardTable } from '../cardtable.ts';
import { hasScenes } from '../visit.ts';

const HER_FIRST_WORDS_MS = 500;
const BETWEEN_LAMPS_MS = 190;
const ONLY_HER_EYES_MS = 1700;

export async function lightsOut(table: CardTable): Promise<void> {
  const { fan, g, hud, mood, partners, sounds, strand, voice } = table;
  strand.stopCounting();
  fan.clear();
  partners.clear();
  mood.sober();
  hud.say(null);
  hud.sweepAway(); // White paper would shine on while the lamps go out.
  await g.wait(HER_FIRST_WORDS_MS);
  const lamps = strand.litSockets;
  for (const [nth, socket] of lamps.entries()) {
    if (nth === lamps.length - 1) await voice.untilSaid();
    strand.putOut(socket);
    sounds.lampDies(nth);
    await g.wait(BETWEEN_LAMPS_MS);
  }
  voice.hush();
  table.power(0);
  table.showOnlyHer();
  if (isPaintedAsWell(table)) return goBlack(table);
  sounds.lightsOut();
  await g.wait(ONLY_HER_EYES_MS);
}

/** The first time, a painting tells the same moment once more (src/table/ending.ts), with her eyes and with the sound. */
function isPaintedAsWell(table: CardTable): boolean {
  const { ending } = afterRun(table.g.data.profile, table.run).news;
  return hasScenes(table) && !!ending?.isNew && ending.id === 'lightsout';
}

/** Then it only has to become dark here. After the painting the light comes on again (lightUp in src/table/flow.ts). */
function goBlack({ g: { gfx, world }, hud }: CardTable): void {
  world.black = true;
  gfx.post.fade = 1;
  hud.el.style.opacity = '0';
}
