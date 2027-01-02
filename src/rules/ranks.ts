/**
 * "Just cards" has no endings. Instead every run gets a name for how far it came: what all that light was enough for.
 * It stands as a stamp on the electricity bill, below "You lit up".
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';

export interface Rank {
  /** From this night on, counted from 1. */
  from: number;
  name: T;
}

/**
 * Robots who read her well usually end between night 7 and 11, and one in ten sees night 13. After that she can take so
 * much more every night (`limitOf` in night.ts) that it takes a string on which everything fits together.
 */
export const RANKS: readonly Rank[] = [
  { from: 1, name: t('ONE ROOM', 'UN CUARTO') },
  { from: 3, name: t('THE HALLWAY', 'EL PASILLO') },
  { from: 5, name: t('THE WHOLE FLOOR', 'TODO EL PISO') },
  { from: 7, name: t('THE WHOLE BUILDING', 'TODO EL EDIFICIO') },
  { from: 9, name: t('THE WHOLE STREET', 'TODA LA CALLE') },
  { from: 11, name: t('THE WHOLE CITY', 'TODA LA CIUDAD') },
  { from: 13, name: t('THE WHOLE COUNTRY', 'TODO EL PAÍS') },
  { from: 15, name: t('THE DARK SIDE OF THE MOON', 'LA CARA OCULTA DE LA LUNA') },
  { from: 17, name: t('THE SUN', 'EL SOL') },
];

/** The rank that begins with this night, if one does. */
export const rankFrom = (night: number): Rank | undefined => RANKS.find(({ from }) => from === night);

/** For a run that ended in this night. */
export const rankOf = (night: number): Rank => RANKS.findLast(({ from }) => from <= night) ?? RANKS[0];

/** What a better run would light up, or null: there is nothing bigger than the sun. */
export const nextRank = (night: number): Rank | null => RANKS.find(({ from }) => from > night) ?? null;
