/**
 * A press belongs to what lay under it when the hand moved. In the first moment after something new has come up, nothing is bought.
 * Whoever still hammers on a key only makes this moment longer.
 */
import type { Game } from '../../game.ts';

/** Nobody can see something new and want it in less time. */
export const A_LOOK_MS = 450;
/** A pause between two presses that is long enough for a thought. */
const STILL_HAMMERING_MS = 300;

export class Patience {
  /** On the clock of the scene, which counts seconds. */
  private until = 0;

  constructor(private readonly g: { readonly dir: Pick<Game['dir'], 'now'> }) {}

  /** Something else has just come under the hand. */
  begin(): void {
    this.wait(A_LOOK_MS);
  }

  /** Was this press meant for what was here before? */
  isTooSoon(): boolean {
    if (this.g.dir.now >= this.until) return false;
    this.wait(STILL_HAMMERING_MS);
    return true;
  }

  private wait(ms: number): void {
    this.until = this.g.dir.now + ms / 1000;
  }
}
