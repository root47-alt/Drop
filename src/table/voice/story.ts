/** Everything that one choice has set off, told once from the beginning to the end. */
import type { Event, Run } from '../../rules/model.ts';
import type { Step } from '../steps.ts';

export type EventOf<Type extends Event['type']> = Extract<Event, { type: Type }>;

/** All lamps have answered when one of these begins. */
const AFTER_THE_LAMPS = ['points', 'words', 'deal', 'she flops', 'still sober', 'lights out'] as const;

/** The steps of one choice, and short questions about them. */
export class Story {
  constructor(readonly steps: readonly Step[]) {}

  /** The run as it was right after the first event. */
  get beginning(): Run {
    return this.steps[0].run;
  }

  all<Type extends Event['type']>(type: Type): EventOf<Type>[] {
    return this.steps.flatMap(({ event }) => (event.type === type ? [event as EventOf<Type>] : []));
  }

  event<Type extends Event['type']>(type: Type): EventOf<Type> | undefined {
    return this.all(type).at(-1);
  }

  has(type: Event['type']): boolean {
    return this.steps.some(({ event }) => event.type === type);
  }

  before(type: Event['type']): number {
    return this.steps.findLastIndex(({ event }) => event.type === type);
  }

  after(type: Event['type']): number {
    return this.before(type) + 1;
  }

  /** From this step on, but not before the last lamp has answered. */
  quietFrom(index: number): number {
    return Math.max(index, this.after('lamp'));
  }

  /** She does not talk while numbers are counting up. */
  get whenAllIsCounted(): number {
    return Math.max(...AFTER_THE_LAMPS.map((type) => this.before(type)));
  }
}
