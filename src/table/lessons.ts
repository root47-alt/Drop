/**
 * The first runs teach the game while they are played: a white paper says what matters right now. Every lesson comes
 * once in a lifetime, at its moment, and there are never two at the same time. In the very first night the table itself
 * fills up bit by bit as well (lessons/arrivals.ts).
 * The sentences: src/content/lessons.ts. Which one comes when: src/table/lessons/plan.ts.
 */
import { keyOfLesson, KISSED, type LessonId } from '../content/lessons.ts';
import type { Pt } from '../engine/stage.ts';
import type { Event } from '../rules/model.ts';
import { afterSwitch } from '../rules/odds.ts';
import { bribePrice } from '../rules/round.ts';
import { isLit } from '../rules/sockets.ts';
import { askForChoice } from './asking.ts';
import type { CardTable } from './cardtable.ts';
import { isDeedNoteUp } from './frame/deednote.ts';
import { wattsForNext } from './hud/prize.ts';
import { Arrivals } from './lessons/arrivals.ts';
import { HelpButton } from './lessons/helpbutton.ts';
import { LessonPaper } from './lessons/paper.ts';
import { placeOf } from './lessons/places.ts';
import { nextLesson, type Moment, type Reveal } from './lessons/plan.ts';
import { amount, watts } from './numbers.ts';
import type { Step } from './steps.ts';
import type { Side } from './voice/bubbleart.ts';
import './lessons.css';

/** Whoever reads slowly may go on while the card flies. Then the lamps and the numbers begin, and nothing may hide them. */
const ONLY_A_CARD_FLIES: Event['type'] = 'reveal';
/** A paper that one has hardly seen comes a second time. */
const AT_MOST_TWICE = 2;
/** Outside of your turn the game goes on by itself, so many seconds after everybody has read the paper. */
const A_LITTLE_LONGER = 1;

interface OnTheTable {
  id: LessonId;
  paper: LessonPaper;
  side: Side;
}

export class Lessons {
  private readonly arrivals: Arrivals;
  private now: OnTheTable | null = null;
  /** Counts your turns, because a paper may still be waiting for hers when you have already chosen. */
  private turn = 0;
  private isYourTurn = false;
  private lastTurnWithPaper = -1;
  /** What your last choice has set off. */
  private events: readonly Event[] = [];
  private lastCard: Reveal | null = null;
  /** How often each paper has lain here. */
  private readonly laid = new Map<LessonId, number>();

  constructor(private readonly table: CardTable) {
    this.arrivals = new Arrivals(table);
    new HelpButton(table);
  }

  /** All steps of a choice are known before the first one is shown. */
  prepare(steps: readonly Step[]): void {
    this.events = steps.map(({ event }) => event);
    this.lastCard = this.events.find((event) => event.type === 'reveal') ?? this.lastCard;
  }

  /** Right before a step is shown. */
  async before(step: Step): Promise<void> {
    const { type } = step.event;
    this.arrivals.before(step);
    if (type !== ONLY_A_CARD_FLIES) this.putAway();
    if (type === 'points' && this.hasCounted) await this.tell('light');
  }

  /** The numbers have just moved, and she has not pointed again yet. So one can read what they are. */
  private get hasCounted(): boolean {
    return this.events.some(({ type }) => type === 'pair');
  }

  private get moment(): Moment {
    return { run: this.table.run, events: this.events, lastCard: this.lastCard };
  }

  /** Robots do not read. */
  private get isRobot(): boolean {
    return this.table.choose !== askForChoice;
  }

  /** What there is to learn before the next choice. */
  get next(): LessonId | null {
    if (this.isRobot) return null;
    const isRested = this.lastTurnWithPaper < this.turn;
    return nextLesson(this.moment, (id) => this.isKnown(id), isRested);
  }

  /** Is there a paper to read right now? */
  get isOpen(): boolean {
    return !!this.now;
  }

  /** The side of her head where a paper lies. */
  get side(): Side | undefined {
    return this.now?.side;
  }

  /** It is your turn. If something is new, a paper explains it, as soon as there is nothing else to read. */
  async open(): Promise<void> {
    const { g, voice, run } = this.table;
    this.arrivals.settle(run);
    const id = this.next;
    const turn = ++this.turn;
    this.isYourTurn = true;
    if (!id) return;
    await voice.untilQuiet();
    await g.dir.until(() => !isDeedNoteUp(g));
    if (!this.isYourTurn || turn !== this.turn) return;
    this.lastTurnWithPaper = turn;
    this.lay(id);
  }

  /** You have chosen. */
  close(): void {
    this.isYourTurn = false;
    const { now } = this;
    if (!now) return;
    const { g } = this.table;
    if (now.paper.isSeen || this.laid.get(now.id) === AT_MOST_TWICE) {
      g.first(keyOfLesson(now.id));
      g.store();
    }
    if (now.paper.isRead) this.putAway();
    else now.paper.letGo();
  }

  /** A lesson outside of your turn. Tells whether there is something new to read. */
  explain(id: LessonId): boolean {
    if (this.isRobot || this.isKnown(id)) return false;
    this.lay(id);
    return true;
  }

  /** The same, and the game waits until it has been read. A click goes on. */
  async tell(id: LessonId): Promise<void> {
    if (!this.explain(id)) return;
    const { dir } = this.table.g;
    const { readAt } = this.now!.paper;
    dir.hold();
    await dir.until(() => dir.hurried || dir.now > readAt + A_LITTLE_LONGER);
    this.finish();
  }

  /** What the paper was about is over. */
  finish(): void {
    this.close();
    this.putAway();
  }

  /** You have clicked, and there is no card and no lamp. On the paper that means: read it. Beside it: what am I to do? */
  clickedAt(point: Pt): void {
    if (this.now?.paper.covers(point)) this.finish();
    else this.now?.paper.nudge();
  }

  private lay(id: LessonId): void {
    const { table, laid } = this;
    const place = placeOf(id, table);
    this.putAway();
    laid.set(id, (laid.get(id) ?? 0) + 1);
    this.now = {
      id,
      paper: new LessonPaper(table.g, table.hud.el, id, this.values(), place),
      side: place.side,
    };
  }

  private putAway(): void {
    this.now?.paper.leave();
    this.now = null;
  }

  /** What stands in the gaps of the sentences (src/content/lessons.ts). */
  private values(): Record<string, string | number> {
    const { g, run } = this.table;
    const prospect = afterSwitch(run);
    const { dust, next } = prospect;
    return {
      n: amount(run.limit),
      night: run.night + 1,
      rounds: run.rounds,
      watts: watts(wattsForNext(run, prospect)),
      dust: (next?.dust ?? dust) - dust,
      bribe: bribePrice(run),
      often: g.tr(isLit(run, 'heart') ? KISSED.withHeartBulb : KISSED.twice),
      loss: g.tr(isLit(run, 'fuse') ? KISSED.withSafetyBulb : KISSED.goesOut),
      have: run.dust,
    };
  }

  private isKnown(id: LessonId): boolean {
    return this.table.g.data.taught.includes(keyOfLesson(id));
  }
}
