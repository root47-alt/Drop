/** She has had enough light. She sways, she says she is not dizzy, down she goes, and she talks in her sleep. */
import { TABLE } from '../../content/table.ts';
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { talkInHerSleep } from './sleeptalk.ts';

type Flops = Extract<Event, { type: 'she flops' }>;

/** Two lines of large letters over her sleeping head. */
const ASLEEP_AT: [number, number] = [960, 206];
const OVERLOAD_AT: [number, number] = [960, 380];
const SWAY_MS = 300;
const FALL_MS = 170;
const MOST_FLAKES = 12;

export async function flopDown(table: CardTable, { overload, dust }: Flops): Promise<void> {
  const { g, fan, partners, hud, mood, sounds, sleeper } = table;
  hud.meter.show({ volts: 0, amps: 1 });
  table.circling.amount = 1;
  for (const side of [1, -1, 0.6]) {
    mood.sway(side);
    await g.wait(SWAY_MS);
  }
  fan.scatter();
  partners.scatter();
  mood.flop();
  sounds.flop();
  await g.wait(FALL_MS);
  sleeper.fallAsleep();
  g.world.shake(1.2);
  g.world.dust(70);
  hud.floats.banner(g.tr(TABLE.asleep), ASLEEP_AT, 'gold', 1900);
  if (overload >= 2) {
    const text = g.tr(TABLE.overload, { n: Math.floor(overload) });
    hud.floats.banner(text, OVERLOAD_AT, 'pink', 1700);
  }
  await g.wait(420);
  await payDust(table, dust);
  fan.clear();
  partners.clear();
  table.circling.amount = 0;
  if (table.run.stats.won)
    await g.wait(700); // The page of the result has a sentence of its own.
  else await talkInHerSleep(table);
}

/** Dust falls off her wings, and you sweep it up. */
export async function payDust({ g, hud, sounds }: CardTable, dust: number): Promise<void> {
  const purse = hud.pockets.dustAt;
  const count = Math.min(dust, MOST_FLAKES);
  const flights = Array.from({ length: count }, async (_, i) => {
    await g.wait(i * 60);
    await hud.floats.fly('✦', [760 + ((i * 137) % 400), 700], purse, 'dust', 460);
    hud.pockets.addDust(Math.floor(((i + 1) * dust) / count) - Math.floor((i * dust) / count));
    sounds.dust();
  });
  await Promise.all(flights);
}
