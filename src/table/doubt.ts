/**
 * Between a press and the deed: a paper asks whether you mean it, or a trick is in your hand and has to be pointed at
 * something. Esc, a right click or a press beside it ends that, and does nothing else.
 */
import type { Aiming } from './aiming.ts';
import type { Spots } from './spots.ts';

export class Doubt {
  /** The trick in your hand. */
  aiming: Aiming | null = null;
  /** The button that says yes, on the paper that asks. */
  private yes: HTMLElement | null = null;
  /** What you were looking at when it began. */
  private about: HTMLElement | null = null;

  get isOpen(): boolean {
    return !!this.aiming || this.isQuestion;
  }

  /** A paper waits for your answer, and nothing else on the table has a say. */
  get isQuestion(): boolean {
    return !!this.yes;
  }

  ask(yes: HTMLElement, about: HTMLElement | null): void {
    this.yes = yes;
    this.about = about;
  }

  aim(aiming: Aiming, about: HTMLElement | null): void {
    this.aiming = aiming;
    this.about = about;
  }

  /** What keys and pads can reach meanwhile. */
  rows(spots: Spots): HTMLElement[][] {
    return this.yes ? [[this.yes]] : (this.aiming?.rows(spots) ?? []);
  }

  /** Answers with what you were looking at before. */
  end(): HTMLElement | null {
    const { about } = this;
    this.aiming?.end();
    this.aiming = this.yes = this.about = null;
    return about;
  }
}
