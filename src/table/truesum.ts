/** What the switch will really send. Some lamps wait for exactly that moment, so it can be far more than volts times amps. */
import type { Event, LampChange, Run } from '../rules/model.ts';
import { flipSwitch, wattsOf } from '../rules/round.ts';

export interface TrueSum {
  watts: number;
  /** So much would be in her head then. */
  head: number;
  /** These lamps make it more when the switch goes down, from left to right. */
  sockets: readonly number[];
  /** So many times more than volts times amps, as long as that is a whole number. */
  times: number | null;
}

type Charge = Extract<Event, { type: 'to her head' }>;

/** Flips the switch on a sheet of paper, and nothing has happened. */
export function trueSum(run: Run): TrueSum {
  const events: Event[] = [];
  flipSwitch({ run: structuredClone(run), tell: (event) => void events.push(event) });
  const charge = events.find((event): event is Charge => event.type === 'to her head');
  if (!charge) return { watts: 0, head: run.head, sockets: [], times: 1 }; // Nothing on the meter yet.
  const { watts, after: head } = charge;
  const times = watts / (wattsOf(run.table.meter) || watts);
  return {
    watts,
    head,
    sockets: lampsAtWork(events.slice(0, events.indexOf(charge))),
    times: Number.isInteger(times) ? times : null,
  };
}

/** What comes after the light is in her head belongs to the next round. */
function lampsAtWork(events: readonly Event[]): number[] {
  const sockets = events.flatMap((event) =>
    event.type === 'lamp' && makesMore(event.change) ? [event.socket] : [],
  );
  return [...new Set(sockets)];
}

/** Some lamps only bring dust, or collect something for later. */
export const makesMore = ({ volts, amps, times }: LampChange): boolean => volts > 0 || amps > 0 || times > 1;
