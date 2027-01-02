/** A lamp has done something: it flares, it can be heard, and what it gives jumps out of it. */
import { lampKind } from '../../rules/lamps.ts';
import type { Event, LampChange, Run } from '../../rules/model.ts';
import { actingLamp } from '../../rules/sockets.ts';
import type { CardTable } from '../cardtable.ts';
import type { Place } from '../ways.ts';

export type LampAnswer = Extract<Event, { type: 'lamp' }>;

/** What jumps out of a lamp, and how it looks. */
export interface Label {
  text: string;
  look: string;
}

/** A lamp answers in the middle of a round. The next one waits for a moment, shorter every time. */
export async function answerOfALamp(table: CardTable, event: LampAnswer, run: Run): Promise<void> {
  const { g, hud, pace } = table;
  const ms = pace.nextAnswer();
  const label = flareUp(table, event, run);
  if (label) hud.floats.pop(label.text, below(table, event.socket), label.look);
  if (!hud.meter.isEmpty) hud.meter.show(run); // Some of them still have something to say about a lost round.
  await g.wait(ms);
}

/** The light, the note and the dust of a lamp. Answers what else it has to say. */
export function flareUp(
  { strand, sounds, hud }: CardTable,
  { socket, change }: LampAnswer,
  run: Run,
): Label | null {
  const id = actingLamp(run, socket)?.id ?? 'warm';
  strand.flare(socket);
  strand.hangings[socket].turn();
  sounds.lamp(socket, change, id);
  if (change.dust) hud.pockets.addDust(change.dust);
  return labelOf(change, !!lampKind(id).label);
}

/** Where its words come from. */
export function below({ strand }: CardTable, socket: number): Place {
  const [x, y] = strand.at(socket);
  return [x, y + 96];
}

/** `collects`: this lamp wears a label with what it has collected. */
function labelOf({ times, volts, amps, dust, grown, shows }: LampChange, collects: boolean): Label | null {
  if (shows) return { text: String(shows), look: 'grown' };
  if (times > 1) return { text: `x${times}`, look: 'times' };
  if (volts > 0) return { text: `+${volts} V`, look: 'volts' };
  if (amps > 0) return { text: `+${amps} A`, look: 'amps' };
  if (dust > 0) return { text: `+${dust}`, look: 'dust' };
  if (grown > 0 && collects) return { text: `+${grown}`, look: 'grown' };
  return null;
}
