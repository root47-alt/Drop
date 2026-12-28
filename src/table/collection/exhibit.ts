/** One thing of the collection: how it hangs in front of her, and what stands on its paper. */
import type { Pose } from '../../content/types.ts';

/** `seen`: you know what it is, but it was never yours. */
export type State = 'yours' | 'seen' | 'unknown';

export interface Exhibit {
  state: State;
  /** The thing itself, large. Several things hang next to each other. */
  things: HTMLElement[];
  /** What stands on the paper. Without it the paper stays as it is. */
  lines?: HTMLElement[];
  /** She has something to say about it, with her face or her hands. */
  look?: Pose;
  /** What a click on the large one does: the same as a click on the small one on the wall. */
  open?: () => void;
}

/** One page of the collection. */
export interface Board {
  readonly el: HTMLElement;
  /** What is chosen when the page opens. */
  readonly first: HTMLElement;
}
