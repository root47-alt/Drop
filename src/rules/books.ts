/** Keeps the books of a player: what happens in a run, and what is left of it when it is over. */
import type { DeedId } from './deeds.ts';
import { alsoEarnedBy, endingOf, type EndingId } from './endings.ts';
import {
  comingNow,
  deedsOf,
  earlyDeedsOf,
  goalsFor,
  goalsOf,
  nearestGoal,
  rewardOf,
  type Goal,
  type Reward,
} from './goals.ts';
import { LAMP_IDS, type LampId } from './lamps.ts';
import type { Event, Part, Run } from './model.ts';
import {
  hardestOpenTariff,
  hasWonWith,
  mayPlayJustCards,
  noOneFooled,
  openedBy,
  type Best,
  type Met,
  type Plan,
  type Profile,
  type Running,
} from './profile.ts';

import { HARDEST_TARIFF } from './tariffs.ts';

export type RecordName = 'watts' | 'night' | 'streak';

/** The picture in which a run has ended. */
export interface Ended {
  id: EndingId;
  /** This player sees it for the first time. */
  isNew: boolean;
  /** The run was won before. Somebody only comes back to its bill. */
  isBack?: true;
}

/** A goal for the next run. */
export interface NextGoal extends Goal {
  /** It has just moved up, because another one is done. */
  isNew: boolean;
}

/** Something that has come into the game with a run. */
export interface Arrived extends Reward {
  /** It was done before it was on the list, in this run or in an earlier one. */
  isEarly: boolean;
}

/** What the page after a run has to tell. */
export interface News {
  /** Null: where nothing counts but the cards, there are no endings. */
  ending: Ended | null;
  /** What this run has brought: the deeds in the order in which they were done, each with its lamp, trick or string. */
  arrived: Arrived[];
  /** So much more was done before it was on the list. It comes with the next runs. */
  waiting: number;
  /** What there is to do from now on. */
  goals: NextGoal[];
  /** The goal that this run came closest to without reaching it, or null if none was close. */
  nearly: Goal | null;
  /** Tariffs that have just opened: one, or two after a week without a lost night. */
  tariffs: number[];
  /** From now on this player may play just cards. */
  opensJustCards: boolean;
  /** The first run that this player has won with its tariff. */
  isFirstWin: boolean;
  /** Records of this player that fell in this run. */
  records: RecordName[];
  /** Lamps that hung on this player's string for the first time. */
  firsts: LampId[];
  /** Lamps that have won with a harder tariff than ever before: their moon grows. */
  moons: LampId[];
  /** Nobody has told this player yet what they are. */
  isFirstMoon: boolean;
  /** Whose lies ended in a Blackout, and how often. */
  fooled: Record<Part, number>;
}

const newRunning = (plan: Plan, goals: DeedId[]): Running => ({
  plan,
  isPractice: false,
  goals,
  done: [],
  early: [],
  firsts: [],
  fooled: noOneFooled(),
  counted: false,
});

/** A new run begins. The run of the day is no choice, so the start page does not remember it. */
export function beginRun(profile: Profile, plan: Plan): Profile {
  const isPractice = !!plan.day && !!profile.days[plan.day];
  return {
    ...profile,
    plan: plan.day ? profile.plan : plan,
    running: { ...newRunning(plan, goalsFor(profile, plan)), isPractice },
  };
}

/** Goes on with the notes about a run. For a run that has none, or older ones, whatever is missing begins here. */
function runningOf(profile: Profile, { start, tariff, justCards }: Run): Running {
  const plan = profile.running?.plan ?? { start, tariff, justCards };
  return { ...newRunning(plan, goalsFor(profile, plan)), ...profile.running };
}

// ------------------------------------------------------------------ while a run is running

/** Notes what has just happened. Deeds count at once, and so does what they bring: nobody loses it by leaving. */
export function keepBooks(before: Profile, run: Run, events: readonly Event[] = []): Profile {
  const profile = structuredClone(before);
  const running = (profile.running = runningOf(profile, run));
  if (events.some(({ type }) => type === 'won')) running.wonWith = lampsOf(run);
  noteThings(profile, running, run);
  noteLiars(running, events);
  profile.nightsWon += events.filter(({ type }) => type === 'she flops').length;
  // Some deeds count over all runs, so they come last.
  noteDeeds(profile, running, deedsOf(run, profile, running.goals));
  addNew(profile.doneEarly, earlyDeedsOf(run, profile, running.plan));
  return profile;
}

