/** Tariffs: a won run opens the next one. Each of them keeps what the ones before it brought. */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';

export const TARIFFS: readonly T[] = [
  t('The normal week.', 'La semana normal.'),
  t('House rules from the second night on.', 'Reglas de la casa desde la segunda noche.'),
  t('She can take a quarter more light.', 'Ella aguanta un cuarto más de luz.'),
  t('If she stays awake, she takes two lamps home.', 'Si sigue despierta, se lleva dos lámparas.'),
  t('The first card of a round is not free any more.', 'La primera carta de cada ronda ya no es gratis.'),
  t('Two house rules on the last night.', 'Dos reglas de la casa en la última noche.'),
  t(
    'She can take 1.5 times as much light as in the normal week.',
    'Ella aguanta 1.5 veces la luz de la semana normal.',
  ),
  t('You start without a spare fuse.', 'Empiezas sin fusible de repuesto.'),
];

export const HARDEST_TARIFF = TARIFFS.length;

export const houseRulesFrom = (tariff: number): number => (tariff >= 2 ? 1 : 2);
export const limitFactor = (tariff: number): number => (tariff >= 7 ? 1.5 : tariff >= 3 ? 1.25 : 1);
export const lampsSheTakes = (tariff: number): number => (tariff >= 4 ? 2 : 1);
export const firstCardIsFree = (tariff: number): boolean => tariff < 5;
export const houseRulesOnLastNight = (tariff: number): number => (tariff >= 6 ? 2 : 1);
export const fusesAtStart = (tariff: number): number => (tariff >= 8 ? 0 : 1);
