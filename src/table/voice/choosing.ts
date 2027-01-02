/** Whether she says something, and what. About every third choice gets a line, big moments always do. */
import { BARKS, type Barks, type Dizziness } from '../../content/barks.ts';
import type { Bark } from '../../content/types.ts';
import type { T } from '../../engine/i18n.ts';
import type { Run } from '../../rules/model.ts';
import { levelOf } from '../faces.ts';
import type { Step } from '../steps.ts';
import type { ListName, Moment, Weight } from './moment.ts';
import { momentsIn } from './moments.ts';
import { isRested, nextLine } from './nextline.ts';

/** The longer she has been quiet, the more she wants to talk. `silence` counts choices without a line. */
const CHANCE: Record<Weight, (silence: number) => number> = {
  always: () => 1,
  often: (silence) => 0.15 + 0.1 * silence,
  sometimes: (silence) => 0.06 * silence,
};
/** From clear to hardly holding the cards: Mood.level in three steps. */
const DIZZINESS: readonly Dizziness[] = ['cool', 'cool', 'giggly', 'dizzy', 'dizzy'];
const STATES: readonly Dizziness[] = ['cool', 'giggly', 'dizzy'];
/** What she calls herself. All day long, but not in every sentence of her first night: you have only just met. */
const MOMMY = /\bmommy/i;

export interface Planned {
  bark: Bark;
  /** She speaks right before the step with this number. */
  at: number;
}

export class Choosing {
  /** What she has said in this run. Nothing comes twice. */
  private readonly told: string[] = [];
  private silence = 0;
  /** Her last line was about Mommy. */
  private hasSaidMommy = false;

  constructor(
    /** What is still unsaid from run to run (SaveData.bags). */
    private readonly bags: Record<string, number[]>,
    private readonly random: () => number = Math.random,
  ) {}

  /**
   * The best thing to say about these steps. `hello`: her greeting, if a night begins with them.
   * `outOfBreath`: she has only just finished a line. `record`: the most watts that you have ever sent at once.
   */
  next(steps: readonly Step[], hello: T | null, outOfBreath: boolean, record?: number): Planned | null {
    this.silence++;
    const roll = this.random();
    for (const moment of momentsIn(steps, hello, record).flatMap((group) => this.shuffled(group))) {
      const { topic, weight, at, rest } = moment;
      if (outOfBreath && weight !== 'always') continue;
      if (roll >= CHANCE[weight](this.silence)) continue;
      if (rest && !isRested(this.bags, this.told, `table.${topic}`, rest)) continue;
      const bark = this.lineFor(moment, steps[Math.max(0, at - 1)].run);
      if (!bark) continue;
      this.silence = 0;
      return { bark: this.remembered(bark), at };
    }
    return null;
  }

  /** Nothing has been chosen: you are taking your time, or you play with your lamps. */
  meanwhile(topic: ListName, run: Run): Bark | null {
    const bark = this.lineFor({ topic, lines: BARKS[topic], weight: 'sometimes' }, run);
    return bark && this.remembered(bark);
  }

  private remembered(bark: Bark): Bark {
    this.hasSaidMommy = isAboutMommy(bark);
    return bark;
  }

  /** A line that she has not said yet and that is as dizzy as she is. For a big moment a clearer one will do, too. */
  private lineFor({ topic, lines, weight }: Omit<Moment, 'at'>, run: Run): Bark | null {
    const all = allOf(lines);
    if (!topic) return all[0].bark;
    const now = STATES.indexOf(DIZZINESS[levelOf(run.head, run.limit)]);
    const states = STATES.slice(weight === 'always' ? 0 : now, now + 1).reverse();
    const pick = (isWelcome: (bark: Bark) => boolean): Bark | null => {
      for (const state of states) {
        const suits = (i: number): boolean =>
          (all[i].state === 'always' || all[i].state === state) && isWelcome(all[i].bark);
        const i = nextLine(this.bags, this.told, `table.${topic}`, all.length, this.random, suits);
        if (i >= 0) return all[i].bark;
      }
      return null;
    };
    if (run.night > 0 || !this.hasSaidMommy) return pick(() => true);
    return pick((bark) => !isAboutMommy(bark)) ?? (weight === 'always' ? pick(() => true) : null);
  }

  private shuffled(group: readonly Moment[]): Moment[] {
    return group
      .map((moment) => ({ moment, place: this.random() }))
      .sort((a, b) => a.place - b.place)
      .map(({ moment }) => moment);
  }
}

const isAboutMommy = ({ say }: Bark): boolean => !!say && MOMMY.test(say.en);

/** The lines of all states in one row, because the memory counts them through. */
function allOf(lines: Barks): { bark: Bark; state: Dizziness | 'always' }[] {
  return ([...STATES, 'always'] as const).flatMap((state) =>
    (lines[state] ?? []).map((bark) => ({ bark, state })),
  );
}
