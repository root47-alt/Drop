/** Between the rules and the screen: everything that happened, one step after the other. */
import type { Choice, Event, Run } from '../rules/model.ts';
import { newRun, play, type RunOptions } from '../rules/run.ts';

/** One thing that happened, and the run as it was right after it. */
export interface Step {
  event: Event;
  run: Run;
}

/** The rules finish a whole choice at once. The recorder keeps a picture of every step for the screen. */
function recorder(): { steps: Step[]; tell: (event: Event, run: Run) => void } {
  const steps: Step[] = [];
  return { steps, tell: (event, run) => steps.push(structuredClone({ event, run })) };
}

export function playInSteps(run: Run, choice: Choice): Step[] {
  const { steps, tell } = recorder();
  play(run, choice, (event) => tell(event, run));
  return steps;
}

/** A new run, and the steps of its first deal. */
export function startInSteps(seed: number, options: RunOptions = {}): { run: Run; steps: Step[] } {
  const events: Event[] = [];
  const run = newRun(seed, options, (event) => events.push(structuredClone(event)));
  return { run, steps: events.map((event) => ({ event, run: structuredClone(run) })) };
}
