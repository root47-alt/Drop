/** You choose nothing: you think for a long time, or you play with her, with your lamps and with the switch. She notices. */
import type { CardTable } from '../cardtable.ts';

/** So long she can keep quiet while you think, and so often she tells you in one night. */
const PATIENCE = 14;
const NUDGES = 2;
/** Once is an accident. The third time she has something to say about it. */
const TEMPER = 3;

/** What you can play with. The switch only while it is locked. */
type Toy = 'poked' | 'flicked' | 'locked';
export type Idle = Toy | 'thinking';

export class Idling {
  private thinking = 0;
  private nudges = NUDGES;
  /** So often you have played with something since your last card, or since she said something about it. */
  private played = 0;

  constructor(
    private readonly table: CardTable,
    private readonly isSpeaking: () => boolean,
    private readonly say: (about: Idle) => void,
  ) {
    table.g.ticks.add((dt) => this.watchYouThink(dt));
  }

  startNight(): void {
    this.nudges = NUDGES;
  }

  /** You have chosen something after all. */
  end(): void {
    this.played = 0;
  }

  private watchYouThink(dt: number): void {
    const { g, lessons } = this.table;
    if (g.spot !== 'table' || lessons.isOpen) {
      this.thinking = 0;
      return;
    }
    this.thinking += dt;
    if (this.thinking < PATIENCE || !this.nudges || this.isSpeaking()) return;
    this.thinking = 0;
    this.nudges--;
    this.say('thinking');
  }

  notices(toy: Toy): void {
    const { lessons, run } = this.table;
    const isBusy = this.isSpeaking() || lessons.isOpen || run.phase !== 'card';
    if (isBusy || ++this.played < TEMPER) return;
    this.played = 0;
    this.thinking = 0;
    this.say(toy);
  }
}
