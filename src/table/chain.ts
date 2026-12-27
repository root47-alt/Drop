/**
 * A card is drawn, it makes a pair, she is caught, eight lamps flare: a chain of things, one after the other.
 * Whoever clicks on hurries all of it into one moment. The eye does not mind, but the ear would only get a thud,
 * the same for three lamps as for twenty. So every sound keeps its distance from the one before it,
 * and a chain in a hurry becomes one quick run up the scale.
 */
export class Chain {
  /** From this moment on the next sound may be heard, in milliseconds. */
  private free = 0;

  constructor(private readonly clock: () => number = () => performance.now()) {}

  /** You have done something new: the answer comes at once, whatever is still ringing. */
  restart(): void {
    this.free = 0;
  }

  /** How long the next sound would have to wait. It is 0 as long as nobody hurries. */
  get backlog(): number {
    return Math.max(0, this.free - this.clock());
  }

  /** Takes the next place, and keeps the one after it `room` milliseconds away. Answers how long this one has to wait. */
  take(room: number): number {
    const wait = this.backlog;
    this.free = this.clock() + wait + room;
    return wait;
  }
}
