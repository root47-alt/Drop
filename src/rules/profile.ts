/**
 * What a player has earned. It stays when a run is over.
 * A profile is plain data and part of the save file. The rules of a run never look at it:
 * they only get the lamps, tricks and strings that it opens.
 */
import { DEED_IDS, type DeedId } from './deeds.ts';
import { ENDING_IDS, type EndingId } from './endings.ts';
import { HOUSE_RULE_IDS, type HouseRuleId } from './houserules.ts';
import { LAMP_IDS, lampKind, type LampId } from './lamps.ts';
import type { Part } from './model.ts';
import { STICKER_IDS, type StickerId } from './stickers.ts';
import { STRING_IDS, stringKind, type StringId } from './strings.ts';
import { HARDEST_TARIFF } from './tariffs.ts';
import { TRICK_IDS, trickKind, type TrickId } from './tricks.ts';

/** Which things a player has met so far: on Watt's counter, and in their own hands. */
export interface Met<Id> {
  seen: Id[];
  owned: Id[];
}

/** The best that was done with one string on one tariff. */
export interface Best {
  /** The last night somebody got to, counted from 1. */
  night: number;
  watts: number;
  wins: number;
}

/** The first try at the run of a day. */
export type DayResult = Omit<Best, 'wins'> & { won: boolean };

/** What a player has chosen before a run. */
export interface Plan {
  start: StringId;
  tariff: number;
  /** For the run of the day: which day, as 2026-12-27. */
  day?: string;
  /** No scenes, no ending and no last night. */
  justCards?: boolean;
}

/** The run on the table, as far as the rules do not know about it. */
export interface Running {
  plan: Plan;
  /** One more try at the run of a day. Only the first one counts. */
  isPractice: boolean;
  /** What can be done in this run, see goals.ts. */
  goals: DeedId[];
  /** What it has brought so far. */
  done: DeedId[];
  /** What was done early and has come with this run. It stands in `done` as well. */
  early: DeedId[];
  /** Lamps that hang on this player's string for the first time. */
  firsts: LampId[];
  /** Whose lies ended in a Blackout, and how often. */
  fooled: Record<Part, number>;
  /** It was won and stands in the books. What comes now is only for the records. */
  counted: boolean;
  /** The lamps that hung on the string when the week was won. */
  wonWith?: LampId[];
  /** The picture it was won in. */
  wonIn?: EndingId;
}

export interface Profile {
  version: 1;
  /** Everything this player has done. Every deed has brought a lamp, a trick or a string. */
  deeds: DeedId[];
  /** Done before they were on the list, in the order of the list. What they bring still has to come. */
  doneEarly: DeedId[];
  best: Partial<Record<StringId, Record<number, Best>>>;
  runs: number;
  wins: number;
  /** Runs won in a row, now and at best. */
  streak: number;
  longestStreak: number;
  bestWatts: number;
  bestNight: number;
  /** How often she has fallen asleep on your table. */
  nightsWon: number;
  lamps: Met<LampId>;
  /** Lamps that have shone on the wall of the collection already. The others light up at the next visit. */
  admired: LampId[];
  /** A moon for every lamp that has won a run. The number is the hardest tariff it has won with. */
  moons: Partial<Record<LampId, number>>;
  tricks: Met<TrickId>;
  stickers: Met<StickerId>;
  /** House rules this player has lived through. */
  houseRules: HouseRuleId[];
  days: Record<string, DayResult>;
  /** What she has said in her sleep: the ids of the sentences. */
  mumbles: string[];
  /** The pictures in which runs of this player have ended. */
  endings: EndingId[];
  /** Pictures that some run has earned while another one went first. They still have to come. */
  earned: EndingId[];
  /** Somebody who loses no night of a week may skip a tariff: up to this one they are open. */
  skippedTo: number;
  /** What was played last, or the tariff that it has just opened. The start page offers it. */
  plan: Plan;
  running: Running | null;
}

export const FIRST_PLAN: Plan = { start: 'leftovers', tariff: 1 };

const nothingMet = <Id>(): Met<Id> => ({ seen: [], owned: [] });

export const newProfile = (): Profile => ({
  version: 1,
  deeds: [],
  doneEarly: [],
  best: {},
  runs: 0,
  wins: 0,
  streak: 0,
  longestStreak: 0,
  bestWatts: 0,
  bestNight: 0,
  nightsWon: 0,
  lamps: nothingMet(),
  admired: [],
  moons: {},
  tricks: nothingMet(),
  stickers: nothingMet(),
  houseRules: [],
  days: {},
  mumbles: [],
  endings: [],
  earned: [],
  skippedTo: 1,
  plan: FIRST_PLAN,
  running: null,
});