/** What a deed has brought is shown at once, so from now on this player knows it. */
function noteDeeds(profile: Profile, running: Running, deeds: readonly DeedId[]): void {
  const done = addNew(profile.deeds, deeds);
  running.done.push(...done);
  for (const { lamps, tricks } of done.map(openedBy)) {
    see(profile.lamps, lamps);
    see(profile.tricks, tricks);
  }
}

/** What was done between two states of the same books, in the order in which it happened. */
export const doneSince = (before: Profile, { deeds }: Profile): DeedId[] => deeds.slice(before.deeds.length);

const lampsOf = ({ sockets }: Run): LampId[] => sockets.flatMap((lamp) => (lamp ? [lamp.id] : []));

function noteThings(profile: Profile, running: Running, run: Run): void {
  const stickers = run.pictures.flatMap(({ sticker }) => (sticker ? [sticker] : []));
  running.firsts.push(...own(profile.lamps, lampsOf(run)));
  own(profile.tricks, run.tricks);
  own(profile.stickers, stickers);
  if (run.shop) {
    const { lamps: forSale, trick, sticker } = run.shop;
    see(
      profile.lamps,
      forSale.filter((id) => id !== null),
    );
    see(profile.tricks, trick ? [trick] : []);
    see(profile.stickers, sticker ? [sticker] : []);
  }
  addNew(profile.houseRules, run.tonight);
}

/** Adds what is not in the list yet, and returns it. */
function addNew<Id>(list: Id[], ids: readonly Id[]): Id[] {
  const fresh = [...new Set(ids)].filter((id) => !list.includes(id));
  list.push(...fresh);
  return fresh;
}

const see = <Id>({ seen }: Met<Id>, ids: readonly Id[]): Id[] => addNew(seen, ids);

function own<Id>(met: Met<Id>, ids: readonly Id[]): Id[] {
  see(met, ids);
  return addNew(met.owned, ids);
}

/** You took the Blackout: whoever pointed at another card has fooled you. */
function noteLiars({ fooled }: Running, events: readonly Event[]): void {
  for (const event of events) {
    if (event.type !== 'reveal' || !event.blackouts.includes(event.card)) continue;
    for (const { part, lie } of event.claims) if (lie) fooled[part]++;
  }
}

/** She has said something in her sleep. The collection keeps it. */
export const hearMumble = (profile: Profile, id: string): Profile =>
  profile.mumbles.includes(id) ? profile : { ...profile, mumbles: [...profile.mumbles, id] };

// ------------------------------------------------------------------ when it is over

/** The night it ended in, counted from 1. */
export const lastNightOf = (run: Run): number => run.night + 1;

/** Whoever goes to bed before the second night has not played: no statistics, no ending. Only what was done in it stays. */
export const counts = ({ gaveUp, night }: Run): boolean => !gaveUp || night > 0;

/** Closes the books of a run, and tells what it was worth. */
export function afterRun(before: Profile, run: Run): { profile: Profile; news: News } {
  const profile = closeBooks(before, run);
  const running = profile.running!;
  const [wasOpen, isOpen] = [before, profile].map(hardestOpenTariff);
  const news: News = {
    ending: run.justCards ? null : noteEnding(profile, running, run),
    arrived: running.done.map((deed) => ({ ...rewardOf(deed), isEarly: running.early.includes(deed) })),
    waiting: profile.doneEarly.length,
    goals: goalsOf(profile, null).map((goal) => ({ ...goal, isNew: !running.goals.includes(goal.deed) })),
    nearly: nearestGoal(goalsOf(profile, run)),
    tariffs: Array.from({ length: isOpen - wasOpen }, (_, nth) => wasOpen + 1 + nth),
    opensJustCards: mayPlayJustCards(profile) && !mayPlayJustCards(before),
    isFirstWin: hasWonWith(profile, run.tariff) && !hasWonWith(before, run.tariff),
    records: recordsOf(before, profile),
    firsts: running.firsts,
    moons: LAMP_IDS.filter((id) => (profile.moons[id] ?? 0) > (before.moons[id] ?? 0)),
    isFirstMoon: hasMoons(profile) && !hasMoons(before),
    fooled: running.fooled,
  };
  return { profile: { ...profile, running: run.phase === 'won' ? running : null }, news };
}

/**
 * One picture for every run. What else it has earned waits for another run.
 * Whoever comes back to a run that is won already sees the same picture again, and no other.
 */
