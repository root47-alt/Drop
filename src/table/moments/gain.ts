/** What a card brings flies from the pair to the meter, and counts as soon as it lands there. */
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { THE_PAIR } from '../ways.ts';

/** When a number has covered this part of its way, the next one may follow it. */
const NEXT_MAY_FOLLOW = 0.6;
/** These may begin while a number is still in the air. */
const DO_NOT_WAIT: readonly Event['type'][] = [
  'pair',
  'caught',
  'bow',
  'in the dark',
  'got away',
  'fresh slips',
  'points',
];

/** `run`: with everything that has been counted up to this number. */
export async function flyToTheMeter(
  { g, hud, pace }: CardTable,
  text: string,
  look: 'volts' | 'amps' | 'times',
  run: Run,
): Promise<void> {
  const { floats, meter } = hud;
  const ms = pace.nextFlight();
  const goal = look === 'volts' ? meter.voltsAt : meter.ampsAt;
  meter.expect(floats.fly(text, THE_PAIR, goal, look, ms), run);
  await g.wait(ms * NEXT_MAY_FOLLOW);
}

/** A lamp, for example, answers only when everything has been counted that it answers to. */
export async function untilNumbersLand({ hud }: CardTable, coming: Event): Promise<void> {
  if (!DO_NOT_WAIT.includes(coming.type)) await hud.meter.untilCounted();
}
