/** Whether she says something, and what. About every third choice gets a line, big moments always do. */
import { BARKS, type Barks, type Dizziness } from '../../content/barks.ts';
import type { Bark } from '../../content/types.ts';
import type { T } from '../../engine/i18n.ts';
import { nextLine } from '../../game/lines.ts';
import type { Run } from '../../rules/model.ts';
import { levelOf } from '../mood.ts';
import type { Step } from '../steps.ts';
import { momentsIn, type ListName, type Moment, type Weight } from './moments.ts';

/** The longer she has been quiet, the more she wants to talk. `silence` counts choices without a line. */
const CHANCE: Record<Weight, (silence: number) => number> = {
  always: () => 1,
  often: (silence) => 0.15 + 0.1 * silence,
  sometimes: (silence) => 0.06 * silence,
};
/** From clear to hardly holding the cards: Mood.level in three steps. */
const DIZZINESS: readonly Dizziness[] = ['cool', 'cool', 'giggly', 'dizzy', 'dizzy'];
const STATES: readonly Dizziness[] = ['cool', 'giggly', 'dizzy'];

export interface Planned {
  bark: Bark;
  /** She speaks right before the step with this number. */
  at: number;
}

export class Choosing {
  /** What she has said in this run. Nothing comes twice. */
  private readonly told: string[] = [];
  private silence = 0;

  constructor(
    /** What is still unsaid from run to run (SaveData.bags). */
    private readonly bags: Record<string, number[]>,
    private readonly random: () => number = Math.random,
  ) {}

  /**
   * The best thing to say about these steps. `hello`: her greeting, if a night begins with them.
   * `outOfBreath`: she has only just finished a line.
   */
  next(steps: readonly Step[], hello: T | null, outOfBreath: boolean): Planned | null {
    this.silence++;
    const roll = this.random();
    for (const moment of momentsIn(steps, hello).flatMap((group) => this.shuffled(group))) {
      const { weight, at } = moment;
      if (outOfBreath && weight !== 'always') continue;
      if (roll >= CHANCE[weight](this.silence)) continue;
      const bark = this.lineFor(moment, steps[Math.max(0, at - 1)].run);
      if (!bark) continue;
      this.silence = 0;
      return { bark, at };
    }
    return null;
  }

  /** Nothing has been chosen: you are taking your time, or you play with your lamps. */
  meanwhile(topic: ListName, run: Run): Bark | null {
    return this.lineFor({ topic, lines: BARKS[topic], weight: 'sometimes' }, run);
  }

  /** A line that she has not said yet and that is as dizzy as she is. For a big moment a clearer one will do, too. */
  private lineFor({ topic, lines, weight }: Omit<Moment, 'at'>, run: Run): Bark | null {
    const all = allOf(lines);
    if (!topic) return all[0].bark;
    const now = STATES.indexOf(DIZZINESS[levelOf(run.head, run.limit)]);
    const states = STATES.slice(weight === 'always' ? 0 : now, now + 1).reverse();
    for (const state of states) {
      const suits = (i: number): boolean => all[i].state === 'always' || all[i].state === state;
      const i = nextLine(this.bags, this.told, `table.${topic}`, all.length, this.random, suits);
      if (i >= 0) return all[i].bark;
    }
    return null;
  }

  private shuffled(group: readonly Moment[]): Moment[] {
    return group
      .map((moment) => ({ moment, place: this.random() }))
      .sort((a, b) => a.place - b.place)
      .map(({ moment }) => moment);
  }
}

/** The lines of all states in one row, because the memory counts them through. */
function allOf(lines: Barks): { bark: Bark; state: Dizziness | 'always' }[] {
  return ([...STATES, 'always'] as const).flatMap((state) =>
    (lines[state] ?? []).map((bark) => ({ bark, state })),
  );
}
