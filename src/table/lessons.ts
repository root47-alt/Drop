/**
 * The first runs teach the game while they are played: a white paper says what matters right now, and stays until you
 * have chosen. Every lesson comes once in a lifetime, and there are never two at the same time.
 * The sentences: src/content/lessons.ts. Which one comes when: src/table/lessons/plan.ts.
 */
import type { LessonId } from '../content/lessons.ts';
import { TABLE } from '../content/table.ts';
import { afterSwitch } from '../rules/odds.ts';
import { askForChoice } from './asking.ts';
import type { CardTable } from './cardtable.ts';
import { isDeedNoteUp } from './frame/deednote.ts';
import { LessonPaper } from './lessons/paper.ts';
import { placeOf } from './lessons/places.ts';
import { canWait, nextLesson, temptation } from './lessons/plan.ts';
import { amount } from './numbers.ts';
import type { Step } from './steps.ts';
import './lessons.css';

/** Whoever chooses faster than this (in seconds) has not read the paper. It comes back once. */
const TIME_TO_READ = 1.5;
const CHANCES = 2;

interface OnTheTable {
  id: LessonId;
  paper: LessonPaper;
  since: number;
}

export class Lessons {
  private now: OnTheTable | null = null;
  /** Counts the choices, because a paper may still be waiting for its turn when you have already chosen. */
  private turn = 0;
  /** The last round in which something was taught that could have waited. */
  private taughtInRound = 0;
  private fuseIsGone = false;

  constructor(private readonly table: CardTable) {}

  /** All steps of a choice are known before the first one is shown. */
  prepare(steps: readonly Step[]): void {
    if (steps.some(({ event }) => event.type === 'still sober')) this.fuseIsGone = true;
  }

  /** Robots do not read. */
  private get isRobot(): boolean {
    return this.table.choose !== askForChoice;
  }

  /** What there is to learn before the next choice. */
  get next(): LessonId | null {
    if (this.isRobot) return null;
    const { run } = this.table;
    const { rounds } = run.stats;
    const isEnough = rounds === 1 || rounds === this.taughtInRound;
    return nextLesson({ run, fuseIsGone: this.fuseIsGone }, (id) => this.isKnown(id), isEnough);
  }

  /** Is there a paper to read right now? */
  get isOpen(): boolean {
    return !!this.now;
  }

  /** It is your turn. If something is new, a paper explains it, as soon as there is nothing else to read. */
  async open(): Promise<void> {
    const id = this.next;
    const turn = ++this.turn;
    if (!id) return;
    const { g, voice } = this.table;
    await voice.untilQuiet();
    await g.dir.until(() => !isDeedNoteUp(g));
    if (turn === this.turn) this.lay(id);
  }

  /** A lesson outside of your turn. Tells whether there is something new to read. */
  explain(id: LessonId): boolean {
    if (this.isRobot || this.isKnown(id)) return false;
    this.lay(id);
    return true;
  }

  private lay(id: LessonId): void {
    const { table } = this;
    const { g, hud, run } = table;
    this.now = {
      id,
      paper: new LessonPaper(g, hud.el, id, this.values(), placeOf(id, table)),
      since: g.dir.now,
    };
    if (canWait(id)) this.taughtInRound = run.stats.rounds;
  }

  /** What stands in the gaps of the sentences (src/content/lessons.ts). */
  private values(): Record<string, string | number> {
    const { g, run } = this.table;
    const tempted = temptation(run)?.part;
    return {
      n: amount(run.limit),
      rounds: run.rounds,
      times: afterSwitch(run).next?.times ?? 2,
      more: tempted ? g.tr(TABLE.oneMoreLie[tempted]) : '',
    };
  }

  /** You have chosen, so the paper has done its work. */
  close(): void {
    this.turn++;
    const { now } = this;
    if (!now) return;
    const { g } = this.table;
    now.paper.leave();
    this.now = null;
    const wasRead = g.dir.now - now.since > TIME_TO_READ;
    if (wasRead || g.tally(keyOf(now.id)) >= CHANCES) g.first(keyOf(now.id));
    g.store();
  }

  private isKnown(id: LessonId): boolean {
    return this.table.g.data.taught.includes(keyOf(id));
  }
}

const keyOf = (id: LessonId): string => `lesson.${id}`;
