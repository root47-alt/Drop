/**
 * A press that was meant for the page before is no answer to this one.
 *
 * Whoever hammers on Enter hurries a show, and sooner or later the show is over: something new is on the screen, and the
 * next press would answer it unseen. So everything new (cards on offer, a question, a page) begins with a grace. Keys
 * count only after half a second, and a press that comes too early makes the wait longer: you have to stop hammering.
 * But nobody is locked out: some hands (and some pads) press the whole time, and after two seconds every press is meant
 * for what is on the screen. A mouse has to be aimed, so a click counts much sooner. Where it would cost something, a
 * mouse that has not moved is treated like a key, see `beginUntilAimed`.
 */
import type { Input } from '../engine/input.ts';
import type { Pt } from '../engine/stage.ts';

const KEYS_MS = 500;
/** Two presses that follow each other faster than this are not two decisions. */
const HAMMERING_MS = 350;
const AT_MOST_MS = 2000;
const CLICK_MS = 140;
/** A mouse that has gone so far (pixels of the stage) since then is aiming at something. */
const AIMED = 60;

export class Grace {
  private keysFrom = 0;
  private clicksFrom = 0;
  private atLatest = 0;
  /** Whoever presses again before this moment is still hammering. */
  private calmFrom = 0;
  /** Where the mouse was when it began. Null: it does not matter whether it has moved. */
  private rested: Pt | null = null;

  constructor(
    private readonly input: Pick<Input, 'mode' | 'p'>,
    private readonly clock = (): number => performance.now(),
  ) {
    this.begin();
  }

  /** Something new is on the screen. `atLeast`: it needs so many milliseconds to be seen, also with a mouse. */
  begin(atLeast = 0): void {
    const now = this.clock();
    this.rested = null;
    this.keysFrom = now + Math.max(KEYS_MS, atLeast);
    this.clicksFrom = now + Math.max(CLICK_MS, atLeast);
    this.atLatest = Math.max(this.keysFrom, now + AT_MOST_MS);
    this.calmFrom = now + HAMMERING_MS;
  }

  /** The same, for somebody who perhaps knows already what they want: as soon as the mouse goes there, its click counts. */
  beginUntilAimed(atLeast: number): void {
    this.begin(atLeast);
    if (this.input.mode === 'mouse') this.rested = { ...this.input.p };
  }

  /** Does the press of this moment count? */
  counts(): boolean {
    const now = this.clock();
    if (now >= (this.input.mode === 'keys' ? this.keysFrom : this.clicksFrom)) return true;
    if (this.hasAimed && now >= this.calmFrom) return true;
    this.calmFrom = now + HAMMERING_MS;
    this.keysFrom = this.notBeforeItIsCalm(this.keysFrom);
    if (this.rested) this.clicksFrom = this.notBeforeItIsCalm(this.clicksFrom);
    return false;
  }

  private notBeforeItIsCalm(from: number): number {
    return Math.min(this.atLatest, Math.max(from, this.calmFrom));
  }

  private get hasAimed(): boolean {
    const { rested, input } = this;
    return (
      !!rested && input.mode === 'mouse' && Math.hypot(input.p.x - rested.x, input.p.y - rested.y) > AIMED
    );
  }
}
