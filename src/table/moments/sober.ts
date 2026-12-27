/** After her last round she is still awake. The spare fuse holds, but she takes a light home. */
import { TABLE } from '../../content/table.ts';
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { lampUrl } from '../lampart.ts';
import { payDust } from './flop.ts';

type StillSober = Extract<Event, { type: 'still sober' }>;
type TakenLamp = StillSober['takes'][number];

/** Below her raised hand: there the lamp dangles by its cord. */
const HER_HAND = [562, 610] as const;

export async function stillSober(table: CardTable, { takes, dust }: StillSober, run: Run): Promise<void> {
  const { g, fan, partners, hud, mood, sounds, voice } = table;
  fan.clear();
  partners.clear();
  hud.say(null);
  mood.sober();
  sounds.stillSober();
  hud.floats.banner(g.tr(TABLE.stillSober), [960, 264], 'pink', 1500);
  await hud.head.empty();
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
  await hud.floats.carry(lampUrl(lamp), from, HER_HAND, 0.8);
  if (picture) mood.showOff(picture);
  sounds.sheTakesLamps();
  await g.wait(400);
}
