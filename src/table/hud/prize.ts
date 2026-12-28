/** Beside the switch: how many pairs are still missing, or what you get if you stop now, and what the next goal needs. */
import { TABLE } from '../../content/table.ts';
import { clear, h } from '../../engine/dom.ts';
import { plural } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { watts } from '../numbers.ts';

/** A step of the ladder that has no end: so many times what she can take, for so much dust. */
export interface Step {
  times: number;
  /** After the last night nobody sells anything any more, so there it is null. */
  dust: number | null;
}

export class Prize {
  readonly el = h('div.tb-prize');

  constructor(private readonly g: Game) {}

  clear(): void {
    clear(this.el);
  }

  /** The switch cannot be used yet: so many pairs are missing. */
  missingPairs(count: number): void {
    const { one, many } = TABLE.missingPairs;
    this.write(h('p', null, plural(count, this.g.tr(one), this.g.tr(many))));
  }

  /** What stopping brings now, and the next goal: so many watts at the switch would reach it. */
  steps(now: Step, next: Step | null, needs: number): void {
    this.write(
      this.step(now, 'now'),
      next && this.step(next, 'next'),
      next && h('p.next.needs', null, this.g.tr(TABLE.atWatts, { watts: watts(needs) })),
    );
  }

  private step({ times, dust }: Step, look: 'now' | 'next'): HTMLElement {
    return h(
      `p.${look}`,
      null,
      times > 1 && h('b', null, `x${times}`),
      dust !== null && h('span', null, `+${dust}`),
      dust !== null && h('i.jar'),
    );
  }

  private write(...lines: (HTMLElement | null)[]): void {
    this.clear();
    this.el.append(...lines.filter((line) => !!line));
  }

  /** Somebody pulls at the locked switch: this is why. */
  jump(): void {
    this.el.animate([{ scale: 1.3 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
  }
}
