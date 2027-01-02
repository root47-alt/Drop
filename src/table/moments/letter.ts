/**
 * Your love letter. The lights come back on, she puts her cards down and reads it. Then she looks up at you.
 * That she has to take the Blackout back is only told after that (duel.ts).
 */
import { texture } from '../../art/load.ts';
import type { Gfx, Tex } from '../../engine/gfx.ts';
import type { CardTable } from '../cardtable.ts';
import { trickUrl } from '../trickart.ts';
import type { Place } from '../ways.ts';
import { forgetsTheCards, whereItDangles } from './inherhand.ts';
import './gift.css';

/** In units of her drawing. She holds it by the middle of its upper edge. */
const PAPER = { w: 168, h: 112, ax: 0.5, ay: 0.06 } as const;
const FLIGHT_MS = 460;
/** So long she has eyes for nothing but the letter. */
const READS_MS = 700;
/** So long she looks at you, even if she has nothing to say. */
const LOOKS_UP_MS = 600;

let picture: Promise<Tex> | null = null;
const pictureOfIt = (gfx: Gfx): Promise<Tex> => (picture ??= texture(gfx, 'tricks/letter.webp'));

export async function giveLetter(table: CardTable, from: Place): Promise<void> {
  const { g, hud, mood, voice, words } = table;
  hud.say(null);
  words.say(null, []); // Nobody needs them any more.
  await forgetsTheCards(table, async () => {
    const { place, size } = whereItDangles(g, PAPER);
    const flight = hud.floats.carry(trickUrl('letter'), from, place, size, FLIGHT_MS);
    const [tex] = await Promise.all([pictureOfIt(g.gfx), flight]);
    bringTheLightBack(table);
    mood.reads({ ...PAPER, tex }, place);
    g.world.lumi.flutter(1);
    await g.wait(READS_MS);
    mood.watch(null);
    await Promise.all([voice.sayIt('said'), g.wait(LOOKS_UP_MS)]);
  });
}

/** Every lamp jumps on at once. */
export function bringTheLightBack(table: CardTable): void {
  table.power(1);
  table.strand.flareAll();
}
