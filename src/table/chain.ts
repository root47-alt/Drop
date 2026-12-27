/** Lamps answer one after the other, and the longer the chain, the faster it runs. */
const FIRST_MS = 190;
const SHORTEST_MS = 46;
const FASTER = 0.87;

export class Chain {
  private length = 0;

  /** A new moment: the chain starts from the beginning. */
  start(): void {
    this.length = 0;
  }

  /** The next answer: which one it is, and how long one can look at it. */
  next(): { nth: number; ms: number } {
    const nth = this.length++;
    return { nth, ms: Math.max(SHORTEST_MS, FIRST_MS * FASTER ** nth) };
  }
}
