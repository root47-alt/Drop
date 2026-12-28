/** What the switch will really send. Some lamps wait for exactly that moment, so it can be far more than volts times amps. */
import type { Event, LampChange, Meter, Run } from '../rules/model.ts';
import { flipSwitch, wattsOf } from '../rules/round.ts';

export interface TrueSum {
  watts: number;
  /** So much would be in her head then. */
  head: number;
  /** These lamps make it more when the switch goes down, from left to right. */
  sockets: readonly number[];
  /** What they do together. Null: nothing, or a bit of everything that no short sign can say. */
  gain: Gain | null;
}

/** Said like on the papers of the lamps: "+4 A", "+6 V" or "x9". */
export type Gain = { more: 'volts' | 'amps'; by: number } | { more: 'times'; by: number };

type Charge = Extract<Event, { type: 'to her head' }>;
type Answer = Extract<Event, { type: 'lamp' }>;

/** Flips the switch on a sheet of paper, and nothing has happened. */
export function trueSum(run: Run): TrueSum {
  const events: Event[] = [];
  flipSwitch({ run: structuredClone(run), tell: (event) => void events.push(event) });
  const charge = events.find((event): event is Charge => event.type === 'to her head');
  if (!charge) return { watts: 0, head: run.head, sockets: [], gain: null }; // Nothing on the meter yet.
  const { watts, after: head } = charge;
  // What comes after the light is in her head belongs to the next round.
  const answers = events
    .slice(0, events.indexOf(charge))
    .filter((event): event is Answer => event.type === 'lamp' && makesMore(event.change));
  return {
    watts,
    head,
    sockets: [...new Set(answers.map(({ socket }) => socket))],
    gain: gainOf(run.table.meter, answers, watts),
  };
}

/** Lamps that only add say how much. If one of them multiplies, the whole is so many times more, as long as that is a whole number. */
function gainOf(meter: Meter, answers: readonly Answer[], watts: number): Gain | null {
  const together = (what: 'volts' | 'amps') => answers.reduce((sum, { change }) => sum + change[what], 0);
  const volts = together('volts');
  const amps = together('amps');
  if (amps && watts === meter.volts * (meter.amps + amps)) return { more: 'amps', by: amps };
  if (volts && watts === (meter.volts + volts) * meter.amps) return { more: 'volts', by: volts };
  const times = watts / wattsOf(meter);
  return times > 1 && Number.isInteger(times) ? { more: 'times', by: times } : null;
}

/** Some lamps only bring dust, or collect something for later. */
export const makesMore = ({ volts, amps, times }: LampChange): boolean => volts > 0 || amps > 0 || times > 1;
