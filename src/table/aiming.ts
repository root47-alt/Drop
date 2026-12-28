/**
 * Some tricks have to be pointed at something: which card, which lamp, which part of her?
 * The lipstick asks twice if she has kissed more than one lamp: which kiss, and then which lamp.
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
type Target = Pick<Way, 'card' | 'socket' | 'part'>;

/** The lamps with a kiss that these ways can move, from left to right. */
export const kissesIn = (ways: readonly Way[]): number[] =>
  [...new Set(ways.flatMap(({ from }) => from ?? []))].sort((a, b) => a - b);

/** What is still possible once you have chosen this kiss. */
export const withKiss = (ways: readonly Way[], kiss: number): Way[] =>
  ways.filter(({ from }) => from === kiss);

export class Aiming {
  /** The rows of the notebook, if the trick is for a part of her. */
  private readonly parts: HTMLElement[];

  constructor(
    private readonly table: CardTable,
    readonly trick: TrickId,
    /** Everything the trick can still be used on. */
    private ways: readonly Way[],
    private readonly done: (choice: Choice) => void,
  ) {
    this.parts = trickKind(trick).target === 'part' ? this.offerParts() : [];
    this.dim(true);
    this.askWhich();
  }

  private askWhich(): void {
    const { hud, g } = this.table;
    const which = this.kisses.length > 1 ? 'kiss' : trickKind(this.trick).target;
    if (which) hud.say(g.tr(TABLE.which[which]));
  }

  private get kisses(): number[] {
    return kissesIn(this.ways);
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
  at(target: Target): void {
    if (this.kisses.length > 1) return this.takeKiss(target);
    const way = this.ways.find(
      ({ card, socket, part }) => card === target.card && socket === target.socket && part === target.part,
    );
    if (way) return this.done(way);
    wrongTarget(this.table);
  }

  /** One of her kisses. It stays where it is until you have chosen its new lamp, unless there is only one. */
  private takeKiss({ socket }: Target): void {
    const { table, kisses } = this;
    if (socket === undefined || !kisses.includes(socket)) return wrongTarget(table);
    this.ways = withKiss(this.ways, socket);
    if (this.ways.length === 1) return this.done(this.ways[0]);
    table.sounds.trickInHand(true);
    table.strand.flick(socket);
    this.askWhich();
  }

  /** Keys and pads walk only over what the trick can be used on. */
  rows({ cards, lamps }: Spots): HTMLElement[][] {
    if (this.parts.length) return this.parts.map((part) => [part]);
    const { kisses } = this;
    if (kisses.length > 1) return [kisses.map((socket) => lamps[socket])];
    return [
      [
        ...cards.filter((_, nth) => this.ways.some(({ card }) => card === nth)),
        ...lamps.filter((_, nth) => this.ways.some(({ socket }) => socket === nth)),
      ],
    ];
  }

  /** The trick is used, or back in the pocket. You are still asked for a card. */
  end(): void {
    const { hud, run } = this.table;
    if (this.parts.length) hud.slips.withdraw();
    hud.askForACard(run);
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
