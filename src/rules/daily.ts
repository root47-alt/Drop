/**
 * Tonight's string: one run a day, the same for everybody.
 * No server is needed for it. The date alone decides the string, the tariff and every card.
 */
import { randomFrom, rollBelow, shuffle } from './random.ts';
import { STRING_IDS, type StringId } from './strings.ts';
import { HARDEST_TARIFF } from './tariffs.ts';

export interface Daily {
  /** The date where the player is, as 2026-12-27. */
  day: string;
  seed: number;
  start: StringId;
  tariff: number;
  fullMoon: boolean;
}

/** It starts gently and gets harder toward the weekend. Sunday stands first, as it does in every calendar of a computer. */
const TARIFF_OF_WEEKDAY = [7, 1, 2, 3, 4, 5, 6];

const DAY = 24 * 60 * 60 * 1000;
/** From one full moon to the next, and one of them. */
const MONTH_OF_THE_MOON = 29.530588853 * DAY;
const A_FULL_MOON = Date.UTC(2026, 11, 24, 1, 28);

const twoDigits = (value: number): string => String(value).padStart(2, '0');

export const dayOf = (now: Date): string =>
  `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;

export function dailyOf(day: string): Daily {
  const midnight = Date.parse(`${day}T00:00:00Z`);
  const number = midnight / DAY;
  const weekday = new Date(midnight).getUTCDay();
  const fullMoon = isFullMoon(midnight);
  return {
    day,
    seed: rollBelow(randomFrom(number), 2 ** 31),
    start: stringsOfTheWeek(number - weekday)[weekday],
    tariff: fullMoon ? HARDEST_TARIFF : TARIFF_OF_WEEKDAY[weekday],
    fullMoon,
  };
}

/** Seven strings and seven days: every string comes once a week, every week in another order. */
const stringsOfTheWeek = (sunday: number): StringId[] => shuffle(randomFrom(sunday), [...STRING_IDS]);

/** The moon is full at some moment of this day. */
function isFullMoon(midnight: number): boolean {
  const moons = (time: number): number => Math.floor((time - A_FULL_MOON) / MONTH_OF_THE_MOON);
  return moons(midnight + DAY - 1) > moons(midnight - 1);
}

/** Days in a row with a run, until today. Today may still be to come. */
export function daysInARow(played: Readonly<Record<string, unknown>>, today: string): number {
  const before = (day: string): string => new Date(Date.parse(day) - DAY).toISOString().slice(0, 10);
  let count = 0;
  let day = played[today] ? today : before(today);
  while (played[day]) {
    count++;
    day = before(day);
  }
  return count;
}
