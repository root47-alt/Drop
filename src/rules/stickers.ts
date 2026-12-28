/**
 * Stickers for your pictures. She cheats with her face, you cheat with the cards.
 * A picture carries one sticker. It works whenever you pair the picture.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';

export interface StickerKind {
  name: T;
  /** One sentence, always true. */
  text: T;
  price: number;
  /** What the pair brings on top. */
  volts?: number;
  amps?: number;
  dust?: number;
}

export const STICKERS = {
  bolt: {
    name: t('Lightning sticker', 'Calcomanía de rayo'),
    text: t('The pair you stick it on: +16 V.', 'El par donde la pegas: +16 V.'),
    price: 2,
    volts: 16,
  },
  star: {
    name: t('Star sticker', 'Calcomanía de estrella'),
    text: t('The pair you stick it on: +6 A.', 'El par donde la pegas: +6 A.'),
    price: 3,
    amps: 6,
  },
  glitter: {
    name: t('Glitter sticker', 'Calcomanía con brillo'),
    text: t('The pair you stick it on: 1 dust.', 'El par donde la pegas da 1 de polvo.'),
    price: 2,
    dust: 1,
  },
  corner: {
    name: t('Bent corner', 'Esquina doblada'),
    text: t(
      'You bend a corner: in her fan you always see that card.',
      'Doblas una esquina: en su abanico siempre ves esa carta.',
    ),
    price: 2,
  },
  magnet: {
    name: t('Magnet', 'Imán'),
    text: t(
      'The picture you stick it on is in her fan every round.',
      'La imagen donde lo pegas está siempre en su abanico.',
    ),
    price: 2,
  },
  bell: {
    name: t('Bell sticker', 'Calcomanía de campana'),
    text: t(
      'The pair you stick it on counts twice. Its lies count only once.',
      'El par donde la pegas cuenta doble. Sus mentiras, solo una vez.',
    ),
    price: 3,
  },
  lips: {
    name: t('Lips sticker', 'Calcomanía de labios'),
    text: t(
      'A lie about the card you stick it on counts twice.',
      'Una mentira sobre la carta donde la pegas cuenta doble.',
    ),
    price: 3,
  },
  umbrella: {
    name: t('Umbrella sticker', 'Calcomanía de paraguas'),
    text: t(
      'Make the pair you stick it on, and the next Blackout of the round drips off you.',
      'Haz el par donde la pegas, y el próximo Apagón de la ronda te resbala.',
    ),
    price: 3,
  },
} satisfies Record<string, StickerKind>;

export type StickerId = keyof typeof STICKERS;
export const STICKER_IDS = Object.keys(STICKERS) as StickerId[];
export const stickerKind = (id: StickerId): StickerKind => STICKERS[id];
