/** She has had enough light. She sways, she says she is not dizzy, and down she goes. */
import { TABLE } from '../../content/table.ts';
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { amount } from '../numbers.ts';
import type { Place } from '../ways.ts';

type Flops = Extract<Event, { type: 'she flops' }>;

/** Two lines of large letters over her sleeping head. */
const ASLEEP_AT: [number, number] = [960, 206];
const OVERLOAD_AT: [number, number] = [960, 380];
const SWAY_MS = 300;
/** From the first moment of her fall until her forehead meets the table. The recording `face_down` was made for it (tools/audio/sfx_lamps.py). */
export const FALL_MS = 170;
/** So long one sees her nod. Then her head tips over the edge of the table. Any later, and it would sink behind it. */
const NOD_MS = 80;
/** Nobody says anything. Then the crickets have a moment for themselves, before her dust is counted. */
const CRICKETS_MS = 1400;
const MOST_FLAKES = 12;
const NEXT_FLAKE_MS = 60;
/** The wing that is nearer to your jar. From there nothing has to pass her face. */
const HER_WING = { x: 1230, y: 330, w: 220, h: 190 };
/** The fall shakes dust off the tips of both wings: far away from her face, and none of it settles on her arms. */
const WING_TIPS: readonly Place[] = [
  [420, 330],
  [1500, 330],
];
const CLOUD = { grains: 26, colour: [0.86, 1, 0.72], pace: { v: 150, g: 150, s: 0.16, life: 1.1 } } as const;

export async function flopDown(table: CardTable, { overload, dust }: Flops): Promise<void> {
  const { g, fan, partners, hud, mood, sounds, strand } = table;
  hud.meter.count({ volts: 0, amps: 1 });
  strand.stopCounting();
  table.circling.amount = 1;
  for (const side of [1, -1, 0.6]) {
    mood.sway(side);
    sounds.sway(side);
    await g.wait(SWAY_MS);
  }
  fan.scatter();
  partners.scatter();
  sounds.flop(FALL_MS);
  await sheFalls(table);
  hud.sweepAway();
  g.world.shake(1.2);
  for (const tip of WING_TIPS) g.world.burst('dot', ...tip, CLOUD.grains, [...CLOUD.colour], CLOUD.pace);
  hud.floats.banner(g.tr(TABLE.asleep), ASLEEP_AT, 'gold', 1900);
  if (overload >= 2) {
    const text = g.tr(TABLE.overload, { n: amount(Math.floor(overload)) });
    hud.floats.banner(text, OVERLOAD_AT, 'pink', 1700);
  }
  await g.wait(CRICKETS_MS);
  await payDust(table, dust);
  fan.clear();
  partners.clear();
  await g.wait(700);
  table.circling.amount = 0;
}

/** Her head nods, tips over the edge of the table and lands on her arms. */
export async function sheFalls({ g, mood, sleeper }: CardTable): Promise<void> {
  mood.flop();
  await g.wait(NOD_MS);
  sleeper.tipOver((FALL_MS - NOD_MS) / 1000);
  await g.wait(FALL_MS - NOD_MS);
  sleeper.fallAsleep();
}

/** Dust falls off her wings, and you sweep it up. */
export async function payDust({ g, hud, sounds }: CardTable, dust: number): Promise<void> {
  const purse = hud.pockets.dustAt;
  const count = Math.min(dust, MOST_FLAKES);
  if (count) sounds.dustFalls();
  const flights = Array.from({ length: count }, async (_, nth) => {
    await g.wait(nth * NEXT_FLAKE_MS);
    await hud.floats.fly('✦', flakeOnHerWing(nth), purse, 'dust', 460);
    hud.pockets.addDust(Math.floor(((nth + 1) * dust) / count) - Math.floor((nth * dust) / count));
    sounds.flakeLands(nth);
  });
  await Promise.all(flights);
}

/** They lie all over the wing, and no two of them on the same spot. */
const flakeOnHerWing = (nth: number): Place => {
  const { x, y, w, h } = HER_WING;
  return [x + ((nth * 137) % w), y + ((nth * 83) % h)];
};
