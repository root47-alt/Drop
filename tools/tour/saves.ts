/** What the visitors of the tour have done before: save files, made of the lists of the rules. */
import { LESSONS } from '../../src/content/lessons.ts';
import { MUMBLES } from '../../src/content/mumbles.ts';
import { VISITS } from '../../src/content/visits.ts';
import { beginRun } from '../../src/rules/books.ts';
import { DEED_IDS } from '../../src/rules/deeds.ts';
import { ENDING_IDS } from '../../src/rules/endings.ts';
import { HOUSE_RULE_IDS } from '../../src/rules/houserules.ts';
import { LAMP_IDS } from '../../src/rules/lamps.ts';
import { FIRST_PLAN, newProfile, type Met, type Profile } from '../../src/rules/profile.ts';
import { newRun } from '../../src/rules/run.ts';
import { STICKER_IDS } from '../../src/rules/stickers.ts';
import { TRICK_IDS } from '../../src/rules/tricks.ts';
import type { SaveData } from '../../src/savefile.ts';

/** Not everything: what is still missing looks different, and that has to be seen as well. */
const most = <Thing>(list: readonly Thing[]): Thing[] => list.filter((_, nth) => nth % 4 !== 3);
const met = <Id>(ids: readonly Id[]): Met<Id> => ({ seen: most(ids), owned: most(most(ids)) });

const PROFILE: Profile = {
  ...newProfile(),
  runs: 24,
  wins: 9,
  streak: 2,
  longestStreak: 3,
  bestWatts: 104_448,
  bestNight: 7,
  nightsWon: 80,
  best: { leftovers: { 1: { night: 7, watts: 104_448, wins: 6 }, 2: { night: 7, watts: 61_200, wins: 3 } } },
  deeds: most(DEED_IDS),
  lamps: met(LAMP_IDS),
  admired: most(LAMP_IDS),
  moons: Object.fromEntries(most(most(LAMP_IDS)).map((id, nth) => [id, 1 + (nth % 3)])),
  tricks: met(TRICK_IDS),
  stickers: met(STICKER_IDS),
  houseRules: most(HOUSE_RULE_IDS),
  mumbles: most(MUMBLES).map(({ id }) => id),
  endings: most(ENDING_IDS),
};

/** The scenes and the lessons come only once, and they have a stop of their own. */
const taught = [
  ...VISITS.map((_, night) => `visit.${night}`),
  ...Object.keys(LESSONS).map((lesson) => `lesson.${lesson}`),
];

export const PLAYED_A_LOT: Partial<SaveData> = { v: 1, profile: PROFILE, taught };

export const WITH_A_RUN: Partial<SaveData> = {
  ...PLAYED_A_LOT,
  table: newRun(8),
  profile: beginRun(PROFILE, FIRST_PLAN),
};
