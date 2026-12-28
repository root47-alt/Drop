/**
 * What there is to find in this edition of the game. In the full game it is everything. In the demo it is what four
 * nights can bring: so its collection can really be filled, and every page of it says how much more the full game has.
 */
import { DEEDS_OF_THE_DEMO, ENDINGS_OF_THE_DEMO, LATER_ISSUES, NIGHTS_OF_THE_DEMO } from './content/demo.ts';
import { DEMO } from './demo.ts';
import { DEED_IDS, type DeedId } from './rules/deeds.ts';
import { ENDING_IDS, type EndingId } from './rules/endings.ts';
import { LAMP_IDS, lampKind, type LampId } from './rules/lamps.ts';
import { NIGHTS } from './rules/night.ts';
import { STRING_IDS, stringKind, type StringId } from './rules/strings.ts';

/** So long is a run here. */
export const NIGHTS_HERE: number = DEMO ? NIGHTS_OF_THE_DEMO : NIGHTS;
/**
 * Nobody wins all seven nights within four. So the demo has nothing that only a winner gets, and does not speak of it:
 * no harder tariffs, no moons for the lamps, no endless nights.
 */
export const CAN_BE_WON = !DEMO;
/** The same string for everybody, every day anew. It goes over the whole week, and sometimes with the hardest tariff. */
export const HAS_STRING_OF_THE_DAY = !DEMO;

/** It is there from the start, or some deed that can be done here brings it. */
const isWithinReach = ({ deed }: { deed?: DeedId }): boolean => !deed || DEEDS_OF_THE_DEMO.includes(deed);

export const DEEDS_HERE: readonly DeedId[] = DEMO ? DEEDS_OF_THE_DEMO : DEED_IDS;
export const LAMPS_HERE: readonly LampId[] = DEMO
  ? LAMP_IDS.filter((id) => isWithinReach(lampKind(id)))
  : LAMP_IDS;
export const STRINGS_HERE: readonly StringId[] = DEMO
  ? STRING_IDS.filter((id) => isWithinReach(stringKind(id)))
  : STRING_IDS;
export const ENDINGS_HERE: readonly EndingId[] = DEMO ? ENDINGS_OF_THE_DEMO : ENDING_IDS;
/** An issue of the Evening Bulb, by the name of its photo. */
export const isPrintedHere = (photo: string): boolean => !DEMO || !LATER_ISSUES.includes(photo);

/** So much more of it the full game has. There, nothing is missing. */
export const MISSING_HERE = {
  lamps: LAMP_IDS.length - LAMPS_HERE.length,
  deeds: DEED_IDS.length - DEEDS_HERE.length,
  endings: ENDING_IDS.length - ENDINGS_HERE.length,
  news: DEMO ? LATER_ISSUES.length : 0,
};