/** Makes a whole profile of whatever a save file holds: older ones lack fields, and names may have left the game since. */
export function completeProfile(saved: Partial<Profile> = {}): Profile {
  const all = { ...newProfile(), ...saved };
  const known = <Id extends string>(ids: readonly Id[], from: readonly Id[] = []): Id[] =>
    ids.filter((id) => from.includes(id));
  const met = <Id extends string>(ids: readonly Id[], from: Met<Id>): Met<Id> => ({
    seen: known(ids, from.seen),
    owned: known(ids, from.owned),
  });
  return {
    ...all,
    deeds: known(DEED_IDS, all.deeds),
    doneEarly: known(DEED_IDS, all.doneEarly).filter((id) => !all.deeds.includes(id)),
    lamps: met(LAMP_IDS, all.lamps),
    admired: known(LAMP_IDS, all.admired),
    moons: Object.fromEntries(
      known(LAMP_IDS, Object.keys(all.moons) as LampId[]).map((id) => [id, all.moons[id]]),
    ),
    tricks: met(TRICK_IDS, all.tricks),
    stickers: met(STICKER_IDS, all.stickers),
    houseRules: known(HOUSE_RULE_IDS, all.houseRules),
    endings: known(ENDING_IDS, all.endings),
    earned: known(ENDING_IDS, all.earned),
    plan: STRING_IDS.includes(all.plan.start) ? all.plan : FIRST_PLAN,
    running: all.running && completeRunning(all.running),
  };
}

/** The notes about a run, in their old order. What older ones lack begins with the next card, see books.ts. */
export function completeRunning(saved: Running): Running {
  const running = { ...saved };
  const isDeed = (id: DeedId): boolean => DEED_IDS.includes(id);
  if (running.goals) running.goals = running.goals.filter(isDeed);
  if (running.done) running.done = running.done.filter(isDeed);
  if (running.early) running.early = running.early.filter(isDeed);
  if (running.firsts) running.firsts = running.firsts.filter((id) => LAMP_IDS.includes(id));
  if (running.wonWith) running.wonWith = running.wonWith.filter((id) => LAMP_IDS.includes(id));
  if (running.wonIn && !ENDING_IDS.includes(running.wonIn)) delete running.wonIn;
  return running;
}

// ------------------------------------------------------------------ what is there for this player

export interface Range {
  lamps: LampId[];
  tricks: TrickId[];
  strings: StringId[];
}

/** Everything that needs no deed, and everything whose deed is done. */
export const rangeOf = ({ deeds }: Profile): Range => rangeWhere(({ deed }) => !deed || deeds.includes(deed));

/** What one deed brings into the game. */
export const openedBy = (id: DeedId): Range => rangeWhere(({ deed }) => deed === id);

function rangeWhere(isThere: (kind: { deed?: DeedId }) => boolean): Range {
  return {
    lamps: LAMP_IDS.filter((id) => isThere(lampKind(id))),
    tricks: TRICK_IDS.filter((id) => isThere(trickKind(id))),
    strings: STRING_IDS.filter((id) => isThere(stringKind(id))),
  };
}

/** "Just cards" opens with the first week that is won: whoever wants to see how it ends has seen it then. */
export const mayPlayJustCards = ({ wins }: Profile): boolean => wins > 0;

/** With whatever string. */
export const hasWonWith = ({ best }: Profile, tariff: number): boolean =>
  Object.values(best).some((byTariff) => byTariff[tariff]?.wins);

/** A tariff is open as soon as a run was won on the one before it. Whoever lost no night of that run may skip one. */
export function hardestOpenTariff(profile: Profile): number {
  let tariff = HARDEST_TARIFF;
  while (tariff > profile.skippedTo && !hasWonWith(profile, tariff - 1)) tariff--;
  return tariff;
}

/** The best with this string, whatever the tariff: wins on hard tariffs count most, then nights, then watts. */
export function bestWith(profile: Profile, start: StringId): (Best & { tariff: number }) | null {
  const results = Object.entries(profile.best[start] ?? {}).map(([tariff, best]) => ({
    ...best,
    tariff: Number(tariff),
  }));
  results.sort(
    (a, b) =>
      Number(b.wins > 0) - Number(a.wins > 0) ||
      (a.wins ? b.tariff - a.tariff : 0) ||
      b.night - a.night ||
      b.watts - a.watts,
  );
  return results[0] ?? null;
}

/** The last night that this player has reached with this string, on whatever tariff. 0: it was never lit. */
export const farthestWith = ({ best }: Profile, start: StringId): number =>
  Math.max(0, ...Object.values(best[start] ?? {}).map(({ night }) => night));

/** Lamps that this player has got since the last visit to the collection. */
export const newOnTheWall = ({ lamps, admired }: Profile): LampId[] =>
  lamps.owned.filter((id) => !admired.includes(id));

/** Who has never finished a run gets no questions before the first one. A run that waits for its next night has shown them everything already. */
export const isNewcomer = ({ runs, bestNight }: Profile): boolean => runs === 0 && bestNight === 0;

export const noOneFooled = (): Record<Part, number> => ({ mouth: 0, eyes: 0, antennae: 0, wings: 0 });
