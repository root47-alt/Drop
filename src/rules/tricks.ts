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
      'Say cheese! The silent parts point too, for this card.',
      '¡Sonríe! Las partes calladas también señalan, en esta carta.',
    ),
    price: 2,
  },
  magnifier: {
    name: t('Magnifying glass', 'Lupa'),
    text: t('You see who is lying about this card.', 'Ves quién miente en esta carta.'),
    price: 3,
  },
  sugar: {
    name: t('Sugar water', 'Agua con azúcar'),
    text: t(
      'One part of her tells the truth the next three times it points.',
      'Una parte de ella dice la verdad las próximas tres veces que señale.',
    ),
    price: 2,
    target: 'part',
  },
  plugs: {
    name: t('Ear plugs', 'Tapones de oídos'),
    text: t('Pardon? She shuffles and points again.', '¿Perdón? Ella baraja y vuelve a señalar.'),
    price: 1,
  },
  gloves: {
    name: t('Rubber gloves', 'Guantes de goma'),
    text: t(
      'If you lose this round, half the charge still reaches her.',
      'Si pierdes esta ronda, la mitad de la carga igual le llega.',
    ),
    price: 3,
  },
  letter: {
    name: t('Love letter', 'Carta de amor'),
    text: t('She takes the Blackout back, for certain.', 'Ella recibe de vuelta el Apagón, seguro.'),
    price: 3,
    afterBlackout: true,
  },
  lipstick: {
    name: t('Lipstick', 'Labial'),
    text: t('Her kiss moves to the lamp you choose.', 'Su beso se muda a la lámpara que elijas.'),
    price: 3,
    target: 'socket',
  },
  cord: {
    name: t('Extension cord', 'Extensión'),
    text: t('The next pair counts three times.', 'El próximo par cuenta triple.'),
    price: 3,
    deed: 'overload',
  },
  box: {
    name: t('Box of bulbs', 'Caja de focos'),
    text: t('Every lamp that is out lights up again.', 'Todas las lámparas apagadas se prenden otra vez.'),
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
      'All pairs go back into her fan. The charge stays.',
      'Todos los pares vuelven a su abanico. La carga se queda.',
    ),
    price: 4,
    deed: 'sleepTalk',
  },
} satisfies Record<string, TrickKind>;

export type TrickId = keyof typeof TRICKS;
export const TRICK_IDS = Object.keys(TRICKS) as TrickId[];
export const trickKind = (id: TrickId): TrickKind => TRICKS[id];
