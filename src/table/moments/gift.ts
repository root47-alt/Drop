/** You give her the lamp that she has kissed. It leaves its socket for good. She looks at it, and then she takes it under the table. */
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { lampUrl } from '../lampart.ts';
import type { Place } from '../ways.ts';

type Gift = Extract<Event, { type: 'gift' }>;

/** Beside her face, on the side from which it comes. */
const BEFORE_HER: Record<'left' | 'right', Place> = { left: [668, 520], right: [1252, 520] };
/** She takes it with the hand that is nearer to the lamp, below the table where nobody sees it. */
const SLEEVES: Record<'left' | 'right', Place> = { left: [640, 856], right: [1280, 856] };
/** From the socket into her sleeve. A present is not in a hurry. */
const GIFT_MS = 1250;

export async function giveLight(table: CardTable, { socket, lamp }: Gift): Promise<void> {
  const { g, hud, mood, sounds, strand } = table;
  const from = strand.at(socket);
  const side = from[0] < 960 ? 'left' : 'right';
  strand.take(socket);
  sounds.gift();
  mood.marvel(BEFORE_HER[side]);
  await hud.floats.present(lampUrl(lamp), from, BEFORE_HER[side], SLEEVES[side], GIFT_MS);
  g.world.lumi.flutter(1);
  mood.watch(null);
  mood.rest();
}
