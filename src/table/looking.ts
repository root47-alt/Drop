/** What you look at before you choose something: a card is lifted, a lamp glows, and a paper says what the thing does. */
import { EXPLAIN } from '../content/explain.ts';
import { TABLE } from '../content/table.ts';
import { isTonight } from '../rules/houserules.ts';
import { canStillWork } from '../rules/kisses.ts';
import { reasonAgainst } from '../rules/magic.ts';
import type { Part } from '../rules/model.ts';
import type { PictureId } from '../rules/pictures.ts';
import type { TrickId } from '../rules/tricks.ts';
import type { Pt } from '../engine/stage.ts';
import type { CardTable } from './cardtable.ts';
import { paperAbout, thingUnder, type Thing } from './explaining.ts';
import { boxOf, middleOf } from './hud/middleof.ts';
import { kissOn } from './kisses.ts';
import { watts } from './numbers.ts';
import { Tips } from './tips.ts';
import { trueSum } from './truesum.ts';

export class Looking {
  private readonly tips: Tips;
  /** Something that cannot be chosen, but says what it is: one of your pictures, or the text about anything else. */
  private readOnly = '';
  /** What the paper is about, if it is something on the page. */
  private glowing: HTMLElement | null = null;
  /** The sign on the table speaks about the card that is lifted. */
  private isSignTaken = false;

  constructor(
    private readonly table: CardTable,
    layer: HTMLElement,
  ) {
    this.tips = new Tips(table.g, layer);
  }

  /** Nothing is lifted, nothing glows, no paper is open, and she looks at you again. */
  away(): void {
    this.table.fan.select(null);
    this.table.partners.look(null);
    this.table.strand.point([]);
    this.table.mood.watch(null);
    this.showSpeakers([]);
    this.tips.hide();
    this.readOnly = '';
    this.glowing?.classList.remove('looked');
    this.glowing = null;
    if (this.isSignTaken) this.table.hud.askForACard(this.table.run);
    this.isSignTaken = false;
  }

  /** There is nothing to choose here. But your pictures and everything on the table can say what they are. */
  wander(p: Pt): void {
    const { partners, lessons, run } = this.table;
    if (lessons.isOpen) return; // It is explaining something already.
    const picture = partners.at(p);
    const thing = picture ? undefined : thingUnder(this.table, p);
    const text = picture ?? thing?.text(run) ?? '';
    if (text === this.readOnly) return;
    if (picture) this.atPicture(picture);
    else if (thing) this.atThing(thing);
    else this.away();
    this.readOnly = text;
  }

  /** A paper says what it is. */
  atThing(thing: Thing): void {
    this.away();
    if (thing.at instanceof HTMLElement) this.glowing = thing.at;
    this.glowing?.classList.add('looked');
    if (!this.table.lessons.isOpen) this.tips.thing(paperAbout(thing, this.table));
  }

  /** You press something that can only say what it is, and its paper nods. */
  nod(): void {
    if (this.tips.nod()) this.table.sounds.lookAtCard();
  }

  atPicture(id: PictureId): void {
    const { partners, run, sounds } = this.table;
    const picture = run.pictures.find((one) => one.id === id)!;
    this.away();
    this.tips.picture(picture, partners.look(id), !isTonight(run, 'cleanBacks'));
    sounds.lookAtCard();
  }

  /** The switch says what it does, and the lamps that wait for it light up. */
  atSwitch(): void {
    const { hud, strand, mood, run, g } = this.table;
    const { lever, room } = hud.meter;
    const sum = trueSum(run);
    this.away();
    strand.point(sum.sockets);
    mood.watch(middleOf(g, lever));
    const text = g.tr(EXPLAIN.switch, { watts: watts(sum.watts) });
    this.tips.thing({ text, box: { ...boxOf(g, lever), left: room.left }, side: 'left' });
  }

  atCard(card: number): void {
    const { fan, mood, sounds } = this.table;
    this.away();
    fan.select(card);
    this.showSpeakers(fan.tags.accusers(card));
    mood.watch(fan.spot(card));
    sounds.lookAtCard();
  }

  /** What follows from more than one tag on this card. */
  explainTags(card: number): void {
    const { fan, hud, g } = this.table;
    if (fan.tags.accusers(card).length < 2) return;
    this.isSignTaken = true;
    hud.say(g.tr(TABLE.sameCard));
  }

  atLamp(socket: number): void {
    const { strand, mood, run, sounds } = this.table;
    const lamp = run.sockets[socket];
    this.away();
    if (!lamp) return;
    strand.point([socket]);
    mood.watch(strand.at(socket));
    sounds.lookAtLamp(socket);
    this.tips.lamp(lamp, kissOn(run, socket), strand.at(socket), {
      rests: this.table.isPlaying && !canStillWork(run, socket),
      isAtTheEdge: run.phase === 'word',
    });
  }

  atTrick(trick: TrickId, pocket: HTMLElement): void {
    const { g, mood, run } = this.table;
    this.away();
    mood.watch(middleOf(g, pocket));
    this.tips.trick(trick, pocket, reasonAgainst(run, trick), run.phase === 'word');
  }

  /** A lamp is given away for good, so the paper below it asks first. Answers with the button that says yes. */
  askForGift(socket: number, yes: () => void): HTMLElement {
    const { g, run, sounds } = this.table;
    this.atLamp(socket);
    sounds.question();
    // On the right side the paper lies over the numbers. But nobody can decide without them.
    const isOverTheSum = socket >= run.sockets.length / 2;
    const atStake = isOverTheSum ? g.tr(TABLE.atStake, { watts: watts(trueSum(run).watts) }) : '';
    return this.tips.ask(g.tr(TABLE.giveLamp), { why: g.tr(TABLE.giveLampWhy), atStake }, yes);
  }

  /** With a mouse one has to aim at a trick. With keys one press too many is quickly done, so the paper beside it asks. */
  askToUse(yes: () => void): HTMLElement {
    const { g, sounds } = this.table;
    sounds.question();
    return this.tips.ask(g.tr(TABLE.useTrick), {}, yes);
  }

  /** The same for the switch, which ends the round. */
  askToFlip(yes: () => void): HTMLElement {
    const { g, sounds } = this.table;
    this.atSwitch();
    sounds.question();
    return this.tips.ask(g.tr(TABLE.flipNow), {}, yes);
  }

  /** The parts that point at this card glow, in the notebook and on her. */
  private showSpeakers(parts: readonly Part[]): void {
    this.table.hud.slips.light(parts);
    this.table.mood.light(parts);
  }
}
