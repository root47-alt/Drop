/** You give her the lamp that she has kissed. It leaves its socket for good, and she hugs it behind her cards. */
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { lampUrl } from '../lampart.ts';

type Gift = Extract<Event, { type: 'gift' }>;

/** At her bow, just above the cards. */
const HER_ARMS = [960, 586] as const;

export async function giveLight(table: CardTable, { socket, lamp }: Gift): Promise<void> {
  const { g, hud, mood, sounds, strand } = table;
  const from = strand.at(socket);
  strand.take(socket);
  sounds.gift();
  await hud.floats.carry(lampUrl(lamp), from, HER_ARMS, 0.6);
  g.world.lumi.flutter(1);
  mood.rest();
}
