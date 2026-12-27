/** Keeps the books of a player: what happens in a run, and what is left of it when it is over. */
import { deedsOf } from './deeds.ts';
import { countWaiting, deliveriesAfterRun, type Delivery } from './delivery.ts';
import { endingOf, type EndingId } from './endings.ts';
import { LAMP_IDS, type LampId } from './lamps.ts';
import type { Event, Part, Run } from './model.ts';
import { nearestDeed, type Nearly } from './nearly.ts';
import {
  hardestOpenTariff,
  hasWonWith,
  noOneFooled,
  type Best,
  type Met,
  type Plan,
  type Profile,
  type Running,
} from './profile.ts';

export type RecordName = 'watts' | 'night' | 'streak';

/** The picture in which a run has ended. */
export interface Ended {
  id: EndingId;
  /** This player sees it for the first time. */
  isNew: boolean;
}

/** What the page after a run has to tell. */
export interface News {
  ending: Ended;
  /** New lamps, tricks and strings, and the deeds that have brought them. */
  arrived: Delivery[];
  /** What the next run will bring for sure, because it is earned already. */
  next: Delivery[];
  /** So many things are still to come. */
  waiting: number;
  /** A tariff that has just opened. */
  tariff: number | null;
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
  /** The open deed that this run came closest to. */
  nearly: Nearly | null;
  /** Whose lies ended in a Blackout, and how often. */
  fooled: Record<Part, number>;
}

export const newRunning = (plan: Plan): Running => ({
  plan,
  isPractice: false,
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
    running: { ...newRunning(plan), isPractice },
  };
}

/** Goes on with the notes about a run, or begins them for a run that has none. */
const runningOf = ({ running }: Profile, { start, tariff }: Run): Running =>
  running ?? newRunning({ start, tariff });

// ------------------------------------------------------------------ while a run is running

/** Notes what has just happened. Deeds count at once: nobody loses them by leaving. */
export function keepBooks(before: Profile, run: Run, events: readonly Event[] = []): Profile {
  const profile = structuredClone(before);
  const running = (profile.running = runningOf(profile, run));
  noteThings(profile, running, run);
  noteLiars(running, events);
  // Some deeds count over all runs, so they come last.
  addNew(profile.deeds, deedsOf(run, profile));
  return profile;
}

function noteThings(profile: Profile, running: Running, run: Run): void {
  const lamps = run.sockets.flatMap((lamp) => (lamp ? [lamp.id] : []));
  const stickers = run.pictures.flatMap(({ sticker }) => (sticker ? [sticker] : []));
  running.firsts.push(...own(profile.lamps, lamps));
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

/** Closes the books of a run, and tells what it was worth. What was earned earlier may arrive now. */
export function afterRun(before: Profile, run: Run): { profile: Profile; news: News } {
  const profile = closeBooks(before, run);
  const running = profile.running!;
  const [wasOpen, isOpen] = [before, profile].map(hardestOpenTariff);
  const arrived = deliveriesAfterRun(profile, profile.runs);
  for (const delivery of arrived) receive(profile, delivery);
  const news: News = {
    ending: noteEnding(profile, running, run),
    arrived,
    next: deliveriesAfterRun(profile, profile.runs + 1),
    waiting: countWaiting(profile),
    tariff: isOpen > wasOpen ? isOpen : null,
    isFirstWin: hasWonWith(profile, run.tariff) && !hasWonWith(before, run.tariff),
    records: recordsOf(before, profile),
    firsts: running.firsts,
    moons: LAMP_IDS.filter((id) => (profile.moons[id] ?? 0) > (before.moons[id] ?? 0)),
    isFirstMoon: hasMoons(profile) && !hasMoons(before),
    nearly: nearestDeed(profile, run),
    fooled: running.fooled,
  };
  return { profile: { ...profile, running: run.phase === 'won' ? running : null }, news };
}

/** Whoever comes back to a run that is won already sees the same picture again, and no other. */
function noteEnding({ endings }: Profile, running: Running, run: Run): Ended {
  const isWon = run.phase === 'won';
  if (isWon && running.wonIn) return { id: running.wonIn, isNew: false };
  const id = endingOf(run, endings);
  if (isWon) running.wonIn = id;
  return { id, isNew: addNew(endings, [id]).length > 0 };
}

/** The page after the run shows it, so from now on this player knows it. */
function receive(profile: Profile, { deed, lamps, tricks }: Delivery): void {
  profile.arrived.push(deed);
  see(profile.lamps, lamps);
  see(profile.tricks, tricks);
}

/** Whoever wins and stays up comes here twice: then only the records can still change. */
export function closeBooks(before: Profile, run: Run): Profile {
  const profile = keepBooks(before, run);
  const running = profile.running!;
  noteBest(profile, run);
  noteDay(profile, running, run);
  if (!running.counted) countRun(profile, running, run);
  return profile;
}

function countRun(profile: Profile, running: Running, run: Run): void {
  const { won } = run.stats;
  profile.runs++;
  if (won) {
    profile.wins++;
    profile.best[run.start]![run.tariff].wins++;
    growMoons(profile, run);
  }
  profile.streak = won ? profile.streak + 1 : 0;
  profile.longestStreak = Math.max(profile.longestStreak, profile.streak);
  running.counted = true;
}

/** Every lamp on the string remembers the hardest tariff it has won with. */
function growMoons({ moons }: Profile, { sockets, tariff }: Run): void {
  for (const lamp of sockets) if (lamp) moons[lamp.id] = Math.max(tariff, moons[lamp.id] ?? 0);
}

const hasMoons = ({ moons }: Profile): boolean => Object.keys(moons).length > 0;

function noteBest(profile: Profile, run: Run): void {
  const night = lastNightOf(run);
  const watts = run.stats.bestWatts;
  const byTariff = (profile.best[run.start] ??= {});
  const best: Best = byTariff[run.tariff] ?? { night: 0, watts: 0, wins: 0 };
  byTariff[run.tariff] = {
    ...best,
    night: Math.max(best.night, night),
    watts: Math.max(best.watts, watts),
  };
  profile.bestNight = Math.max(profile.bestNight, night);
  profile.bestWatts = Math.max(profile.bestWatts, watts);
}

/** Only the first try counts. If it was won, the endless nights still belong to it. */
function noteDay(profile: Profile, { plan: { day }, isPractice }: Running, run: Run): void {
  if (!day || isPractice) return;
  profile.days[day] = {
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
