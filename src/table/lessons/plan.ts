/** Which lesson comes when. Only the rules are asked here, so that it can be tested without a table. */
import type { LessonId } from '../../content/lessons.ts';
import { canTalk, isDarkCard, picturesIn } from '../../rules/claims.ts';
import { VERY_LATE } from '../../rules/endings.ts';
import { lampKind } from '../../rules/lamps.ts';
import { PARTS_OF_COLOUR, type Claim, type Event, type Part, type Run } from '../../rules/model.ts';
import { afterSwitch } from '../../rules/odds.ts';
import { canFlipSwitch } from '../../rules/round.ts';
import { choices } from '../../rules/run.ts';
import { mustBeTrue, mustLie } from '../tags.ts';
import { missingAt } from './opening.ts';

/** It is your turn. */
export interface Moment {
  run: Run;
  /** What your last choice has set off. */
  events: readonly Event[];
}

interface Lesson {
  id: LessonId;
  /** It builds on this one, so it waits for it. */
  after?: LessonId;
  isDue: (moment: Moment) => boolean;
}

/** They are about this very moment. If two of them are due, the first one in this list comes, and the other one with your next card. */
const AT_ONCE: readonly Lesson[] = [
  { id: 'take', isDue: ({ run }) => run.stats.cards === 0 && certainLie(run)?.part === 'mouth' },
  { id: 'truth', isDue: ({ run }) => run.table.claims.length > 0 },
  { id: 'enough', isDue: ({ run }) => afterSwitch(run).dust > 0 },
  { id: 'switch', isDue: ({ run }) => canFlipSwitch(run) },
  { id: 'learned', isDue: ({ run }) => hasLearnedToLie(run) },
  { id: 'last', isDue: ({ run }) => couldLoseALamp(run) },
  { id: 'kiss', isDue: ({ run }) => run.table.kissed.length > 0 },
  { id: 'more', isDue: ({ run }) => run.night > 0 && hasRoundToSpare(run) && afterSwitch(run).next !== null },
  { id: 'row', isDue: ({ run }) => run.inARow > 1 && !run.table.free && hasLearnedToLie(run) },
];

/**
 * These can wait until you have had a turn without a paper. What the light is made of comes first: the others build on it.
 * Right after it you learn where to look everything up, before there is more to look up than these papers can say.
 */
const WITH_TIME: readonly Lesson[] = [
  { id: 'light', isDue: ({ run }) => run.table.pairs > 0 },
  { id: 'jackpot', isDue: ({ run }) => picturesIn(run.table) <= 2 },
  { id: 'help', after: 'light', isDue: () => true },
  { id: 'tenth', isDue: ({ run }) => !run.justCards && run.stats.won && run.night + 1 >= VERY_LATE },
  { id: 'notebook', isDue: ({ run }) => !missingAt(run).includes('notebook') && hasPinkRow(run) },
  { id: 'fresh', after: 'notebook', isDue: (moment) => refilled(moment) !== null },
  { id: 'both', after: 'notebook', isDue: ({ run }) => cardWithTwoTags(run) !== null },
  { id: 'trick', isDue: ({ run }) => run.tricks.length > 0 },
  { id: 'rule', isDue: ({ run }) => run.tonight.length > 0 },
  { id: 'tempt', isDue: ({ run }) => run.night > 0 && temptation(run) !== null },
  { id: 'give', isDue: ({ run }) => run.night > 0 && run.table.pairs > 1 && helpsToGive(run) },
];

/**
 * You hold the Blackout, and there is one word that you can say. The first time you only choose it. Paying comes when it
 * helps: whoever knows the word already would throw the dust away.
 * That her kissed lamp helps here as well is said by the sign on the table.
 */
const WORDS: readonly Lesson[] = [
  { id: 'word', isDue: ({ run }) => canTalk(run) },
  {
    id: 'bribe',
    isDue: ({ run }) => !knowsTheWord(run) && choices(run).some((choice) => choice.do === 'bribe'),
  },
];

/**
 * The lesson for this moment, if there is one.
 * `isRested`: you have just had a turn without a paper, so there is time for something that is not urgent.
 * It also waits for the light: in the dark, the pink row that a paper talks about is not pink.
 */
