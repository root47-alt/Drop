/** What hangs on your string when a run begins. Every one of them asks for another way to play. */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { DeedId } from './deeds.ts';
import type { LampId } from './lamps.ts';

export interface StringKind {
  name: T;
  text: T;
  lamps: LampId[];
  dust?: number;
  /** Eight, if nothing else is said. */
  sockets?: number;
  /** Rounds a night: four, if nothing else is said. */
  rounds?: number;
  /** So many of your pictures already have a sticker. */
  stickers?: number;
  /** What she can take is multiplied by this. */
  limit?: number;
  /** You have it only after this deed. */
  deed?: DeedId;
}

export const STRINGS = {
  leftovers: {
    name: t("WATT'S LEFTOVERS", 'LAS SOBRAS DE WATT'),
    text: t(
      'A rose, a mint and a violet bulb, and 4 dust in a jar.',
      'Un foco rosa, uno menta y uno violeta, y 4 de polvo en un frasco.',
    ),
    lamps: ['rose', 'mint', 'violet'],
    dust: 4,
  },
  birthday: {
    name: t('BIRTHDAY', 'CUMPLEAÑOS'),
    text: t(
      'Two candle bulbs. It is her birthday: she can take 1.5 times as much light.',
      'Dos focos vela. Es su cumpleaños: ella aguanta 1.5 veces la luz de siempre.',
    ),
    lamps: ['candle', 'candle'],
    limit: 1.5,
    deed: 'win',
  },
  savings: {
    name: t('SAVINGS', 'AHORROS'),
    text: t('One warm bulb, and 8 dust in a jar.', 'Un foco cálido y 8 de polvo en un frasco.'),
    lamps: ['warm'],
    dust: 8,
    deed: 'collector',
  },
  gossip: {
    name: t('GOSSIP', 'CHISME'),
    text: t(
      'A bulb of every color, one more lie for every part of her, and 4 dust in a jar.',
      'Un foco de cada color, una mentira más para cada parte de ella, y 4 de polvo en un frasco.',
    ),
    lamps: ['red', 'rose', 'mint', 'violet'],
    dust: 4,
    deed: 'row',
  },
  album: {
    name: t('STICKER ALBUM', 'ÁLBUM DE CALCOMANÍAS'),
    text: t(
      'One warm bulb. Six of your twelve pictures already have a sticker.',
      'Un foco cálido. Seis de tus doce dibujos ya tienen calcomanía.',
    ),
    lamps: ['warm'],
    stickers: 6,
    deed: 'stickers',
  },
  shortCord: {
    name: t('SHORT CORD', 'CABLE CORTO'),
    text: t(
      'Only four sockets, but one more round every night. She falls asleep with half the light.',
      'Solo cuatro sóquets, pero una ronda más cada noche. Ella se duerme con la mitad de la luz.',
    ),
    lamps: ['warm', 'warm'],
    sockets: 4,
    rounds: 5,
    limit: 0.5,
    deed: 'hardTariff',
  },
  jumpStart: {
    name: t('JUMP START', 'PASAR CORRIENTE'),
    text: t(
      'A battery lamp, a safety bulb and a red bulb. Every lost round makes you stronger.',
      'Una lámpara de pilas, un foco de seguridad y un foco rojo. Cada ronda perdida te hace más fuerte.',
    ),
    lamps: ['battery', 'fuse', 'red'],
    deed: 'blackouts',
  },
} satisfies Record<string, StringKind>;

export type StringId = keyof typeof STRINGS;
export const STRING_IDS = Object.keys(STRINGS) as StringId[];
export const stringKind = (id: StringId): StringKind => STRINGS[id];