function noteEnding(profile: Profile, running: Running, run: Run): Ended {
  const isWon = run.phase === 'won';
  if (isWon && running.wonIn) return { id: running.wonIn, isNew: false, isBack: true };
  const id = endingOf(run, profile);
  const isNew = addNew(profile.endings, [id]).length > 0;
  addNew(profile.earned, alsoEarnedBy(run, profile.endings));
  profile.earned = profile.earned.filter((other) => other !== id);
  if (isWon) running.wonIn = id;
  return { id, isNew };
}

/** Whoever wins and stays up comes here twice: then only the records can still change. */
export function closeBooks(before: Profile, run: Run): Profile {
  const profile = keepBooks(before, run);
  const running = profile.running!;
  const { plan, isPractice } = running;
  if (isPractice) return profile;
  if (plan.day) noteDay(profile, plan.day, run);
  if (!counts(run)) return profile;
  noteRecords(profile, run);
  // The run of the day is a world of its own: it opens no tariff, and the start page knows nothing of it.
  if (!plan.day) {
    noteBest(profile, run, !running.counted);
    openTariffs(before, profile, run);
  }
  if (running.counted) return profile;
  countRun(profile, run, running.wonWith);
  bringWhatWaits(profile, running);
  running.counted = true;
  return profile;
}

/** Some of what was done early comes now, and never all at once: so the next run leaves something as well. */
function bringWhatWaits(profile: Profile, running: Running): void {
  const isNext = new Set(comingNow(profile));
  profile.doneEarly = profile.doneEarly.filter((id) => !isNext.has(id));
  running.early.push(...isNext);
  noteDeeds(profile, running, [...isNext]);
}

/** `wonWith`: the lamps that hung there when the week was won. In "Just cards" some of them may be sold since then. */
function countRun(profile: Profile, run: Run, wonWith = lampsOf(run)): void {
  const { won } = run.stats;
  profile.runs++;
  if (won) {
    profile.wins++;
    growMoons(profile, wonWith, run.tariff);
  }
  profile.streak = won ? profile.streak + 1 : 0;
  profile.longestStreak = Math.max(profile.longestStreak, profile.streak);
}

/** Every lamp on the string remembers the hardest tariff it has won with. */
function growMoons({ moons }: Profile, lamps: readonly LampId[], tariff: number): void {
  for (const id of lamps) moons[id] = Math.max(tariff, moons[id] ?? 0);
}

const hasMoons = ({ moons }: Profile): boolean => Object.keys(moons).length > 0;

function noteRecords(profile: Profile, run: Run): void {
  profile.bestNight = Math.max(profile.bestNight, lastNightOf(run));
  profile.bestWatts = Math.max(profile.bestWatts, run.stats.bestWatts);
}

/** The best with this string on this tariff. A win counts only once, however long the winner stays up. */
function noteBest({ best }: Profile, run: Run, isFirstTime: boolean): void {
  const byTariff = (best[run.start] ??= {});
  const { night, watts, wins }: Best = byTariff[run.tariff] ?? { night: 0, watts: 0, wins: 0 };
  byTariff[run.tariff] = {
    night: Math.max(night, lastNightOf(run)),
    watts: Math.max(watts, run.stats.bestWatts),
    wins: wins + (run.stats.won && isFirstTime ? 1 : 0),
  };
}

/** The start page offers the next tariff as soon as it is open. Nobody has to take it. */
function openTariffs(before: Profile, profile: Profile, { tariff, stats }: Run): void {
  const twoFurther = Math.min(tariff + 2, HARDEST_TARIFF);
  if (stats.flawless) profile.skippedTo = Math.max(profile.skippedTo, twoFurther);
  const next = hardestOpenTariff(before) + 1;
  if (hardestOpenTariff(profile) >= next) profile.plan = { ...profile.plan, tariff: next };
}

/** Only the first try counts, also if it was given up at once. If it was won, the endless nights still belong to it. */
function noteDay({ days }: Profile, day: string, run: Run): void {
  days[day] = {
    night: lastNightOf(run),
    watts: run.stats.bestWatts,
    won: run.stats.won,
  };
}

/** On the very first run everything would be a record, so nothing is. */
function recordsOf(before: Profile, after: Profile): RecordName[] {
  if (!before.runs) return [];
  const records: RecordName[] = [];
  if (after.bestWatts > before.bestWatts) records.push('watts');
  if (after.bestNight > before.bestNight) records.push('night');
  if (after.longestStreak > before.longestStreak && after.streak > 1) records.push('streak');
  return records;
}
