/** What you look at before you choose something: a card is lifted, a lamp glows, and a paper says what the thing does. */
import { TABLE } from '../content/table.ts';
import type { Part } from '../rules/model.ts';
import type { TrickId } from '../rules/tricks.ts';
import type { CardTable } from './cardtable.ts';
import { kissOn } from './kisses.ts';
import { Tips } from './tips.ts';

export class Looking {
  private readonly tips: Tips;

  constructor(
    private readonly table: CardTable,
    layer: HTMLElement,
  ) {
    this.tips = new Tips(table.g, layer);
  }

  /** Nothing is lifted, nothing glows, no paper is open. */
  away(): void {
    this.table.fan.select(null);
    this.table.strand.point(null);
    this.showSpeakers([]);
    this.tips.hide();
  }

  atCard(card: number): void {
    const { fan, mood, sounds } = this.table;
    this.away();
    fan.select(card);
    this.showSpeakers(fan.accusers(card));
    mood.watch(fan.spot(card));
    sounds.lookAtCard();
  }

  atLamp(socket: number): void {
    const { strand, run, sounds } = this.table;
    const lamp = run.sockets[socket];
    this.away();
    if (!lamp) return;
    strand.point(socket);
    sounds.lookAtLamp(socket);
    this.tips.lamp(lamp, kissOn(run, socket), strand.at(socket));
  }

  atTrick(trick: TrickId, pocket: HTMLElement): void {
    this.away();
    this.tips.trick(trick, pocket);
  }

  /** A lamp is given away for good, so the paper below it asks first. Answers with the button that says yes. */
  askForGift(socket: number, yes: () => void): HTMLElement {
    const { g, sounds } = this.table;
    this.atLamp(socket);
    sounds.question();
    return this.tips.ask(g.tr(TABLE.giveLamp), g.tr(TABLE.giveLampWhy), yes);
  }

  /** With a mouse one has to aim at a trick. With keys one press too many is quickly done, so the paper beside it asks. */
  askToUse(yes: () => void): HTMLElement {
    const { g, sounds } = this.table;
    sounds.question();
    return this.tips.ask(g.tr(TABLE.useTrick), '', yes);
  }

  /** The parts that point at this card glow, in the notebook and on her. */
  private showSpeakers(parts: readonly Part[]): void {
    this.table.hud.slips.light(parts);
    this.table.mood.light(parts);
  }
}
