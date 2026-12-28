/** The Evening Bulb: every evening one photo from her account on the front page. Nothing else ever happens in this town. */
import type { T } from '../engine/i18n.ts';
import { t } from './t.ts';

/**
 * She has two accounts: @lumi.glows is written by her painted mouth, @nolights by her own hand.
 * `fold`: while the paper is folded, one sees only a strip of the photo, and her whole face should be in it. 0 is the
 * strip at the very top, 100 the one at the very bottom. Without it, that is the middle.
 */
export type Post = { photo: string; fold?: number } & ({ glows: T } | { nolights: T });

export const POSTS: readonly Post[] = [
  {
    photo: 'd1a',
    fold: 64,
    glows: t(
      'Mommy made a FRIEND!~ Sixty watts. Comes with a PERSON.',
      '¡Mami hizo una AMIGA!~ Sesenta watts. Viene con una PERSONA.',
    ),
  },
  {
    photo: 'd2a',
    glows: t(
      'Last stop was an HOUR ago. Then he turned off the LIGHTS. Rude.',
      'La última parada fue hace una HORA. Luego apagó las LUCES. Qué grosero.',
    ),
  },
  {
    photo: 'd3c',
    nolights: t('this is a leaf. i have nothing to add', 'esto es una hoja. no tengo nada que agregar'),
  },
  {
    photo: 'd2b',
    glows: t(
      'Mommy had cake for lunch. The WHOLE cake. Very ROUND.',
      'Mami almorzó pastel. El pastel ENTERO. Muy REDONDO.',
    ),
  },
  {
    photo: 'd1b',
    glows: t(
      'This is my ONLY account. Stop LOOKING for the other one.',
      'Esta es mi ÚNICA cuenta. Dejen de BUSCAR la otra.',
    ),
  },
  {
    photo: 'd3b',
    fold: 25,
    glows: t(
      "The roof has a ROPE now. It's for the FANS.~ The pigeons respect it.",
      'La azotea ya tiene CORDÓN. Es por los FANS.~ Las palomas lo respetan.',
    ),
  },
  {
    photo: 'd3a',
    glows: t(
      'It rained on EVERYBODY today. It only suited MOMMY.~',
      'Hoy le llovió a TODO el mundo. Solo a MAMI le quedó bien.~',
    ),
  },
  {
    photo: 'd4a',
    fold: 58,
    glows: t(
      'Mommy is resting her mouth. It does ALL the work around here.',
      'Mami descansa la boca. Es la única que TRABAJA aquí.',
    ),
  },
  {
    photo: 'd4b',
    glows: t(
      'Some ME time on the ceiling. Great view. Nobody ever looks UP.',
      'Un tiempito para MÍ en el techo. Gran vista. Nadie voltea para ARRIBA.',
    ),
  },
  {
    photo: 'd5b',
    glows: t(
      "It's somebody's BIRTHDAY. Nobody invited me. The candle DID.",
      'Es el CUMPLEAÑOS de alguien. Nadie me invitó. Me invitó la VELA.',
    ),
  },
  {
    photo: 'd5a',
    fold: 62,
    glows: t(
      "They ALL came out for Mommy.~ It's the bus station.",
      'TODOS salieron a ver a Mami.~ Es la central de autobuses.',
    ),
  },
  {
    photo: 'd6a',
    nolights: t('a different leaf. the same me', 'otra hoja. la misma yo'),
  },
  {
    photo: 'moon',
    glows: t(
      "Met the moon in person. SMALLER than you'd think.",
      'Conocí a la luna en persona. Es más CHAPARRA.',
    ),
  },
  {
    photo: 'shop',
    fold: 38,
    glows: t(
      'He sells the sun in PIECES. He did not want a photo.',
      'Vende el sol en PEDACITOS. No quería que le tomara foto.',
    ),
  },
];
