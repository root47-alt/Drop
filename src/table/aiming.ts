/**
 * Some tricks have to be pointed at something: which card, which lamp, which part of her?
 * While you aim, everything else steps back. A right click or the back key puts the trick into the pocket again.
 */
import { iconUrl } from '../art/icons.ts';
import { TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import type { Choice, Part } from '../rules/model.ts';
import { trickKind, type TrickId } from '../rules/tricks.ts';
import type { CardTable } from './cardtable.ts';
import { wrongTarget } from './notnow.ts';

type Way = Extract<Choice, { do: 'trick' }>;

export class Aiming {
  /** Rings around the parts of her that can be chosen. */
  private readonly rings: HTMLElement[] = [];

  constructor(
    private readonly table: CardTable,
    readonly trick: TrickId,
    private readonly ways: readonly Way[],
    layer: HTMLElement,
    private readonly done: (choice: Choice) => void,
  ) {
    const { target } = trickKind(trick);
    if (target === 'part') this.rings.push(...ways.map(({ part }) => this.ring(part!)));
    layer.append(...this.rings);
    this.dim(true);
    if (target) table.hud.say(table.g.tr(TABLE.which[target]));
  }

  private ring(part: Part): HTMLElement {
    const { mood } = this.table;
    const [x, y] = mood.mouthOf(part, 1920);
    const ring = h(
      `button.tb-ring.${part}`,
      { style: { left: `${x}px`, top: `${y}px` }, onclick: () => this.at({ part }) },
      h('i', { style: { backgroundImage: iconUrl(part, 112) } }),
    );
    ring.addEventListener('pick', () => mood.light([part]));
    return ring;
  }

  /** You have pointed at something. If the trick does not work there, you are asked once more. */
  at(target: Pick<Way, 'card' | 'socket' | 'part'>): void {
    const way = this.ways.find(
      ({ card, socket, part }) => card === target.card && socket === target.socket && part === target.part,
    );
    if (way) return this.done(way);
    wrongTarget(this.table);
  }

  /** Keys and pads walk only over what the trick can be used on. */
  targets(cards: readonly HTMLElement[], lamps: readonly HTMLElement[]): HTMLElement[] {
    return [
      ...this.rings,
      ...cards.filter((_, nth) => this.ways.some(({ card }) => card === nth)),
      ...lamps.filter((_, nth) => this.ways.some(({ socket }) => socket === nth)),
    ];
  }

  /** The trick is used, or back in the pocket. You are still asked for a card. */
  end(): void {
    const { g, hud, run } = this.table;
    for (const ring of this.rings) ring.remove();
    hud.say(g.tr(run.table.free ? TABLE.freeCard : TABLE.pickCard));
    this.dim(false);
  }

  private dim(on: boolean): void {
    const { hud } = this.table;
    hud.el.classList.toggle('aiming', on);
    hud.pockets.aim(on ? this.trick : null);
  }
}
