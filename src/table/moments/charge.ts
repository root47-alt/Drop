/** The charge goes to her head: along the cable, into the tube, and further than she can take. */
import { TABLE } from '../../content/table.ts';
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { flash } from '../flash.ts';
import { fillingTime, MARKS } from '../hud/headgauge.ts';

type ToHerHead = Extract<Event, { type: 'to her head' }>;
type Jackpot = Extract<Event, { type: 'jackpot' }>;

const WARM = [1, 0.86, 0.55] as const;
const LAMPS_IN_A_CHASE = 8;

/** All six pairs. The lamps chase each other, and the amps double. */
export async function celebrateJackpot(table: CardTable, { meter }: Jackpot): Promise<void> {
  const { g, hud, mood, partners, sounds } = table;
  table.isReleased = true;
  sounds.jackpot();
  mood.brace();
  partners.jump();
  hud.floats.banner(g.tr(TABLE.jackpot), [960, 610], 'gold', 1200);
  for (let i = 0; i < LAMPS_IN_A_CHASE; i++) {
    table.strand.flare(i);
    await g.wait(45);
  }
  await hud.floats.fly('x2', [960, 700], hud.meter.ampsAt, 'times');
  hud.meter.count(meter);
  await g.wait(260);
}

export async function sendToHerHead(table: CardTable, event: ToHerHead): Promise<void> {
  const { g, strand, hud, mood, sounds } = table;
  const { before, after, limit } = event;
  table.isReleased = false;
  const onTheCable = strand.send() * 0.6;
  const inTheTube = fillingTime(before / limit, after / limit);
  mood.brace();
  sounds.intoHerHead(before / limit, after / limit, g.dir.hurried ? 0 : onTheCable + inTheTube);
  await g.wait(onTheCable);
  hud.meter.drain();
  if (after === before) hud.floats.pop(g.tr(TABLE.notBetter), [960, 200], 'small', 1300);
  await hud.head.fill(before, after, limit, (times) => passed(table, times));
  mood.show(after, limit);
  sounds.play(mood.level);
  await g.wait(after >= limit ? 200 : 420);
}

/** The light in her head has just passed the limit (1), or many times the limit. */
function passed(table: CardTable, times: number): void {
  const { g, strand, hud, sounds } = table;
  const nth = MARKS.indexOf(times);
  const strength = Math.min(1.2, 0.4 + 0.2 * nth);
  strand.flareAll();
  g.world.shake(strength);
  sounds.passMark(times);
  if (times === 1) return;
  flash(g, [...WARM], strength * 0.5, 260);
  hud.floats.pop(`x${times}`, [1240, 150], 'big', 700);
}
