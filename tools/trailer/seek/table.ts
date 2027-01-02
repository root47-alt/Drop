/** Lays the table for the robots that look for a night: the same night as with `?table=<seed>&night=<n>&lamps=<…>` in the address. */
import type { LampId } from '../../../src/rules/lamps.ts';
import type { Choice, Event, Run } from '../../../src/rules/model.ts';
import { limitWith } from '../../../src/rules/night.ts';
import { newRun, play } from '../../../src/rules/run.ts';
import { newLamp } from '../../../src/rules/shop.ts';

export function layTable(seed: number, night: number, lamps: string): Run {
  const run = newRun(seed, { start: 'leftovers', tariff: 1 });
  const names = lamps.split(',') as LampId[];
  run.sockets = run.sockets.map((_, nth) => (names[nth] ? newLamp(names[nth]) : null));
  run.night = night - 1;
  run.limit = limitWith({ ...run, again: true }, run.tonight);
  run.head = 0;
  return run;
}

/** What follows from a choice. */
export function act(run: Run, choice: Choice): Event[] {
  const events: Event[] = [];
  play(run, choice, (event) => events.push(structuredClone(event)));
  return events;
}
