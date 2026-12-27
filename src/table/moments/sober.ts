/** After her last round she is still sober. The spare fuse holds, but she takes a light home. */
import { TABLE } from '../../content/table.ts';
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { lampUrl } from '../lampart.ts';
import { payDust } from './flop.ts';

type StillSober = Extract<Event, { type: 'still sober' }>;

export async function stillSober(table: CardTable, { takes, dust }: StillSober, run: Run): Promise<void> {
  const { g, fan, partners, strand, hud, mood, sounds } = table;
  fan.clear();
  partners.clear();
  mood.sober();
  sounds.stillSober();
  hud.floats.banner(g.tr(TABLE.stillSober), [960, 264], 'pink', 1500);
  await hud.head.empty();
  await g.wait(500);
  for (const { socket, lamp } of takes) {
    const picture = strand.pictureFor(lamp);
    const from = strand.at(socket);
    strand.take(socket);
    await hud.floats.carry(lampUrl(lamp), from, [1130, 470], 1);
    if (picture) mood.showOff(picture);
    sounds.sheTakesLamps();
    hud.say(g.tr(TABLE.sheTakes[takes.length]), 'lowest');
    await g.wait(1300);
  }
  hud.pockets.show({ ...run, dust: run.dust - dust });
  await payDust(table, dust);
  await g.wait(300);
  hud.say(null);
  mood.letGo();
}
