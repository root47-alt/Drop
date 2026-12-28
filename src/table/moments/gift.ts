/** You give her the lamp that she has kissed. It leaves its socket for good, and she takes it under the table. */
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { lampUrl } from '../lampart.ts';
import type { Place } from '../ways.ts';

type Gift = Extract<Event, { type: 'gift' }>;

/** She takes it with the hand that is nearer to the lamp, below the table where nobody sees it. */
const SLEEVES: Record<'left' | 'right', Place> = { left: [640, 856], right: [1280, 856] };

export async function giveLight(table: CardTable, { socket, lamp }: Gift): Promise<void> {
  const { g, hud, mood, sounds, strand } = table;
  const from = strand.at(socket);
  strand.take(socket);
  sounds.gift();
  const sleeve = SLEEVES[from[0] < 960 ? 'left' : 'right'];
  await hud.floats.carry(lampUrl(lamp), from, sleeve, 0.6);
  g.world.lumi.flutter(1);
  mood.rest();
}
