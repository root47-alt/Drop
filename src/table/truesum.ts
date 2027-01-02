/** What the switch will really send. Some lamps wait for exactly that moment, so it can be far more than volts times amps. */
import type { Event, LampChange, Meter, Run } from '../rules/model.ts';
import { flipSwitch } from '../rules/round.ts';

export interface TrueSum {
  watts: number;
  /** So much would be in her head then. */
  head: number;
  /** These lamps make it more when the switch goes down, from left to right. */
  sockets: readonly number[];
  /** Volts and amps after all of them. */
  meter: Meter;
}

type Charge = Extract<Event, { type: 'to her head' }>;
type Answer = Extract<Event, { type: 'lamp' }>;

/** Flips the switch on a sheet of paper, and nothing has happened. */
export function trueSum(run: Run): TrueSum {
  const events: Event[] = [];
  flipSwitch({ run: structuredClone(run), tell: (event) => void events.push(event) });
  const charge = events.find((event): event is Charge => event.type === 'to her head');
  const { meter } = run.table;
  if (!charge) return { watts: 0, head: run.head, sockets: [], meter }; // Nothing on the meter yet.
  const { watts, after: head } = charge;
  // What comes after the light is in her head belongs to the next round.
  const answers = events
    .slice(0, events.indexOf(charge))
    .filter((event): event is Answer => event.type === 'lamp' && makesMore(event.change));
  return {
    watts,
    head,
    sockets: [...new Set(answers.map(({ socket }) => socket))],
    meter: answers.at(-1)?.meter ?? meter,
  };
}

/** Some lamps only bring dust, or collect something for later. */
export const makesMore = ({ volts, amps, times }: LampChange): boolean => volts > 0 || amps > 0 || times > 1;
