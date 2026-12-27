/**
 * A press that was meant for the page before is no answer to this one.
 *
 * Whoever hammers on Enter hurries a show, and sooner or later the show is over: something new is on the screen, and the
 * next press would answer it unseen. So everything new (cards on offer, a question, a page) begins with a grace. Keys
 * count only after half a second, and a press that comes too early makes the wait longer: you have to stop hammering.
 * A mouse has to be aimed, so a click counts much sooner.
 */
import type { Input } from '../engine/input.ts';

const KEYS_MS = 500;
/** Two presses that follow each other faster than this are not two decisions. */
const HAMMERING_MS = 350;
const CLICK_MS = 140;

export class Grace {
  private keysFrom = 0;
  private clicksFrom = 0;

  constructor(
    private readonly input: Pick<Input, 'mode'>,
    private readonly clock = (): number => performance.now(),
  ) {
    this.begin();
  }

  /** Something new is on the screen. `atLeast`: it needs so many milliseconds to be seen, also with a mouse. */
  begin(atLeast = 0): void {
    const now = this.clock();
    this.keysFrom = now + Math.max(KEYS_MS, atLeast);
    this.clicksFrom = now + Math.max(CLICK_MS, atLeast);
  }

  /** Does the press of this moment count? */
  counts(): boolean {
    const now = this.clock();
    if (this.input.mode !== 'keys') return now >= this.clicksFrom;
    if (now >= this.keysFrom) return true;
    this.keysFrom = Math.max(this.keysFrom, now + HAMMERING_MS);
    return false;
  }
}
