/** A lamp leaves its socket for good and flies to her hand. There it dangles from her fingers. */
import { CORD } from '../../art/dangling.ts';
import type { Game } from '../../game.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { CardTable } from '../cardtable.ts';
import { lampUrl, type LampPicture } from '../lampart.ts';
import { inHerFingers } from '../mood.ts';
import type { Place } from '../ways.ts';

/** A lamp that flies over the page fills this box. (`.tb-carried` in hud/floats.css) */
const FLYING = { w: 170, h: 220 };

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
  const { place, size } = whereItDangles(g, picture);
  await hud.floats.carry(lampUrl(lamp), from, place, size);
  mood.showOff(picture, how);
}

/** The middle of the lamp once it hangs from her fingers, and how much smaller than a flying one it is there. */
function whereItDangles({ gfx, world }: Game, picture: LampPicture): { place: Place; size: number } {
  const { lumi, lumiCam } = world;
  const { w, h, ay } = inHerFingers(gfx, picture);
  const [x, y] = lumi.rig.gestures!.dangle!.item!;
  const [a, b] = lumi.matrix(lumiCam);
  const flying = picture.w * Math.min(FLYING.w / picture.w, FLYING.h / picture.h);
  return {
    place: lumi.at(lumiCam, x, y + CORD + (0.5 - ay) * h),
    size: (w * Math.hypot(a, b)) / flying,
  };
}
