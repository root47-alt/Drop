/** Which lesson comes when. Only the rules are asked here, so that it can be tested without a table. */
import type { LessonId } from '../../content/lessons.ts';
import { canTalk } from '../../rules/claims.ts';
import { lampKind } from '../../rules/lamps.ts';
import { PARTS_OF_COLOUR, type Part, type Run } from '../../rules/model.ts';
import { afterSwitch } from '../../rules/odds.ts';
import { canFlipSwitch } from '../../rules/round.ts';
import { choices } from '../../rules/run.ts';
import { mustLie } from '../tags.ts';

export interface Moment {
  run: Run;
  /** She has stayed awake, and your spare fuse has paid for it. */
  fuseIsGone: boolean;
}

/** The sockets on the left side of her head, the nearest one first, and then those on the right side. */
const FROM_HER_HEAD = [3, 2, 1, 0, 4, 5, 6, 7];

interface Lesson {
  id: LessonId;
  isDue: (moment: Moment) => boolean;
}

/** Nobody can play without these. They come as soon as they are needed. */
const BASICS: readonly Lesson[] = [
  { id: 'take', isDue: ({ run }) => run.table.free },
  { id: 'truth', isDue: ({ run }) => run.table.claims.length > 0 },
  { id: 'switch', isDue: ({ run }) => canFlipSwitch(run) },
  { id: 'enough', isDue: ({ run }) => afterSwitch(run).next !== null },
  { id: 'light', isDue: ({ run }) => run.table.pairs > 0 },
];

/** The rest can wait for its turn: one in every round, and none in the very first one. */
const LATER: readonly Lesson[] = [
  { id: 'fuse', isDue: ({ fuseIsGone }) => fuseIsGone },
  { id: 'row', isDue: ({ run }) => run.inARow > 0 },
  { id: 'notebook', isDue: ({ run }) => Object.values(run.table.slips).some(mustLie) },
  { id: 'rule', isDue: ({ run }) => run.tonight.length > 0 },
  { id: 'trick', isDue: ({ run }) => run.tricks.length > 0 },
  { id: 'kiss', isDue: ({ run }) => run.table.kissed.length > 0 },
  { id: 'tempt', isDue: ({ run }) => run.night > 0 && temptation(run) !== null },
  { id: 'give', isDue: ({ run }) => helpsToGive(run) },
];

/** You hold the Blackout, and there is one word that you can say. */
const WORDS: readonly Lesson[] = [{ id: 'word', isDue: ({ run }) => canTalk(run) }];

/**
 * The lesson for this moment, if there is one.
 * `isEnough`: something that can wait has been taught in this round already, or it is the first round of all.
 */
export function nextLesson(
  moment: Moment,
  isKnown: (id: LessonId) => boolean,
  isEnough: boolean,
): LessonId | null {
  const lessons = moment.run.phase === 'word' ? WORDS : isEnough ? BASICS : [...BASICS, ...LATER];
  return lessons.find(({ id, isDue }) => !isKnown(id) && isDue(moment))?.id ?? null;
}

/** Can this lesson wait, so that one of them in a round is enough? */
export const canWait = (id: LessonId): boolean => LATER.some((lesson) => lesson.id === id);

/** A lamp that gives one part of her one more lie. The nearest one to the left of her head is the best one to show. */
export function temptation({ sockets }: Run): { socket: number; part: Part } | null {
  for (const socket of FROM_HER_HEAD) {
    const lamp = sockets[socket];
    if (!lamp || lamp.dark) continue;
    const [part, ...others] = PARTS_OF_COLOUR[lampKind(lamp.id).colour];
    if (part && !others.length) return { socket, part };
  }
  return null;
}

/** A gift helps as soon as she is pointing at something. */
const helpsToGive = (run: Run): boolean =>
  run.table.claims.length > 0 && choices(run).some((choice) => choice.do === 'give');
