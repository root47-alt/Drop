/** What she says while you play: short lines that never stop the game. */
import type { Game } from '../game.ts';
import type { Step } from './steps.ts';

export class Voice {
  constructor(private readonly g: Game) {}

  /** Something has happened. Perhaps she has something to say about it. */
  react(_step: Step): void {
    // Her lines are written in src/content/barks.ts (being built).
  }

  hush(): void {
    this.g.ui.hush();
  }
}
