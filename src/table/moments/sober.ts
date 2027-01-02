/** After her last round she is still awake. Your spare fuse burns out instead of all your lamps, but she takes one of them home. */
import { TABLE } from '../../content/table.ts';
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { FUSE_IS_BLACK_MS } from '../hud/pockets.ts';
import { payDust } from './flop.ts';
import { flyToHerHand } from './inherhand.ts';

type StillSober = Extract<Event, { type: 'still sober' }>;
type TakenLamp = StillSober['takes'][number];

/** So long the words about her dust stay when the last flake lies in your jar. */
const SHE_LEAVES_MS = 900;

export async function stillSober(table: CardTable, { takes, dust }: StillSober, run: Run): Promise<void> {
  const { g, fan, partners, hud, mood, signs, sounds, strand, voice } = table;
  strand.stopCounting();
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
  hud.say(g.tr(TABLE.sheLeavesDust, { n: dust }), 'low');
  await payDust(table, dust);
  await g.wait(SHE_LEAVES_MS);
  hud.say(null);
  mood.letGo();
}

async function takeHome(table: CardTable, { socket, lamp }: TakenLamp): Promise<void> {
  await flyToHerHand(table, socket, lamp, 'taken');
  table.sounds.sheTakesLamps();
  await table.g.wait(400);
}