export function nextLesson(
  moment: Moment,
  isKnown: (id: LessonId) => boolean,
  isRested: boolean,
): LessonId | null {
  const { run } = moment;
  const hasTime = isRested && !isDarkCard(run);
  const lessons = run.phase === 'word' ? WORDS : hasTime ? [...AT_ONCE, ...WITH_TIME] : AT_ONCE;
  const isReady = ({ id, after }: Lesson): boolean => !isKnown(id) && (!after || isKnown(after));
  return lessons.find((lesson) => isReady(lesson) && lesson.isDue(moment))?.id ?? null;
}

const hasPinkRow = ({ table }: Run): boolean => Object.values(table.slips).some(mustLie);

/** Even without this round there is one left tonight. */
const hasRoundToSpare = ({ round, rounds }: Run): boolean => round < rounds - 1;

/** After this round she either sleeps, or she goes home with one of your lamps. Without a spare fuse the run would be over. */
const couldLoseALamp = (run: Run): boolean =>
  !hasRoundToSpare(run) && run.fuses > 0 && run.sockets.some((lamp) => lamp && !lamp.underGlass);

/** A part of her that has nothing but lies left points at this card. */
export function certainLie({ table }: Run): Claim | null {
  return table.claims.find(({ part }) => mustLie(table.slips[part])) ?? null;
}

/** Two parts of her point at this card, and nobody can know yet whether they lie. */
export function cardWithTwoTags({ table }: Run): number | null {
  const unclear = table.claims.filter(
    ({ part }) => !mustLie(table.slips[part]) && !mustBeTrue(table.slips[part]),
  );
  const twice = unclear.find(({ card }, nth) => unclear.findIndex((other) => other.card === card) < nth);
  return twice?.card ?? null;
}

/** At one of the words points a part of her that can only lie now, or only tell the truth. */
const knowsTheWord = ({ table }: Run): boolean =>
  table.wordClaims.some(({ part }) => mustLie(table.slips[part]) || mustBeTrue(table.slips[part]));

/** On the first night of the first run most of her has no lies of its own (slips.ts). After that all of her has. */
const hasLearnedToLie = ({ gentle, night }: Run): boolean => !(gentle && night === 0);

/** This part of her had no lie left, so it has all of its lies and truths again. One with nothing but truths starts again all the time. */
export function refilled({ events }: Moment): Part | null {
  const used = events.flatMap((event): { part: Part; lie: boolean }[] =>
    event.type === 'reveal' || event.type === 'word' ? event.claims : [],
  );
  const fresh = events.flatMap((event) => (event.type === 'fresh slips' ? [event.part] : []));
  return fresh.find((part) => used.some((claim) => claim.part === part && claim.lie)) ?? null;
}

/** The sockets on the left side of her head, the nearest one first, and then those on the right side. */
const FROM_HER_HEAD = [3, 2, 1, 0, 4, 5, 6, 7];

/**
 * A lamp that gives one part of her one more lie. The nearest one to the left of her head is the best one to show, but
 * rather one without her kiss: whoever reads about a little sign on a lamp would look at the kiss.
 */
export function temptation({ sockets, table }: Run): { socket: number; part: Part } | null {
  const tempting = FROM_HER_HEAD.flatMap((socket) => {
    const lamp = sockets[socket];
    if (!lamp || lamp.dark) return [];
    const [part, ...others] = PARTS_OF_COLOUR[lampKind(lamp.id).colour];
    return part && !others.length ? [{ socket, part }] : [];
  });
  return tempting.find(({ socket }) => !table.kissed.includes(socket)) ?? tempting[0] ?? null;
}

/** She may lie or not, wherever she points. A present ends that. */
function helpsToGive(run: Run): boolean {
  const { claims, slips } = run.table;
  const isUnclear = ({ part }: { part: Part }): boolean => !mustLie(slips[part]) && !mustBeTrue(slips[part]);
  return claims.length > 0 && claims.every(isUnclear) && choices(run).some((choice) => choice.do === 'give');
}
