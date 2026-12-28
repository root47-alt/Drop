/** After her last round she is still awake. Your spare fuse burns out instead of all your lamps, but she takes one of them home. */
import { CORD } from '../../art/dangling.ts';
import { TABLE } from '../../content/table.ts';
import type { Game } from '../../game.ts';
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { FUSE_IS_BLACK_MS } from '../hud/pockets.ts';
import { lampUrl, type LampPicture } from '../lampart.ts';
import { inHerFingers } from '../mood.ts';
import { payDust } from './flop.ts';

type StillSober = Extract<Event, { type: 'still sober' }>;
type TakenLamp = StillSober['takes'][number];

/** A lamp that flies over the page fills this box. (`.tb-carried` in hud/floats.css) */
const FLYING = { w: 170, h: 220 };

export async function stillSober(table: CardTable, { takes, dust }: StillSober, run: Run): Promise<void> {
  const { g, fan, partners, hud, mood, signs, sounds, voice } = table;
  signs.contact(true); // Whoever calls it a night at a dark card should see which lamp she takes.
  fan.clear();
  partners.clear();
  hud.say(null);
  hud.sweepAway();
  voice.hush(); // What she said about the last round would lie below the large letters.
  mood.sober();
  sounds.stillSober();
  hud.floats.banner(g.tr(TABLE.stillSober), [960, 264], 'pink', 1500);
  await hud.head.empty();
  sounds.fuseBurnsOut(FUSE_IS_BLACK_MS);
  await hud.pockets.burnFuse();
  if (takes.length) mood.reach();
  await g.wait(500);
  for (const taken of takes) await takeHome(table, taken);
  hud.say(g.tr(TABLE.sheTakes[takes.length]), 'low');
  await voice.sayIt();
  hud.pockets.show({ ...run, dust: run.dust - dust });
  await payDust(table, dust);
  await g.wait(300);
  hud.say(null);
  mood.letGo();
}

async function takeHome({ g, hud, mood, sounds, strand }: CardTable, { socket, lamp }: TakenLamp) {
  const picture = strand.pictureFor(lamp);
  const from = strand.at(socket);
  strand.take(socket);
  if (picture) {
    const { place, size } = whereItDangles(g, picture);
    await hud.floats.carry(lampUrl(lamp), from, place, size);
    mood.showOff(picture);
  }
  sounds.sheTakesLamps();
  await g.wait(400);
}

/** The middle of the lamp once it hangs from her fingers, and how much smaller than a flying one it is there. */
function whereItDangles(
  { gfx, world }: Game,
  picture: LampPicture,
): { place: [number, number]; size: number } {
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
