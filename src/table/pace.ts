/** Lamps answer one after the other, and the more of them answer in one go, the faster they follow each other. */
const FIRST_MS = 190;
const SHORTEST_MS = 46;
const FASTER = 0.87;

export class Pace {
  private answers = 0;

  /** A new moment: slow again. */
  start(): void {
    this.answers = 0;
  }

  /** How many milliseconds one can look at the next answer. */
  next(): number {
    return Math.max(SHORTEST_MS, FIRST_MS * FASTER ** this.answers++);
  }
}
