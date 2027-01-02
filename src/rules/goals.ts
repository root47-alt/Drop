/**
 * What there is to do. Six goals are open at a time: the first deeds of the list that this player has not done yet,
 * and two of them always add up over all runs. So something comes with every run, also when the others are too hard.
 * They are fixed when a run begins. When it is over, the next ones move up.
 * The reward comes at once: `rangeOf` in profile.ts, and `bringToTheCounter` in shop.ts for the run on the table.
 */
import { addsUp, DEED_IDS, deedKind, isDone, progressOf, type DeedId } from './deeds.ts';
import type { Run } from './model.ts';
import { openedBy, type Plan, type Profile, type Range } from './profile.ts';

export const GOALS = 6;
/** So many of them add up over all runs, as long as there are any. */
const WITH_TIME = 2;

/** Only bad luck brings them. Nobody sits down to lose, so no page ever names them before they are done. But they always count. */
export const SURPRISES: readonly DeedId[] = ['unlucky', 'kissedOut', 'bigLoss', 'closeCall'];

/** A deed, and the one thing that it brings into the game. */
export interface Reward {
  deed: DeedId;
  brings: Range;
}

export interface Goal extends Reward {
  /** So much of it is done already, and so much it takes. */
  have: number;
  need: number;
}

export const rewardOf = (deed: DeedId): Reward => ({ deed, brings: openedBy(deed) });

/** The deeds that can be aimed at. */
let onOffer: readonly DeedId[] = DEED_IDS;

/** An edition of the game with fewer nights leaves out what nobody can do in it. */
export function offerOnly(deeds: readonly DeedId[]): void {
  onOffer = deeds;
}

/** What to aim at in the next run, in the order of the list. */
export function nextGoals({ deeds }: Profile): DeedId[] {
  const open = onOffer.filter((id) => !deeds.includes(id) && !SURPRISES.includes(id));
  const withTime = open.filter(addsUp);
  const inOneRun = open.filter((id) => !addsUp(id)).slice(0, GOALS - Math.min(withTime.length, WITH_TIME));
  const goals = [...inOneRun, ...withTime.slice(0, GOALS - inOneRun.length)];
  return open.filter((id) => goals.includes(id));
}

/**
 * What can be done in a run with this plan. In the run of the day every string is there for everybody, so it brings none.
 * And where nothing counts but the cards, she says nothing in her sleep.
 */
export const goalsFor = (profile: Profile, { day, justCards }: Plan): DeedId[] =>
  nextGoals(profile)
    .filter((id) => !day || openedBy(id).strings.length === 0)
    .filter((id) => !justCards || id !== 'sleepTalk');

/** The goals of the run on the table, with those that are done already. Without a run: the goals of the next one. */
export function goalsOf(profile: Profile, run: Run | null): Goal[] {
  const ofThisRun = run && profile.running?.goals;
  return (ofThisRun ?? nextGoals(profile)).map((deed) => goalOf(deed, profile, run));
}

/** Goals for the next run that are reached already: what adds up over all runs goes on growing while it waits for its turn. */
export const fullGoals = (profile: Profile): DeedId[] =>
  goalsOf(profile, null).flatMap(({ deed, have, need }) => (have >= need ? [deed] : []));

function goalOf(deed: DeedId, profile: Profile, run: Run | null): Goal {
  const need = deedKind(deed).goal;
  const isReached = profile.deeds.includes(deed);
  const have = isReached ? need : Math.min(need, progressOf(deed, run, profile));
  return { ...rewardOf(deed), have, need };
}

/** Everything that is done with this run on the table: its goals, and what bad luck has brought. */
export const deedsOf = (run: Run, profile: Profile, goals: readonly DeedId[]): DeedId[] =>
  [...goals, ...SURPRISES].filter((id) => isDone(id, run, profile));

/** Less than half of it is not close. */
const CLOSE = 0.5;

/** The goal that a run came closest to without reaching it, or null if none was close. */
export function nearestGoal(goals: readonly Goal[]): Goal | null {
  const share = ({ have, need }: Goal): number => have / need;
  const missed = goals.filter((goal) => share(goal) < 1 && share(goal) >= CLOSE);
  return missed.sort((a, b) => share(b) - share(a))[0] ?? null;
}
