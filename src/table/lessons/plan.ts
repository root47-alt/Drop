/** Which lesson comes when. Only the rules are asked here, so that it can be tested without a table. */
import type { LessonId } from '../../content/lessons.ts';
import { lampKind } from '../../rules/lamps.ts';
import { PARTS_OF_COLOUR, type Run } from '../../rules/model.ts';
import { canFlipSwitch } from '../../rules/round.ts';

export interface Moment {
  run: Run;
  /** She has stayed sober, and your spare fuse has paid for it. */
  fuseIsGone: boolean;
}

interface Lesson {
  id: LessonId;
  isDue: (moment: Moment) => boolean;
}

/** Nobody can play without these. They come as soon as they are needed. */
const BASICS: readonly Lesson[] = [
  { id: 'take', isDue: ({ run }) => run.table.free },
  { id: 'truth', isDue: ({ run }) => run.table.claims.length > 0 },
  { id: 'switch', isDue: ({ run }) => canFlipSwitch(run) },
  { id: 'light', isDue: ({ run }) => run.table.pairs > 0 },
];

/** The rest can wait for its turn: one in every round, and none in the very first one. */
const LATER: readonly Lesson[] = [
  { id: 'fuse', isDue: ({ fuseIsGone }) => fuseIsGone },
  { id: 'notebook', isDue: () => true },
  { id: 'rule', isDue: ({ run }) => run.tonight.length > 0 },
  { id: 'trick', isDue: ({ run }) => run.tricks.length > 0 },
  { id: 'kiss', isDue: ({ run }) => run.table.kissed.length > 0 },
  { id: 'tempt', isDue: ({ run }) => run.night > 0 && temptingSocket(run) !== null },
  { id: 'give', isDue: ({ run }) => run.night > 0 && helpsToGive(run) },
];

/** You hold the Blackout, and there is one word that you can say. */
const WORDS: readonly Lesson[] = [{ id: 'word', isDue: ({ run }) => run.table.words > 0 }];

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

/** The first lamp on the string that gives a part of her one more lie. */
export function temptingSocket({ sockets }: Run): number | null {
  const socket = sockets.findIndex(
    (lamp) => lamp && !lamp.dark && PARTS_OF_COLOUR[lampKind(lamp.id).colour].length > 0,
  );
  return socket < 0 ? null : socket;
}

/** Giving a light helps only as long as one of her parts may be lying. */
const helpsToGive = ({ table, sockets }: Run): boolean =>
  !table.free && !table.magic.honest && table.claims.length > 0 && sockets.some((lamp) => lamp && !lamp.dark);
