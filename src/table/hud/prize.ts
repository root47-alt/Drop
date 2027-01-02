/** Beside the switch: how many pairs are still missing, or what you get if you stop now, and what the next goal needs. */
import { TABLE } from '../../content/table.ts';
import { clear, h } from '../../engine/dom.ts';
import { plural } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import type { Prospect } from '../../rules/odds.ts';
import { amount, watts } from '../numbers.ts';
import { sleepBubble } from './sleepbubble.ts';

/** A step of the ladder that has no end: so many times what she can take, for so much dust. */
export interface Step {
  times: number;
  /** After the last night nobody sells anything any more, so there it is null. */
  dust: number | null;
  /** So many things she says in her sleep. 0: nobody listens to them in this run. */
  sentences: number;
}

/** So many watts more than now would reach the next goal. */
export const wattsForNext = ({ limit }: Run, { next, head }: Prospect): number =>
  next ? next.times * limit - head : 0;

export class Prize {
  readonly el = h('div.tb-prize');
  private readonly bubble = sleepBubble();

  constructor(private readonly g: Game) {}

  clear(): void {
    clear(this.el);
  }

  /** The switch cannot be used yet: so many pairs are missing. */
  missingPairs(count: number): void {
    const { one, many } = TABLE.missingPairs;
    this.write(h('p', null, plural(count, this.g.tr(one), this.g.tr(many))));
  }

  /** What stopping brings now, and the next goal: so many watts are missing for it. */
  steps(now: Step, next: Step | null, needs: number): void {
    this.write(
      this.step(now, 'now'),
      next && h('p.next.needs', null, this.g.tr(TABLE.moreWatts, { watts: watts(needs) })),
      next && this.step(next, 'next'),
    );
  }

  /** Dust, or so many times what she can take where dust is worth nothing any more. Then what she says in her sleep: one thing is nothing special. */
  private step({ times, dust, sentences }: Step, look: 'now' | 'next'): HTMLElement {
    const pays =
      dust === null
        ? [times > 1 && h('b', null, `x${amount(times)}`)]
        : [h('span', null, `+${dust}`), h('i.jar')];
    const says = sentences > 1 && [
      h('em', null, String(sentences)),
      h('i.says', { style: { backgroundImage: this.bubble } }),
    ];
    return h(`p.${look}`, null, ...pays, ...(says || []));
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
