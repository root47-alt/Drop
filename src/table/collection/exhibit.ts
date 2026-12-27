/** One thing of the collection: how it hangs in front of her, and what stands on its paper. */
import type { Pose } from '../../content/types.ts';
import type { Met } from '../../rules/profile.ts';

/** `seen`: Watt had it on his counter, but it was never yours. */
export type State = 'yours' | 'seen' | 'unknown';

export interface Exhibit {
  state: State;
  /** The thing itself, large. Several things hang next to each other. */
  things: HTMLElement[];
  /** What stands on the paper. Without it the paper stays as it is. */
  lines?: HTMLElement[];
  /** She has something to say about it, with her face or her hands. */
  look?: Pose;
}

/** One page of the collection. */
export interface Board {
  readonly el: HTMLElement;
  /** What is chosen when the page opens. */
  readonly first: HTMLElement;
}

export function stateOf<Id>({ owned, seen }: Met<Id>, id: Id): State {
  if (owned.includes(id)) return 'yours';
  return seen.includes(id) ? 'seen' : 'unknown';
}
