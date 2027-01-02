/**
 * What there is to do. Six goals are open at a time: the first deeds of the list that this player has not done yet,
 * and two of them always add up over all runs. So something comes with every run, also when the others are too hard.
 * They are fixed when a run begins. When it is over, the next ones move up.
 * The reward comes at once: `rangeOf` in profile.ts, and `bringToTheCounter` in shop.ts for the run on the table.
 *
 * Whoever does something before it is on the list has done it early. The list never asks for it any more,
 * and what it brings comes later: one or two things after every run, see `comingNow`.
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

/** With more things than this on their way, two of them come after every run. */
const MANY_WAITING = 10;

/**
 * What was done early and comes after this run. A new string changes a whole run, so nobody waits longer for one than
 * for a lamp. Everything else comes in the order of the list.
 */
export function comingNow({ doneEarly }: Profile): DeedId[] {
  const waiting = DEED_IDS.filter((id) => doneEarly.includes(id));
  const bringsString = (id: DeedId): boolean => openedBy(id).strings.length > 0;
  const inOrder = [...waiting.filter(bringsString), ...waiting.filter((id) => !bringsString(id))];
  return inOrder.slice(0, waiting.length > MANY_WAITING ? 2 : 1);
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

/** Nobody has to do it any more. */
const isBehind = ({ deeds, doneEarly }: Profile, id: DeedId): boolean =>
  deeds.includes(id) || doneEarly.includes(id);

/** What to aim at in the next run, in the order of the list. */
export function nextGoals(profile: Profile): DeedId[] {
  const open = onOffer.filter((id) => !isBehind(profile, id) && !SURPRISES.includes(id));
  const withTime = open.filter(addsUp);
  const inOneRun = open.filter((id) => !addsUp(id)).slice(0, GOALS - Math.min(withTime.length, WITH_TIME));
  const goals = [...inOneRun, ...withTime.slice(0, GOALS - inOneRun.length)];
  return open.filter((id) => goals.includes(id));
}

/**
 * What can be done in a run with this plan. In the run of the day every string is there for everybody, so it brings none.
 * And where nothing counts but the cards, she says nothing in her sleep.
 */
const canBeDoneIn = ({ day, justCards }: Plan, id: DeedId): boolean =>
  !(day && openedBy(id).strings.length) && !(justCards && id === 'sleepTalk');

export const goalsFor = (profile: Profile, plan: Plan): DeedId[] =>
  nextGoals(profile).filter((id) => canBeDoneIn(plan, id));

/** The goals of the run on the table, with those that are done already. Without a run: the goals of the next one. */
export function goalsOf(profile: Profile, run: Run | null): Goal[] {
  const ofThisRun = run && profile.running?.goals;
  return (ofThisRun ?? nextGoals(profile)).map((deed) => goalOf(deed, profile, run));
}

function goalOf(deed: DeedId, profile: Profile, run: Run | null): Goal {
  const need = deedKind(deed).goal;
  const isReached = profile.deeds.includes(deed);
  const have = isReached ? need : Math.min(need, progressOf(deed, run, profile));
  return { ...rewardOf(deed), have, need };
}

/** Everything that is done with this run on the table: its goals, and what bad luck has brought. */
export const deedsOf = (run: Run, profile: Profile, goals: readonly DeedId[]): DeedId[] =>
  [...goals, ...SURPRISES].filter((id) => isDone(id, run, profile));

/** What is done with this run on the table, although it is not on the list yet. */
export const earlyDeedsOf = (run: Run, profile: Profile, plan: Plan): DeedId[] =>
  onOffer.filter((id) => canBeDoneIn(plan, id) && !isBehind(profile, id) && isDone(id, run, profile));

/** Less than half of it is not close. */
const CLOSE = 0.5;

const share = ({ have, need }: Goal): number => have / need;
const isClose = (goal: Goal): boolean => share(goal) >= CLOSE && share(goal) < 1;

/** The goal that a run came closest to without reaching it, or null if none was close. */
export function nearestGoal(goals: readonly Goal[]): Goal | null {
  return goals.filter(isClose).sort((a, b) => share(b) - share(a))[0] ?? null;
}

/** For these deeds somebody collects different things, across all runs. */
const COLLECTING = {
  lamps: ['lampKinds', 'collector'],
  tricks: ['trickKinds'],
  stickers: ['stickerKinds'],
} as const satisfies Record<string, readonly DeedId[]>;

/**
 * The goal on the list that one more thing like this would bring nearer, because this player has never had one.
 * Null as long as the goal is not close: in the beginning nearly everything would help.
 */
export function goalHelpedBy(
  profile: Profile,
  run: Run,
  shelf: keyof typeof COLLECTING,
  id: string,
): Goal | null {
  const owned: readonly string[] = profile[shelf].owned;
  if (owned.includes(id)) return null;
  const deeds: readonly DeedId[] = COLLECTING[shelf];
  return goalsOf(profile, run).find((goal) => deeds.includes(goal.deed) && isClose(goal)) ?? null;
}
