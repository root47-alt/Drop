/**
 * Everything is open: for the people at Steam who check the game before it is sold, and for whoever wants to see the last nights at once.
 * With the launch option --all-nights (in a browser: ?all) the title goes on with a run on its fifth night, with eight strong lamps.
 * Every string, every tariff and every page of the collection is open. Nothing of it is saved, and Steam hears of no achievement,
 * so the player's own save stays as it was.
 */
import { READY_MADE } from './art/readymouths.ts';
import { MUMBLES } from './content/mumbles.ts';
import { t } from './content/t.ts';
import { DEMO } from './demo.ts';
import { DEED_IDS } from './rules/deeds.ts';
import { ENDING_IDS } from './rules/endings.ts';
import { HOUSE_RULE_IDS } from './rules/houserules.ts';
import { LAMP_IDS, type LampId } from './rules/lamps.ts';
import type { Run } from './rules/model.ts';
import { LIMITS, NIGHTS, startNight } from './rules/night.ts';
import { FIRST_PLAN, newProfile, type Best, type Profile } from './rules/profile.ts';
import { newRun } from './rules/run.ts';
import { newLamp } from './rules/shop.ts';
import { STICKER_IDS } from './rules/stickers.ts';
import { HARDEST_TARIFF } from './rules/tariffs.ts';
import { TRICK_IDS } from './rules/tricks.ts';
import type { SaveData } from './savefile.ts';
import { ISSUES, markOf } from './table/issues.ts';

const address = new URLSearchParams(globalThis.location?.search);

/** The demo has no such door. */
export const ALL_NIGHTS = !DEMO && address.has('all');

/** On a paper that sticks to the title. */
export const NOTHING_IS_SAVED = t(
  'Everything is open. Nothing is saved.',
  'Todo está abierto. Nada se guarda.',
);

/** What takes the place of the player's own things in the save. The settings stay theirs. */
export const everythingOpen = (): Pick<SaveData, 'profile' | 'table' | 'mouths' | 'worn' | 'taught'> => ({
  profile: everythingDone(),
  table: runOnTheFifthNight(),
  mouths: READY_MADE.slice(0, 3),
  worn: null,
  taught: [...FIRST_FOUR_SCENES, ...ISSUES.map(markOf)],
});

/** How she arrives on the nights before the run that waits (table/visit.ts). The other three scenes are still to come. */
const FIRST_FOUR_SCENES = [0, 1, 2, 3].map((night) => `visit.${night}`);

/** Eight lamps that are strong together. With them, whoever reads the notebook wins the last three nights. */
const STRONG: readonly LampId[] = ['prism', 'cuckoo', 'kisses', 'mirror', 'cat', 'toast', 'dice', 'heart'];
const SEED = 5;

function runOnTheFifthNight(): Run {
  const run = newRun(SEED);
  run.night = 4;
  run.sockets = STRONG.map(newLamp);
  run.tricks = ['magnifier', 'flashlight', 'letter'];
  run.dust = 25;
  startNight({ run, tell: () => {} });
  return run;
}

function everythingDone(): Profile {
  const all = <Id>(ids: readonly Id[]): { seen: Id[]; owned: Id[] } => ({ seen: [...ids], owned: [...ids] });
  const { start } = FIRST_PLAN;
  return {
    ...newProfile(),
    deeds: [...DEED_IDS],
    best: { [start]: wonWithEveryTariff() },
    runs: HARDEST_TARIFF,
    wins: HARDEST_TARIFF,
    bestNight: NIGHTS,
    bestWatts: LIMITS.at(-1)!,
    nightsWon: HARDEST_TARIFF * NIGHTS,
    lamps: all(LAMP_IDS),
    admired: [...LAMP_IDS],
    tricks: all(TRICK_IDS),
    stickers: all(STICKER_IDS),
    houseRules: [...HOUSE_RULE_IDS],
    mumbles: MUMBLES.map(({ id }) => id),
    endings: ENDING_IDS.filter((id) => id !== STILL_TO_COME),
  };
}

/** A won tariff opens the next one. */
function wonWithEveryTariff(): Record<number, Best> {
  const best: Best = { night: NIGHTS, watts: LIMITS.at(-1)!, wins: 1 };
  return Object.fromEntries(Array.from({ length: HARDEST_TARIFF }, (_, nth) => [nth + 1, best]));
}

/** The picture for a run that is won with eight lamps. So the one that waits ends as every player's run does: with a new picture. */
const STILL_TO_COME = 'wrapped';
