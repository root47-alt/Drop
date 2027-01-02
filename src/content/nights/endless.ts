/**
 * After the week she comes back every night, for as long as you stay up, and it is always the sun that she has trained
 * with. One version after the other. What the three texts are for: src/content/nights.ts.
 */
import type { NightText } from '../nights.ts';
import { t } from '../t.ts';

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
