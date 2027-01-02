/**
 * Tariffs: a won run opens the next one. Each of them changes one thing and keeps what the ones before it brought,
 * so the hardest one is all of them together.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';

/** Everything about a week that a tariff can change. Nights are counted from 0. */
export interface Terms {
  /** She can take so many times the light of the normal week. */
  limit: number;
  /** The first night with a house rule, and the first one with two of them. */
  houseRulesFrom: { one: number; two: number };
  firstCardIsFree: boolean;
  /** Parts of her that point at a word when she asks for the first time in a round. */
  firstHints: number;
  /** Rounds that every night has less. */
  roundsLess: number;
  /** Dust that every won night pays less. */
  dustLess: number;
  /** Lamps she takes home when she stays awake. */
  lampsSheTakes: 1 | 2;
}

const NORMAL_WEEK: Terms = {
  limit: 1,
  houseRulesFrom: { one: 2, two: 7 }, // The week is over by then: the endless nights always have two.
  firstCardIsFree: true,
  firstHints: 2,
  roundsLess: 0,
  dustLess: 0,
  lampsSheTakes: 1,
};

/** One short true sentence, and what it changes. */
interface Step {
  text: T;
  changes: Partial<Terms>;
}

const STEPS: readonly Step[] = [
  { text: t('The normal week.', 'La semana normal.'), changes: {} },
  {
    text: t(
      'Two house rules every night. Together they pay only as much as the milder one.',
      'Dos reglas de la casa cada noche. Juntas pagan solo lo que paga la más suave.',
    ),
    changes: { houseRulesFrom: { one: 0, two: 0 } },
  },
  {
    text: t('Every night is one round shorter.', 'Cada noche tiene una ronda menos.'),
    changes: { roundsLess: 1 },
  },
  {
    text: t('Every night that you win pays 1 dust less.', 'Cada noche que ganas paga 1 de polvo menos.'),
    changes: { dustLess: 1 },
  },
  {
    text: t('If she stays awake, she takes two lamps home.', 'Si sigue despierta, se lleva dos lámparas.'),
    changes: { lampsSheTakes: 2 },
  },
  {
    text: t(
      'The first card of a round is no longer free.',
      'La primera carta de cada ronda ya no es gratis.',
    ),
    changes: { firstCardIsFree: false },
  },
  {
    text: t('She can take a quarter more light.', 'Ella aguanta más luz: x1.25.'),
    changes: { limit: 1.25 },
  },
  {
    text: t(
      'When she asks, only one part of her points at a word.',
      'Cuando ella pregunta, solo una parte de ella señala una palabra.',
    ),
    changes: { firstHints: 1 },
  },
];

/** What every tariff adds, the normal week first. */
export const TARIFFS: readonly T[] = STEPS.map(({ text }) => text);
export const HARDEST_TARIFF = TARIFFS.length;

const TERMS: readonly Terms[] = STEPS.map((_, nth) =>
  Object.assign({}, NORMAL_WEEK, ...STEPS.slice(0, nth + 1).map(({ changes }) => changes)),
);

/** Everything that holds with this tariff, together with what the ones before it have brought. */
export const termsOf = (tariff: number): Terms => TERMS[tariff - 1];

/** So many house rules every night brings that has the number `night`, counted from 0. */
export function rulesPerNight(tariff: number, night: number): 0 | 1 | 2 {
  const { one, two } = termsOf(tariff).houseRulesFrom;
  if (night < one) return 0;
  return night < two ? 1 : 2;
}
