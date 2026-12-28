/**
 * The nights: what she has trained with by day, what is left of it, and the first thing she says.
 *
 * `training` stands on Watt's paper for tomorrow, and on the card of the very first night. "She trained with:" comes
 * before it (shop.ts).
 * `arrival` stands on the card at the table: the traces of the training. The narrator, dry. She sits right behind the
 * card and looks the same every night, so it tells what one hears, smells or finds in the kitchen, never what is new on
 * her. In the week it does not say how or when she comes in either: the first time a scene has just shown that
 * (visits.ts), and it is always 3:04.
 * `hello` is her first line of the night, unless there was a scene. She beams, whatever has happened.
 *
 * Every night has several versions. The very first run of a player gets the first one of each, and after that nothing
 * comes back before the others have been told (src/table/freshnights.ts).
 */
import { t } from './t.ts';
import type { T } from '../engine/i18n.ts';
import type { Run } from '../rules/model.ts';
import { WEEK } from './nights/week.ts';

export interface NightText {
  training: T;
  arrival: T;
  /** If the line on the card is about something that one can hear, one hears it a moment later. */
  sound?: 'thunder' | 'humming';
  hello: T;
}

/** After the week it is always the sun. One version after the other. */
export const ENDLESS: readonly NightText[] = [
  {
    training: t('The sun. She squints.', 'El sol. Entrecierra los ojos.'),
    arrival: t('She sits down next to the chair, then on it.', 'Se sienta junto a la silla y luego en ella.'),
    hello: t(
      'Mommy trained with the sun.~ Why are you GREEN?',
      'Mami entrenó con el sol.~ ¿Por qué te ves VERDE?',
    ),
  },
  {
    training: t('The sun again. They have an understanding.', 'Otra vez el sol. Ya se entienden.'),
    arrival: t('She says she has a tan now. On the inside.', 'Dice que ya se bronceó. Por dentro.'),
    hello: t('The sun goes down when it sees MOMMY.~', 'El sol se esconde cuando ve a MAMI.~'),
  },
  {
    training: t('The sun, once around. She flew after it.', 'El sol, la vuelta completa. Lo siguió volando.'),
    arrival: t(
      'There is sand in her sleeves, from somewhere nice.',
      'Trae arena en las mangas, de algún lugar bonito.',
    ),
    hello: t(
      'Mommy followed it all the way around. Same SUN.',
      'Mami lo siguió la vuelta entera. Era el mismo SOL.',
    ),
  },
  {
    training: t('The sun, through a magnifying glass.', 'El sol, con lupa.'),
    arrival: t(
      'Her shopping list has a small round hole in it.',
      'Su lista de compras tiene un agujerito redondo.',
    ),
    hello: t(
      "Don't stand too close to Mommy.~ She still GLOWS.",
      'No te acerques mucho a Mami.~ Todavía ALUMBRA.',
    ),
  },
  {
    training: t(
      'Two suns. She will not say where the other one is from.',
      'Dos soles. No dice de dónde sacó el otro.',
    ),
    arrival: t('She has two shadows. They do not get along.', 'Tiene dos sombras. No se llevan bien.'),
    hello: t("Don't ask Mommy about the second SUN.~", 'A Mami no le preguntes por el segundo SOL.~'),
  },
];

/** Seeds are whole numbers below this one. */
const SEEDS = 2 ** 31;

/**
 * Which night: the `night` of a run from 0 on, and whether she comes for it `again` because she stayed awake.
 * With enough spare fuses she does so more than once, and only the number of `rounds` so far tells it.
 */
interface WhichNight extends Pick<Run, 'seed' | 'night' | 'again'> {
  stats?: Pick<Run['stats'], 'rounds'>;
}

/** Each time she comes for the same night she has trained with something else. Two rounds or more lie between any two times. */
const timesBefore = ({ again, stats }: WhichNight, versions: number): number =>
  again ? 1 + (Math.floor((stats?.rounds ?? 0) / 2) % (versions - 1)) : 0;

/**
 * The texts of a night. They hang on the cards of the run and not on chance, because Watt's paper, the card at the
 * table and her first line are three parts of one story.
 */
export function nightText(which: WhichNight): NightText {
  const { seed, night } = which;
  const isInTheWeek = night < WEEK.length;
  const versions = isInTheWeek ? WEEK[night] : ENDLESS;
  const first = isInTheWeek ? Math.floor(seed / wheel(night)) : seed + night;
  return versions[(first + timesBefore(which, versions.length)) % versions.length];
}

/** The seed turns the versions like the wheels of a counter: the first night moves with every step, the last one hardly ever. */
const wheel = (night: number): number =>
  WEEK.slice(0, night).reduce((steps, versions) => steps * versions.length, 1);

/** The other way round: a seed whose week tells these versions. There are thousands, and `chance` (from 0 to 1) picks one. */
export function seedThatTells(versions: readonly number[], chance: number): number {
  const week = versions.reduce((seed, version, night) => seed + version * wheel(night), 0);
  const all = wheel(WEEK.length);
  return week + all * Math.floor(chance * Math.floor(SEEDS / all));
}

/** The same for the paper on Watt's counter, while the run stands between two nights. */
export const tomorrowsText = (which: WhichNight): NightText =>
  nightText({ ...which, night: which.again ? which.night : which.night + 1 });
