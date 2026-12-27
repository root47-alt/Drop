/** The four colors of the game by the part of her that they tempt. Each has one name, and it is the name in the sentences of the lamps. */
import type { T } from '../engine/i18n.ts';
import type { Part } from '../rules/model.ts';
import { t } from './t.ts';

export const COLOUR_NAMES: Record<Part, T> = {
  mouth: t('red', 'rojo'),
  eyes: t('rose', 'rosa'),
  antennae: t('mint', 'menta'),
  wings: t('violet', 'violeta'),
};

/** A lamp that has all of them. */
export const EVERY_COLOUR = t('every color', 'todos los colores');
