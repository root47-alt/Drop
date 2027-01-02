/** Tricks fit into your pocket and work once. */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { DeedId } from './deeds.ts';

export interface TrickKind {
  name: T;
  /** One sentence, always true. */
  text: T;
  price: number;
  /** What you have to point at when you use it. */
  target?: 'card' | 'socket' | 'part';
  /** Most tricks are for the moment before you take a card. This one is for the moment after a Blackout. */
  afterBlackout?: boolean;
  /** Watt has it only after this deed. */
  deed?: DeedId;
}

export const TRICKS = {
  flashlight: {
    name: t('Flashlight', 'Linterna'),
    text: t('Look at one card in her fan.', 'Mira una carta de su abanico.'),
    price: 2,
    target: 'card',
  },
  photo: {
    name: t('Photo', 'Foto'),
    text: t(
      'Say cheese! The parts of her that stayed quiet point now, too.',
      '¡Sonríe! Ahora señalan también las partes que faltaban.',
    ),
    price: 2,
  },
  magnifier: {
    name: t('Magnifying glass', 'Lupa'),
    text: t(
      'You see which tags in her fan are lies right now.',
      'Ves qué papelitos de su abanico son mentira ahora.',
    ),
    price: 3,
  },
  sugar: {
    name: t('Sugar water', 'Agua con azúcar'),
    text: t(
      'This round, one part of her tells the truth the next three times it points.',
      'En esta ronda, una parte de ella dice la verdad las próximas tres veces que señale.',
    ),
    price: 2,
    target: 'part',
  },
  plugs: {
    name: t('Earplugs', 'Tapones para oídos'),
    text: t('Pardon? She shuffles and points again.', '¿Perdón? Ella baraja y vuelve a señalar.'),
    price: 1,
  },
  gloves: {
    name: t('Rubber gloves', 'Guantes de hule'),
    text: t(
      'If you lose this round, half of your light still reaches her.',
      'Si pierdes esta ronda, aun así le llega la mitad de tu luz.',
    ),
    price: 3,
  },
  letter: {
    name: t('Love letter', 'Carta de amor'),
    text: t(
      'She always takes the Blackout back, even with her fingers in her ears.',
      'Ella siempre se queda con el Apagón, aunque se tape los oídos.',
    ),
    price: 3,
    afterBlackout: true,
  },
  lipstick: {
    name: t('Lipstick', 'Labial'),
    text: t('You move her kiss to another lamp.', 'Tú mueves su beso a otra lámpara.'),
    price: 3,
    target: 'socket',
  },
  cord: {
    name: t('Extension cord', 'Extensión'),
    text: t(
      'The next pair counts three times. Its lies count only once.',
      'El próximo par cuenta triple. Sus mentiras, solo una vez.',
    ),
    price: 3,
    deed: 'overload',
  },
  box: {
    name: t('Box of bulbs', 'Caja de focos'),
    text: t('Every lamp that is out lights up again.', 'Todas las lámparas apagadas se vuelven a prender.'),
    price: 2,
    deed: 'present',
  },
  coffee: {
    name: t('Coffee', 'Café'),
    text: t('One more round tonight.', 'Una ronda más esta noche.'),
    price: 4,
    deed: 'closeCall',
  },
  alarm: {
    name: t('Alarm clock', 'Despertador'),
    text: t(
      'All your pairs go back into her fan. Your light stays.',
      'Todos tus pares regresan a su abanico. Tu luz se queda.',
    ),
    price: 4,
    deed: 'sleepTalk',
  },
} satisfies Record<string, TrickKind>;

export type TrickId = keyof typeof TRICKS;
export const TRICK_IDS = Object.keys(TRICKS) as TrickId[];
export const trickKind = (id: TrickId): TrickKind => TRICKS[id];
