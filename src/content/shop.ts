/** The papers on Watt's counter: labels, prices, tomorrow. The game says them, so they are always true. */
import type { T } from '../engine/i18n.ts';
import type { Part } from '../rules/model.ts';
import { t } from './t.ts';

export const SHOP = {
  /** His neon sign. */
  sign: t("WATT'S", 'WATT'),
  short: t('{n} short', 'faltan {n}'),
  isNew: t('new', 'nueva'),
  sold: t('sold', 'vendida'),
  stringFull: t('Your string is full. Sell him one first.', 'No queda enchufe libre. Primero véndele una.'),
  pocketsFull: t('Your pockets are full.', 'Tienes los bolsillos llenos.'),
  forTrick: t('A trick for your pocket', 'Un truco para el bolsillo'),
  forPicture: t('For one of your pictures', 'Para una de tus imágenes'),
  fuse: t('Spare fuse', 'Fusible de repuesto'),
  fuseText: t(
    'If she stays sober, the night begins again.',
    'Si ella sigue sobria, la noche empieza otra vez.',
  ),
  others: t('Show me others', 'Enséñame otras'),
  leave: t('Good night, Watt', 'Buenas noches, Watt'),
  toNight: t('To night {n}', 'A la noche {n}'),
  /** She stayed sober: the same night once more. */
  onceMore: t('Night {n} once more', 'Otra vez la noche {n}'),
  tomorrow: t('Tomorrow', 'Mañana'),
  sheCanTake: t('She can take', 'Aguanta'),
  sell: t('Sell', 'Vender'),
  wattPays: t('Watt pays {n}', 'Watt te paga {n}'),
  putDown: t('Hang it somewhere else, or give it to Watt.', 'Cuélgala en otro lado o dásela a Watt.'),
  whichPicture: t('Which picture gets it?', '¿A qué imagen se la pones?'),
  replaces: t('This one comes off: {name}', 'Esta se despega: {name}'),
  notNow: t('Not now', 'Ahora no'),
};

/** What a coloured lamp does to her, as words beside its sign. */
export const ONE_MORE_LIE: Record<Part, T> = {
  mouth: t('Her mouth lies once more', 'Su boca miente una vez más'),
  eyes: t('Her eyes lie once more', 'Sus ojos mienten una vez más'),
  antennae: t('Her antennae lie once more', 'Sus antenas mienten una vez más'),
  wings: t('Her wings lie once more', 'Sus alas mienten una vez más'),
};

/**
 * What she has been training with today, for the paper about tomorrow. One for every night, the last one for all endless nights.
 * Until src/content/nights.ts is there.
 */
export const TRAINING: readonly T[] = [
  t('She trained with a fridge. The door was open.', 'Entrenó con un refrigerador. Estaba abierto.'),
  t('She stood under the street lamp all day.', 'Se pasó el día debajo del farol.'),
  t('She trained with a shop window. All of it.', 'Entrenó con un aparador. Completo.'),
  t('She was at the cinema. She only watched the lamp.', 'Fue al cine. Solo vio el proyector.'),
  t('She was at the football ground. Nobody played.', 'Fue al estadio. No había partido.'),
  t('She spent the day at the lighthouse. Going around it.', 'Pasó el día en el faro. Dándole vueltas.'),
  t('She trained at the airport. A plane followed her.', 'Entrenó en el aeropuerto. La siguió un avión.'),
  t('She trained with the sun. She squints.', 'Entrenó con el sol. Anda con los ojos chiquitos.'),
];

/** The newspaper on his counter has one photo from her account, a new one every evening. */
export interface Post {
  photo: string;
  account: '@lumi.glows' | '@nolights';
  text: T;
}

const glows = (photo: string, text: T): Post => ({ photo, account: '@lumi.glows', text });
const nolights = (photo: string, text: T): Post => ({ photo, account: '@nolights', text });

export const POSTS: readonly Post[] = [
  glows(
    'd1a',
    t(
      'Mommy made a FRIEND!~ Sixty watts. Comes with a PERSON.',
      '¡Mami hizo una AMIGA!~ Sesenta watts. Viene con una PERSONA.',
    ),
  ),
  glows(
    'd2a',
    t(
      "Somebody on the 9 bus called me a BUTTERFLY. I've blocked the BUS.",
      'Alguien en el autobús 9 me dijo MARIPOSA. Ya bloqueé al AUTOBÚS.',
    ),
  ),
  nolights('d3c', t('this is a leaf. i have nothing to add', 'esto es una hoja. no tengo nada que agregar')),
  glows(
    'd2b',
    t(
      'Mommy had cake for lunch. The WHOLE cake. Very ROUND.',
      'Mami almorzó pastel. El pastel ENTERO. Muy REDONDO.',
    ),
  ),
  glows(
    'd1b',
    t(
      'This is my ONLY account. Stop LOOKING for the other one.',
      'Esta es mi ÚNICA cuenta. Dejen de BUSCAR la otra.',
    ),
  ),
  glows(
    'd3b',
    t(
      'The moon has watched ALL my stories. Get a HOBBY.',
      'La luna vio TODAS mis historias. Que se busque un PASATIEMPO.',
    ),
  ),
  glows(
    'd3a',
    t(
      'The rain told Mommy a joke. You had to get WET for it.',
      'La lluvia le contó un chiste a Mami. Había que MOJARSE.',
    ),
  ),
  glows(
    'd4a',
    t(
      'Mommy is resting her mouth. It does ALL the work around here.',
      'Mami descansa la boca. Aquí la que trabaja es ELLA.',
    ),
  ),
  glows(
    'd4b',
    t(
      'Some ME time on the ceiling. Great view. Nobody ever looks UP.',
      'Un tiempito para MÍ en el techo. Gran vista. Nadie mira para ARRIBA.',
    ),
  ),
  glows(
    'd5b',
    t(
      'This candle FOLLOWED me home. Mommy says I can KEEP it.',
      'Esta vela me SIGUIÓ a mi casa. Mami dice que me la puedo QUEDAR.',
    ),
  ),
  glows(
    'd5a',
    t(
      "They ALL came out for Mommy.~ It's the bus station.",
      'TODOS salieron a ver a Mami.~ Es la central de autobuses.',
    ),
  ),
  nolights(
    'd6a',
    t('still one follower. you can move now', 'todavía me sigue una persona. ya te puedes mover'),
  ),
  glows(
    'moon',
    t("Met the moon in person. SMALLER than you'd think.", 'Conocí a la luna en persona. Es más CHAPARRA.'),
  ),
  glows(
    'shop',
    t(
      'He sells the sun in PIECES. He did not want a photo.',
      'Vende el sol en PEDACITOS. No quería que le tomara foto.',
    ),
  ),
];
