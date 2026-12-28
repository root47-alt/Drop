/**
 * What lies on the card table says in one line what it is, as soon as the mouse rests on it.
 * Always true, and in the same words as the lessons (lessons.ts). Which paper hangs where: src/table/explaining.ts.
 */
import { t } from './t.ts';

export const EXPLAIN = {
  /** One of your own pictures. */
  picture: t('This pair brings {n} V.', 'Este par trae {n} V.'),
  /** House rule `cleanBacks`. */
  noStickers: t('Tonight it does nothing.', 'Esta noche no hace nada.'),

  dust: t(
    'Dust is money. Watt takes it, and so does she.',
    'El polvo es dinero. Lo acepta Watt, y ella también.',
  ),
  fuse: t(
    'Spare fuse. If she stays awake, you get this night once more.',
    'Fusible de repuesto. Si sigue despierta, vuelves a jugar esta noche.',
  ),
  noFuse: t(
    'No spare fuse. If she stays awake, the run is over.',
    'Sin fusible de repuesto. Si sigue despierta, se acaba la partida.',
  ),
  nextLie: t('The next lie that you catch brings {n} A.', 'La próxima mentira que atrapes trae {n} A.'),
  head: t(
    'The light in her head. With {watts}, she falls asleep.',
    'La luz en su cabeza. Con {watts} se queda dormida.',
  ),
  rounds: {
    one: t('This is the last round of the night.', 'Esta es la última ronda de la noche.'),
    many: t('{n} rounds left tonight, with this one.', 'Quedan {n} rondas esta noche, con esta.'),
  },
  /** The switch cannot be used before the second pair, or the fourth one while she holds it. */
  locked: t(
    'This sends your light to her head. You need {n} pairs for it.',
    'Esto manda tu luz a su cabeza. Necesitas {n} pares.',
  ),
  /** You hold the Blackout. */
  wordFirst: t(
    'First say one of the two words. The switch has to wait.',
    'Primero di una de las dos palabras. El interruptor tiene que esperar.',
  ),
  switch: t(
    'This sends {watts} to her head, and the round is over.',
    'Esto manda {watts} a su cabeza, y se acaba la ronda.',
  ),
};
