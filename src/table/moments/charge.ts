/** The switch goes down, or all six pairs are there. Then the charge goes to her head: into the tube, and further than she can take. */
import { TABLE } from '../../content/table.ts';
import type { Event } from '../../rules/model.ts';
import { SOCKETS } from '../../rules/night.ts';
import type { CardTable } from '../cardtable.ts';
import { UP_MS } from '../explosion.ts';
import { flash } from '../flash.ts';
import { fillingTime, MARKS } from '../hud/headgauge.ts';
import { inEveryWatt } from '../numbers.ts';
import { ON_THE_TABLE, type Place } from '../ways.ts';

type EventOf<Type extends Event['type']> = Extract<Event, { type: Type }>;

const WARM = [1, 0.86, 0.55] as const;
/** Twice along the whole string, as fast as the lights round the sign of a fair. */
const LAMPS_IN_A_CHASE = 16;
const NEXT_IN_THE_CHASE_MS = 38;
/** The word stands over her hair, where the lamps run round it, and stays there while the sum comes onto the table. */
const JACKPOT_AT: Place = [960, 222];
const JACKPOT_MS = 1900;
/** The finished pairs, between your pictures and the switch. */
const PAIRS: Place = [1466, 900];

/** The lever goes down, and she shows what you did not dare to take. */
export async function flipTheSwitch(table: CardTable, { claims }: EventOf<'switch'>): Promise<void> {
  const { fan, hud, pace, release, signs, sounds } = table;
  pace.start();
  hud.say(null);
  fan.tags.judge(claims);
  sounds.switchDown();
  signs.contact(true);
  signs.nerves(false);
  void fan.turnOver();
  hud.meter.clack();
  await release.begin();
}

/** All six pairs! The lamps chase each other, the pairs hop for joy, and the switch goes down by itself. */
export async function celebrateJackpot(table: CardTable): Promise<void> {
  const { g, hud, mood, partners, release, signs, sounds, strand } = table;
  const wasDark = strand.power < 1;
  signs.contact(true);
  signs.nerves(false);
  if (wasDark) floodOfLight(table);
  sounds.jackpot();
  mood.brace();
  partners.jump();
  hud.floats.banner(g.tr(TABLE.jackpot), JACKPOT_AT, 'gold.jackpot', JACKPOT_MS);
  g.world.shake(0.8);
  for (let i = 0; i < LAMPS_IN_A_CHASE; i++) {
    strand.flare(i % SOCKETS);
    await g.wait(NEXT_IN_THE_CHASE_MS);
  }
  strand.flareAll();
  sounds.switchDown();
  hud.meter.clack();
  await release.begin();
}

/** The last word of a jackpot, after all lamps: everything that lies on the table doubles. */
export async function doubleTheSum(
  { partners, release }: CardTable,
  { meter }: EventOf<'doubled'>,
): Promise<void> {
  partners.jump();
  await release.throw({ text: 'x2', look: 'times' }, PAIRS, meter);
}

/** The last pair was made in the dark, and now everything goes on at once. */
function floodOfLight({ g, hud, strand }: CardTable): void {
  strand.flareAll();
  hud.sum.shine();
  flash(g, [...WARM], 0.9, 900);
}

/** All that the switch sends, or what is left of a lost round. */
export async function sendToHerHead(table: CardTable, event: EventOf<'to her head'>): Promise<void> {
  const { g, strand, hud, mood, release, sounds, voice } = table;
  const { watts, before, after, limit } = event;
  await release.end();
  const inTheTube = fillingTime(before / limit, after / limit);
  mood.brace();
  void strand.send();
  sounds.intoHerHead(before / limit, after / limit, g.dir.hurried ? 0 : UP_MS + inTheTube);
  hud.meter.drain();
  hud.sum.clear();
  const look = after >= limit ? 'sum.enough' : 'sum';
  await hud.floats.fly(inEveryWatt(watts).join(' '), ON_THE_TABLE, hud.head.at, look, UP_MS);
  // Only now she puts her cards away: they lie open since the switch, and whoever counts her lies wants to look at them.
  voice.feels((after - before) / limit);
  if (after === before) hud.floats.verdict(g.tr(TABLE.notBetter));
  await hud.head.fill(before, after, limit, (times) => passed(table, times));
  release.over();
  mood.show(after, limit);
  sounds.play(mood.level);
  // Whoever has clicked the numbers away still wants to see her fall asleep.
  if (after >= limit) g.dir.hold();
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
  flash(g, [...WARM], strength * 0.3, 260);
  hud.floats.pop(`x${times}`, [1240, 150], 'big', 700);
}
