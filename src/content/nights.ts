/**
 * The nights: what she has trained with by day, how she comes in, and the first thing she says.
 *
 * `training` stands on Watt's paper for tomorrow, and on the card of the very first night.
 * `arrival` stands on the card at the table: what one can see of the training. The narrator, dry.
 * `hello` is her first line of the night. She beams, whatever has happened.
 *
 * Every night has several versions. The very first run of a player gets the first one of each.
 */
import { t } from './t.ts';
import type { T } from '../engine/i18n.ts';
import type { Run } from '../rules/model.ts';
import { WEEK } from './nights/week.ts';

export interface NightText {
  training: T;
  arrival: T;
  hello: T;
}

/** A short scene for the first time a player gets to a night, by its number from 0 on. They are written later. */
export const SCENES: Partial<Record<number, string>> = {};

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
    arrival: t('She has a tan in the shape of a leaf.', 'Trae un bronceado con forma de hoja.'),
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

/** Which night: the `night` of a run from 0 on, and whether she comes for it `again` because she stayed sober. */
type WhichNight = Pick<Run, 'seed' | 'night' | 'again'>;

/**
 * The texts of a night. They hang on the cards of the run and not on chance, because Watt's paper, the card at the
 * table and her first line are three parts of one story.
 */
export function nightText({ seed, night, again }: WhichNight): NightText {
  const isInTheWeek = night < WEEK.length;
  const versions = isInTheWeek ? WEEK[night] : ENDLESS;
  const first = isInTheWeek ? Math.floor(seed / versions.length ** night) : seed + night;
  return versions[(first + Number(again)) % versions.length];
}

/** The same for the paper on Watt's counter, while the run stands between two nights. */
export const tomorrowsText = ({ seed, night, again }: WhichNight): NightText =>
  nightText({ seed, night: again ? night : night + 1, again });
