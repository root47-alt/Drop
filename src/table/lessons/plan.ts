/** Which lesson comes when. Only the rules are asked here, so that it can be tested without a table. */
import type { LessonId } from '../../content/lessons.ts';
import { canTalk, isDarkCard, picturesIn, silentAtTheWords } from '../../rules/claims.ts';
import { VERY_LATE } from '../../rules/endings.ts';
import type { Claim, Event, Part, Run } from '../../rules/model.ts';
import { afterSwitch } from '../../rules/odds.ts';
import { canFlipSwitch } from '../../rules/round.ts';
import { choices } from '../../rules/run.ts';
import { mustBeTrue, mustLie } from '../../rules/slips.ts';

/** A card of hers has been turned over, and with it all the tags that hung on her cards. */
export type Reveal = Extract<Event, { type: 'reveal' }>;

/** It is your turn. */
export interface Moment {
  run: Run;
  /** What your last choice has set off. */
  events: readonly Event[];
  /** The card that you took last. Since then you may have talked to her. */
  lastCard: Reveal | null;
}

interface Lesson {
  id: LessonId;
  isDue: (moment: Moment) => boolean;
  /** It can wait for a turn after one without a paper. */
  hasTime?: boolean;
}

/**
 * The first one in this list that is due comes, and the next one with your next card. So at the top stands what cannot
 * wait, and below it what comes back soon.
 */
const WITH_CARDS: readonly Lesson[] = [
  { id: 'take', isDue: ({ run }) => run.stats.cards === 0 && certainLie(run)?.part === 'mouth' },
  { id: 'truth', isDue: ({ run }) => run.table.claims.length > 0 },
  { id: 'enough', isDue: ({ run }) => afterSwitch(run).dust > 0 },
  { id: 'switch', isDue: ({ run }) => canFlipSwitch(run) },
  { id: 'learned', isDue: ({ run }) => hasLearnedToLie(run) },
  { id: 'last', isDue: ({ run }) => couldLoseALamp(run) },
  { id: 'more', isDue: ({ run }) => run.night > 0 && hasRoundToSpare(run) && afterSwitch(run).next !== null },
  { id: 'kiss', hasTime: true, isDue: ({ run }) => run.night > 0 && run.table.kissed.length > 0 },
  {
    id: 'pinkRow',
    hasTime: true,
    isDue: ({ run }) => hasLearnedToLie(run) && !isDarkCard(run) && pinkRow(run) !== null,
  },
  { id: 'noTag', hasTime: true, isDue: ({ lastCard }) => !!lastCard && wasUnderNoTag(lastCard) },
  // The second night has enough that is new. Who wins it does not need these two yet.
  { id: 'row', hasTime: true, isDue: ({ run }) => run.night > 1 && run.inARow > 1 && !run.table.free },
  { id: 'jackpot', hasTime: true, isDue: ({ run }) => run.night > 1 && picturesIn(run.table) <= 2 },
  { id: 'tenth', hasTime: true, isDue: ({ run }) => isVeryLate(run) },
  { id: 'give', hasTime: true, isDue: ({ run }) => run.night > 2 && run.table.pairs > 1 && helpsToGive(run) },
];

/**
 * You hold the Blackout, and there is one word that you can say. The first time you only choose it. Paying comes when it
 * helps: whoever knows the word already would throw the dust away. And whoever has spent it all learns what it is good for.
 * That her kissed lamp helps here as well is said by the sign on the table.
 */
const WITH_WORDS: readonly Lesson[] = [
  { id: 'word', isDue: ({ run }) => canTalk(run) },
  { id: 'bribe', isDue: ({ run }) => !knowsTheWord(run) && canPay(run) },
  { id: 'noDust', isDue: ({ run }) => !knowsTheWord(run) && !canPay(run) && canTalk(run) && couldPay(run) },
];

/**
 * The lesson for this moment, if there is one.
 * `isRested`: you have just had a turn without a paper, so there is time for something that is not urgent.
 */
export function nextLesson(
  moment: Moment,
  isKnown: (id: LessonId) => boolean,
  isRested: boolean,
): LessonId | null {
  const lessons = moment.run.phase === 'word' ? WITH_WORDS : WITH_CARDS;
  const isReady = ({ id, hasTime }: Lesson): boolean => !isKnown(id) && (isRested || !hasTime);
  return lessons.find((lesson) => isReady(lesson) && lesson.isDue(moment))?.id ?? null;
}

/** A part of her that has only lies left. */
export const pinkRow = ({ table }: Run): Part | null =>
  (Object.keys(table.slips) as Part[]).find((part) => mustLie(table.slips[part])) ?? null;

/** Even without this round there is one left tonight. */
const hasRoundToSpare = ({ round, rounds }: Run): boolean => round < rounds - 1;

/** After this round she either sleeps, or she goes home with one of your lamps. Without a spare fuse the run would be over. */
const couldLoseALamp = (run: Run): boolean =>
  !hasRoundToSpare(run) && run.fuses > 0 && run.sockets.some((lamp) => lamp && !lamp.underGlass);

const isVeryLate = ({ justCards, stats, night }: Run): boolean =>
  !justCards && stats.won && night + 1 >= VERY_LATE;

/** A part of her that has nothing but lies left points at this card. */
export function certainLie({ table }: Run): Claim | null {
  return table.claims.find(({ part }) => mustLie(table.slips[part])) ?? null;
}

/** All her tags hung on good cards, and the one that you took was the Blackout. */
const wasUnderNoTag = ({ card, blackouts, claims }: Reveal): boolean =>
  blackouts.includes(card) && claims.length > 1 && claims.every(({ lie }) => lie);

/** At one of the words points a part of her that can only lie now, or only tell the truth. */
const knowsTheWord = ({ table }: Run): boolean =>
  table.wordClaims.some(({ part }) => mustLie(table.slips[part]) || mustBeTrue(table.slips[part]));

const canPay = (run: Run): boolean => choices(run).some((choice) => choice.do === 'bribe');

/** There is a part of her that has said nothing about the words yet. */
const couldPay = (run: Run): boolean => silentAtTheWords(run).length > 0;

/** On the first night of the first run most of her has no lies of its own (slips.ts). After that all of her has. */
const hasLearnedToLie = ({ gentle, night }: Run): boolean => !(gentle && night === 0);

/** She may lie or not, wherever she points. A present ends that. */
function helpsToGive(run: Run): boolean {
  const { claims, slips } = run.table;
  const isUnclear = ({ part }: { part: Part }): boolean => !mustLie(slips[part]) && !mustBeTrue(slips[part]);
  return claims.length > 0 && claims.every(isUnclear) && choices(run).some((choice) => choice.do === 'give');
}
