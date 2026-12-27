/** The twelve pictures of your deck, and the volts a pair of them brings. Six of them lie in her fan. */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';

export interface PictureKind {
  name: T;
  volts: number;
}

export const PICTURES = {
  key: { name: t('Key', 'Llave'), volts: 1 },
  spool: { name: t('Spool', 'Carrete'), volts: 1 },
  snail: { name: t('Snail', 'Caracol'), volts: 1 },
  lamp: { name: t('Lamp', 'Lámpara'), volts: 2 },
  teacup: { name: t('Teacup', 'Taza'), volts: 2 },
  bell: { name: t('Bell', 'Campana'), volts: 2 },
  scissors: { name: t('Scissors', 'Tijeras'), volts: 2 },
  umbrella: { name: t('Umbrella', 'Paraguas'), volts: 3 },
  perfume: { name: t('Perfume', 'Perfume'), volts: 3 },
  sweater: { name: t('Sweater', 'Suéter'), volts: 3 },
  cake: { name: t('Cake', 'Pastel'), volts: 4 },
  cat: { name: t('Cat', 'Gato'), volts: 5 },
} satisfies Record<string, PictureKind>;

export type PictureId = keyof typeof PICTURES;
export const PICTURE_IDS = Object.keys(PICTURES) as PictureId[];
