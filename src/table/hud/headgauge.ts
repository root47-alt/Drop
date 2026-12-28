/** The numbers over her head: how much light is in there, and how much she can take tonight. The tube shows the same. */
import { h } from '../../engine/dom.ts';
import { clamp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { TABLE } from '../../content/table.ts';
import { OVERLOAD_STEPS } from '../../rules/night.ts';
import { amount } from '../numbers.ts';
import type { HeadTube } from '../tube.ts';
import { middleOf } from './middleof.ts';

/** Enough (1), and then so many times over. */
export const MARKS: readonly number[] = [1, ...OVERLOAD_STEPS];
/** However many marks the light passes, it does not take longer than this. */
const LONGEST_MS = 2300;

/** So many milliseconds the light needs. Both numbers are parts of what she can take. */
export function fillingTime(before: number, after: number): number {
  return Math.min(LONGEST_MS, 620 + 420 * clamp(after - before) + 260 * marksBetween(before, after).length);
}

const marksBetween = (before: number, after: number): number[] =>
  MARKS.filter((mark) => before < mark && after >= mark);

/** Tube, switch and banner count in the same steps: 7.4 times what she can take is "x5". 0: it is not enough. */
export const stepReached = (times: number): number => MARKS.findLast((mark) => times >= mark) ?? 0;

export class HeadGauge {
  readonly el: HTMLElement;
  private readonly number = h('b');
  private readonly limit = h('span');
  private readonly over = h('em');
  private shown = { head: 0, max: 1 };

  constructor(
    private readonly g: Game,
    private readonly tube: HeadTube,
  ) {
    this.el = h('div.tb-head', { title: g.tr(TABLE.inHerHead) }, this.number, this.limit, this.over);
  }

  /** Where the light arrives, on the stage. */
  get at(): [number, number] {
    return middleOf(this.g, this.el);
  }

  show(head: number, limit: number): void {
    const times = head / limit;
    this.shown = { head, max: limit };
    this.number.textContent = amount(head);
    this.limit.textContent = ` / ${amount(limit)} W`;
    this.tube.fill = times;
    this.el.classList.toggle('full', times >= 1);
    const step = stepReached(times);
    this.over.textContent = step > 1 ? `x${step}` : '';
  }

  /** The first night of all hangs up the tube when it is needed: 0 = not there yet, 1 = in its place. */
  hang(part: number): void {
    this.tube.hung = part;
  }

  /** The night is over, and nobody needs its light any more. */
  putOut(): void {
    this.tube.empty();
  }

  /** What would be in her head if the switch went down now: a faint light in the tube. */
  promise(head: number): void {
    this.tube.promise = head / this.shown.max;
  }

  /** The light runs into her head. `onPass` hears about every mark on the way. */
  async fill(before: number, after: number, limit: number, onPass: (mark: number) => void): Promise<void> {
    this.tube.flash();
    const marks = marksBetween(before / limit, after / limit);
    const isShown = !this.g.dir.hurried;
    await this.g.dir.tween(fillingTime(before / limit, after / limit), (k) => {
      const now = before + (after - before) * k;
      this.show(now, limit);
      while (marks.length && now >= marks[0] * limit) {
        const mark = marks.shift()!;
        if (isShown || !marks.length) onPass(mark);
      }
    });
    this.show(after, limit);
    this.promise(0);
  }

  /** All that light has done nothing: her head is clear again. */
  async empty(): Promise<void> {
    const { head, max } = this.shown;
    await this.g.dir.tween(420, (k) => this.show(head * (1 - k), max));
  }
}
