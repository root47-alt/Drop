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
    text: t('This pair: +8 V.', 'Este par: +8 V.'),
    price: 2,
    volts: 8,
  },
  star: {
    name: t('Star sticker', 'Calcomanía de estrella'),
    text: t('This pair: +3 A.', 'Este par: +3 A.'),
    price: 3,
    amps: 3,
  },
  glitter: {
    name: t('Glitter sticker', 'Calcomanía con brillo'),
    text: t('This pair: 1 dust.', 'Este par: 1 de polvo.'),
    price: 2,
    dust: 1,
  },
  corner: {
    name: t('Bent corner', 'Esquina doblada'),
    text: t('You recognize this card in her fan.', 'Reconoces esta carta en su abanico.'),
    price: 3,
  },
  magnet: {
    name: t('Magnet', 'Imán'),
    text: t('This picture is always in her fan.', 'Esta imagen siempre está en su abanico.'),
    price: 2,
  },
  bell: {
    name: t('Bell sticker', 'Calcomanía de campana'),
    text: t('This pair counts twice.', 'Este par cuenta doble.'),
    price: 4,
  },
  lips: {
    name: t('Lips sticker', 'Calcomanía de labios'),
    text: t('A lie about this card counts twice.', 'Una mentira sobre esta carta cuenta doble.'),
    price: 3,
  },
  umbrella: {
    name: t('Umbrella sticker', 'Calcomanía de paraguas'),
    text: t(
      'After this pair the next Blackout of the round drips off.',
      'Después de este par, el próximo Apagón de la ronda te resbala.',
    ),
    price: 4,
  },
} satisfies Record<string, StickerKind>;

export type StickerId = keyof typeof STICKERS;
export const STICKER_IDS = Object.keys(STICKERS) as StickerId[];
export const stickerKind = (id: StickerId): StickerKind => STICKERS[id];
