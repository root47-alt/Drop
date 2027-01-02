/** Something leaves your side for good and flies to her hand. There it dangles from her fingers. */
import { CORD } from '../../art/dangling.ts';
import type { Held } from '../../art/lumi.ts';
import type { Game } from '../../game.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { CardTable } from '../cardtable.ts';
import { lampUrl } from '../lampart.ts';
import { inHerFingers } from '../mood.ts';
import type { Place } from '../ways.ts';

/** A picture that flies over the page fills this box. (`.tb-carried` in hud/floats.css) */
const FLYING = { w: 170, h: 220 };
const CARDS_ARE_BACK_MS = 240;

/** You give her something. She puts her cards down for it, and for that moment there is nothing but the two of you. */
export async function forgetsTheCards(table: CardTable, moment: () => Promise<void>): Promise<void> {
  const { g, fan, hud, mood } = table;
  fan.lower();
  hud.el.classList.add('is-hers');
  mood.isSurprised();
  await moment();
  mood.letGo();
  fan.raise();
  hud.el.classList.remove('is-hers');
  await g.wait(CARDS_ARE_BACK_MS);
}

/** `how`: whether you have given it to her, or she has helped herself. */
export async function flyToHerHand(
  { g, hud, mood, strand }: CardTable,
  socket: number,
  lamp: LampId,
  how: 'a present' | 'taken',
): Promise<void> {
  const picture = strand.pictureFor(lamp);
  const from = strand.at(socket);
  strand.take(socket);
  if (!picture) return;
  const { place, size } = whereItDangles(g, inHerFingers(g.gfx, picture));
  await hud.floats.carry(lampUrl(lamp), from, place, size);
  mood.showOff(picture, how);
}

/** The middle of a thing once it hangs from her fingers, and how much smaller than a flying one it is there. */
export function whereItDangles(
  { world }: Game,
  { w, h, ay, cord }: Omit<Held, 'tex'>,
): { place: Place; size: number } {
  const { lumi, lumiCam } = world;
  const [x, y] = lumi.rig.gestures!.dangle!.item!;
  const [a, b] = lumi.matrix(lumiCam);
  const top = cord ? CORD : 0;
  return {
    place: lumi.at(lumiCam, x, y + top + (0.5 - ay) * h),
    size: Math.hypot(a, b) / Math.min(FLYING.w / w, FLYING.h / h),
  };
}
