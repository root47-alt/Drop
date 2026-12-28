/**
 * Some tricks have to be pointed at something: which card, which lamp, which part of her?
 * Her parts are chosen in the notebook or on herself, and nothing lies over her face.
 * While you aim, everything else steps back. A right click or the back key puts the trick into the pocket again.
 */
import { TABLE } from '../content/table.ts';
import type { Pt } from '../engine/stage.ts';
import type { Choice, Part } from '../rules/model.ts';
import { trickKind, type TrickId } from '../rules/tricks.ts';
import type { CardTable } from './cardtable.ts';
import { wrongTarget } from './notnow.ts';
import { partUnder } from './poking.ts';
import type { Spots } from './spots.ts';

type Way = Extract<Choice, { do: 'trick' }>;

export class Aiming {
  /** The rows of the notebook, if the trick is for a part of her. */
  private readonly parts: HTMLElement[];

  constructor(
    private readonly table: CardTable,
    readonly trick: TrickId,
    private readonly ways: readonly Way[],
    private readonly done: (choice: Choice) => void,
  ) {
    const { target } = trickKind(trick);
    this.parts = target === 'part' ? this.offerParts() : [];
    this.dim(true);
    if (target) table.hud.say(table.g.tr(TABLE.which[target]));
  }

  private offerParts(): HTMLElement[] {
    const { hud } = this.table;
    const parts = this.ways.flatMap(({ part }) => part ?? []);
    return hud.slips.offer(parts, {
      onLook: (part) => this.light([part]),
      onLeave: () => this.light([]),
      onPress: (part) => this.at({ part }),
    });
  }

  private light(parts: readonly Part[]): void {
    this.table.mood.light(parts);
    this.table.hud.slips.light(parts);
  }

  /** The mouse is on her, not on a card or a lamp. */
  lookAtHer(p: Pt): void {
    if (this.parts.length) this.light(this.partAt(p));
  }

  /** You press a place on her. Tells whether a part of her is there that the trick can be used on. */
  pressHer(p: Pt): boolean {
    const [part] = this.partAt(p);
    if (part) this.at({ part });
    return !!part;
  }

  private partAt(p: Pt): Part[] {
    const part = partUnder(this.table, p);
    return this.ways.flatMap((way) => (way.part && way.part === part ? [way.part] : []));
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
  rows({ cards, lamps }: Spots): HTMLElement[][] {
    if (this.parts.length) return this.parts.map((part) => [part]);
    return [
      [
        ...cards.filter((_, nth) => this.ways.some(({ card }) => card === nth)),
        ...lamps.filter((_, nth) => this.ways.some(({ socket }) => socket === nth)),
      ],
    ];
  }

  /** The trick is used, or back in the pocket. You are still asked for a card. */
  end(): void {
    const { g, hud, run } = this.table;
    if (this.parts.length) hud.slips.withdraw();
    hud.say(g.tr(run.table.free ? TABLE.freeCard : TABLE.pickCard));
    this.dim(false);
  }

  /** Your own cards go down, and the question stands in their place. */
  private dim(on: boolean): void {
    const { hud, partners } = this.table;
    hud.el.classList.toggle('aiming', on);
    hud.pockets.aim(on ? this.trick : null);
    partners.duck(on);
  }
}
