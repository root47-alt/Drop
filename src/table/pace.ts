/** What one card sets off comes ever faster: the more there is of it, the less one waits for the next thing. */

interface Tempo {
  /** Milliseconds. */
  first: number;
  shortest: number;
  /** Every next one takes this part of the time before. */
  faster: number;
}

/** How long one can look at what a lamp answers. */
const ANSWER: Tempo = { first: 190, shortest: 46, faster: 0.87 };
/** How long a number flies from the pair to the meter: at first slowly enough to read "+3 V" on the way. */
const FLIGHT: Tempo = { first: 370, shortest: 190, faster: 0.85 };

export class Pace {
  private answers = 0;
  private flights = 0;

  /** A new moment: slow again. */
  start(): void {
    this.answers = this.flights = 0;
  }

  nextAnswer(): number {
    return msOf(ANSWER, this.answers++);
  }

  nextFlight(): number {
    return msOf(FLIGHT, this.flights++);
  }
}

const msOf = ({ first, shortest, faster }: Tempo, nth: number): number =>
  Math.max(shortest, first * faster ** nth);
