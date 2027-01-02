/**
 * What lies on the card table says in one line what it is, as soon as the mouse rests on it.
 * Always true, and in the same words as the lessons (lessons.ts). Which paper hangs where: src/table/explaining.ts.
 */
import type { T } from '../engine/i18n.ts';
import type { StickerId } from '../rules/stickers.ts';
import { t } from './t.ts';

export const EXPLAIN = {
  /** One of your own pictures. */
  picture: t('This pair gives {n} V.', 'Este par da {n} V.'),
  /** One that wears a sticker. In the shop it says where to stick it (src/rules/stickers.ts), here it is on the picture already. */
  stuckOn: {
    bolt: t('This pair: +{volts} V.', 'Este par: +{volts} V.'),
    star: t('This pair: +{amps} A.', 'Este par: +{amps} A.'),
    glitter: t('This pair pays {dust} dust.', 'Este par da {dust} de polvo.'),
    corner: t('You always see this picture in her fan.', 'En su abanico siempre ves este dibujo.'),
    magnet: t('This picture is in her fan every round.', 'Este dibujo está siempre en su abanico.'),
    bell: t(
      'This pair counts twice. Caught lies count as usual.',
      'Este par cuenta doble. Las mentiras atrapadas cuentan normal.',
    ),
    lips: t('A lie about this card counts twice.', 'Una mentira sobre esta carta cuenta doble.'),
    umbrella: t(
      'Make this pair, and the next Blackout of the round drips off you.',
      'Haz este par, y el próximo Apagón de la ronda te resbala.',
    ),
  } satisfies Record<StickerId, T>,
  /** You have made the pair with the umbrella. */
  umbrellaIsUp: t(
    'The next Blackout of this round drips off you.',
    'El próximo Apagón de esta ronda te resbala.',
  ),
  /** One part of her has had the sugar water. The number stands on its badge as well. */
  sugarLeft: {
    one: t(
      'The part that got it tells the truth once more.',
      'La parte que la tomó dice la verdad una vez más.',
    ),
    many: t(
      'The part that got it tells the truth {n} more times.',
      'La parte que la tomó dice la verdad otras {n} veces.',
    ),
  },
  /** House rule `cleanBacks`. */
  noStickers: t('Tonight it does nothing.', 'Esta noche no hace nada.'),

  dust: t(
    'Wing dust is money. Watt sells for it, and she takes bribes. It is worth nothing in your next run.',
    'El polvo de alas es dinero. Con él le compras a Watt y la sobornas a ella. En tu próxima partida ya no vale nada.',
  ),
  fuse: t(
    'Spare fuse. If she stays awake, you get this night once more.',
    'Fusible de repuesto. Si sigue despierta, vuelves a jugar esta noche.',
  ),
  noFuse: t(
    'No spare fuse. If she stays awake, the run is over.',
    'Sin fusible de repuesto. Si sigue despierta, se acaba la partida.',
  ),
  /** One of the dashed places below your dust. */
  pocket: t('Room for a trick. Watt sells them.', 'Aquí cabe un truco. Watt los vende.'),
  /** Her list. ∿ and ▮ are painted like on her tags. */
  list: t(
    'This is what she has left: lies ∿ and truths ▮. A pink row can only lie!',
    'Esto es lo que le queda: mentiras ∿ y verdades ▮. ¡Una fila rosa solo puede mentir!',
  ),
  nextLie: t('The next lie you catch gives {n} A.', 'La próxima mentira que atrapes da {n} A.'),
  head: t(
    'The light in her head. With {watts}, she falls asleep.',
    'La luz en su cabeza. Con {watts} se queda dormida.',
  ),
  rounds: {
    one: t('This is the last round of the night.', 'Esta es la última ronda de la noche.'),
    many: t('{n} rounds left tonight, including this one.', 'Quedan {n} rondas esta noche, contando esta.'),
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
  /**
   * The same, if that is enough light for tonight. With just cards she says nothing in her sleep, and after the last night
   * of the week dust is worth nothing.
   */
  enough: {
    dustOnly: t(
      'This sends {watts} to her head, and she falls asleep: {dust} dust for you.',
      'Esto manda {watts} a su cabeza y se queda dormida: {dust} de polvo para ti.',
    ),
    dustAndOneThing: t(
      'This sends {watts} to her head, and she falls asleep: {dust} dust for you, and one thing she says in her sleep.',
      'Esto manda {watts} a su cabeza y se queda dormida: {dust} de polvo para ti, y una cosa que dice dormida.',
    ),
    dustAndThings: t(
      'This sends {watts} to her head, and she falls asleep: {dust} dust for you, and {n} things she says in her sleep.',
      'Esto manda {watts} a su cabeza y se queda dormida: {dust} de polvo para ti, y {n} cosas que dice dormida.',
    ),
    theWeek: t(
      'This sends {watts} to her head. She falls asleep, and you win the week!',
      'Esto manda {watts} a su cabeza. ¡Se queda dormida y ganas la semana!',
    ),
  },
};
