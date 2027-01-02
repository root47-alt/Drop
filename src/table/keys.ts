/** Keys and pads at the table. The arrows walk over it (walking.ts), and what one needs most has a key of its own. */
import type { Key } from '../engine/input.ts';
import { Nav, type Dir } from '../ui/nav.ts';
import type { CardTable } from './cardtable.ts';
import type { Doubt } from './doubt.ts';
import type { Duel } from './duel.ts';
import { tooEarly } from './notnow.ts';
import type { Spots } from './spots.ts';
import { beside, middleOf, onlyChoices, rowsFrom, type OnTheTable } from './walking.ts';

/** What the table waits for just now (asking.ts). */
export interface Waiting {
  readonly spots: Spots;
  readonly doubt: Doubt;
  readonly duel: Duel | null;
  stepBack: () => void;
  /** The switch, without any question. */
  flip: () => void;
}

/** Number keys lift a card, or one of the two words. The same number again takes it. */
const NUMBERS: readonly Key[] = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9'];

export class Keys {
  readonly nav: Nav;
  /** What you were looking at when Backspace closed its paper. */
  private left: HTMLElement | null = null;
  /** Since it is your turn. */
  private hasPressedAnything = false;

  constructor(
    private readonly table: CardTable,
    private readonly waiting: Waiting,
  ) {
    const { doubt, spots } = waiting;
    this.nav = new Nav(table.g, table.hud.el, {
      // Of her cards one is always lifted, so one can count the steps to another. But no word is nearer than the other.
      calm: table.run.phase === 'word',
      first: (towards) => this.start(towards),
      rows: () => (doubt.isOpen ? doubt.rows(spots) : rowsFrom(this.nav.el, this.onTheTable)),
      edge: (towards) => this.stepAside(towards),
      back: () => this.stepBack(),
      key: (key) => this.shortCut(key),
    });
    table.g.input.isSpaceTheSwitch = () => this.isSpaceTheSwitch;
  }

  end(): void {
    this.table.g.input.isSpaceTheSwitch = null;
    this.nav.end();
  }

  private get onTheTable(): OnTheTable<HTMLElement> {
    const { pockets, meter } = this.table.hud;
    const { cards, lamps, pictures, around } = this.waiting.spots;
    const { words, parts, gifts } = this.waiting.duel ?? { words: cards, parts: [], gifts: [] };
    const all = {
      around,
      lamps,
      gifts: gifts.map((socket) => lamps[socket]),
      tricks: pockets.buttons,
      middle: words,
      lever: meter.lever,
      wayOut: [meter.wayOut.el],
      parts,
      pictures,
    };
    return this.stopsAtTheEnd ? onlyChoices(all) : all;
  }

  /** Whoever holds an arrow down wants to get to the switch or to the last card, and not past them. */
  private get stopsAtTheEnd(): boolean {
    const { table, waiting, nav } = this;
    return table.g.input.repeats && !waiting.spots.explaining.some((thing) => thing === nav.el);
  }

  private stepBack(): void {
    this.left = this.nav.el;
    this.waiting.stepBack();
  }

  private stepAside(towards: Dir): boolean {
    const others = this.waiting.doubt.isOpen ? [] : beside(this.nav.el, towards, this.onTheTable);
    const next = others.find((thing) => this.nav.open(thing));
    if (next) this.nav.focus(next);
    return !!next;
  }

  /**
   * The arrows go on from where they were. Otherwise the keys begin in the middle of her fan, or of whatever a trick can
   * be pointed at: from there nothing is far away.
   */
  private start(towards?: Dir): HTMLElement | undefined {
    const { doubt, duel, spots } = this.waiting;
    const { left } = this;
    this.left = null;
    if (towards && left && this.nav.open(left)) return left;
    if (duel && !doubt.isOpen) return duel.start(towards) ?? this.lampAbove;
    const row = doubt.isOpen ? doubt.rows(spots)[0] : this.cardsToTake;
    return row[middleOf(row.length, towards)];
  }

  /** Without the Blackout, if it lies open in her fan: whoever has just paid to see it must not take it with one Enter too many. */
  private get cardsToTake(): HTMLElement[] {
    const { fan } = this.table.run.table;
    return this.waiting.spots.cards.filter((_, card) => fan[card].picture || !fan[card].open);
  }

  /** In a duel the way up leads to a lamp that helps, if there is one. */
  private get lampAbove(): HTMLElement | undefined {
    const { gifts, lamps } = this.onTheTable;
    return [...gifts, ...lamps].find((lamp) => this.nav.open(lamp));
  }

  /** 1 to 9 for the cards, Space or F for the switch, E for the tricks. */
  private shortCut(key: Key): boolean {
    const { doubt, duel, stepBack } = this.waiting;
    const numbered = this.onTheTable.middle[NUMBERS.indexOf(key)];
    if (this.isAboutThePaper(key)) this.closeThePaper();
    else if (numbered) this.liftOrPress(numbered);
    else if (key === 'light') this.pullSwitch();
    else if (key === 'trick') this.nextTrick();
    else if (key === 'menu' && doubt.isOpen) stepBack();
    else if (key === 'ok' && !this.nav.el && duel) duel.nod();
    else return false;
    return true;
  }

  /** Somebody has read what is new, and says so. Only after another key they mean the card that is lifted. */
  private isAboutThePaper(key: Key): boolean {
    const isFirst = !this.hasPressedAnything;
    if (key !== 'ok') this.hasPressedAnything = true;
    return key === 'ok' && isFirst && this.table.lessons.isOpen;
  }

  private closeThePaper(): void {
    if (this.nav.grace.counts()) this.table.lessons.finish();
  }

  liftOrPress(thing: HTMLElement): void {
    if (this.nav.el === thing) thing.click();
    else this.nav.focus(thing);
  }

  /** Not while something else asks for a yes, and not behind a menu. */
  private get isSpaceTheSwitch(): boolean {
    const isInFront = this.table.g.navs.at(-1) === this.nav;
    return isInFront && !this.waiting.doubt.isOpen && !this.waiting.duel;
  }

  private pullSwitch(): void {
    if (this.table.hud.meter.lever.disabled) tooEarly(this.table);
    else this.waiting.flip();
  }

  private nextTrick(): void {
    const { buttons } = this.table.hud.pockets;
    const now = buttons.findIndex((button) => button === this.nav.el);
    this.nav.focus(buttons[(now + 1) % buttons.length]);
  }
}
