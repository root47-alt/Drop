/**
 * How a newcomer learns the game: no page to read, but one short white paper at a time, at the moment when it matters.
 * It is the game that speaks here, not she, so every word is true. When each paper comes: src/table/lessons/plan.ts.
 *
 * The test for every sentence: would somebody who has never played cards understand it at once?
 * ✗ and ✓ are painted like on her tags. Two sentences at most.
 */
import { t } from './t.ts';

export const LESSONS = {
  // ---------------------------------------------------------------- as soon as you need it
  take: t(
    'Take one of her cards, but not the Blackout! The first try is free.',
    'Toma una de sus cartas, ¡pero no el Apagón! El primer intento es gratis.',
  ),
  /** The one that everything hangs on. Three tiny pictures stand below it (TAGS). */
  truth: t(
    'Every tag says: this card is the Blackout!\n✗ is a lie,\n✓ is the truth.',
    'Cada etiqueta dice: ¡esta carta es el Apagón!\n✗ es mentira,\n✓ es verdad.',
  ),
  switch: t(
    'Send your light to her head before the Blackout takes it. With {n} W in {rounds} rounds, she falls asleep.',
    'Manda tu luz a su cabeza antes de que se la lleve el Apagón. Con {n} W en {rounds} rondas se queda dormida.',
  ),
  light: t(
    'Your light is volts times amps. Pairs bring volts, and every lie that you catch brings an amp.',
    'Tu luz son voltios por amperios. Los pares traen voltios, y cada mentira que pescas trae un amperio.',
  ),
  word: t(
    'With the right word, she takes the Blackout back. Every tag says: this word is the wrong one!',
    'Con la palabra correcta, acepta el Apagón de vuelta. Cada etiqueta dice: ¡esta palabra es la equivocada!',
  ),

  // ---------------------------------------------------------------- one in every round, from the second on
  notebook: t(
    'Here you can see the lies ✗ and truths ✓ she has left. The more ✗, the safer her card.',
    'Aquí ves las mentiras ✗ y verdades ✓ que le quedan. Mientras más ✗, más segura su carta.',
  ),
  kiss: t(
    'She has kissed this lamp. It works twice, but if you lose the round, it goes out for tonight.',
    'Besó esta lámpara. Funciona dos veces, pero si pierdes la ronda, se apaga por esta noche.',
  ),
  tempt: t(
    'This sign shows who a lamp tempts. That part of her has one more lie for you to catch.',
    'Esta señal muestra a quién tienta la lámpara. Esa parte de ella tiene una mentira más que puedes pescar.',
  ),
  give: t(
    'Press a lamp, and it is hers for good. Then everything that she shows for this card is true.',
    'Presiona una lámpara y será de ella para siempre. Entonces todo lo que muestra para esta carta es verdad.',
  ),
  trick: t(
    'This trick works only once. You choose the moment.',
    'Este truco funciona una sola vez. Tú eliges el momento.',
  ),
  rule: t(
    'From now on, every night has a rule of its own. It stands on this paper.',
    'Desde ahora, cada noche tiene su propia regla. Está en este papel.',
  ),
  fuse: t(
    'Your spare fuse has burned out, so you play this night once more. Without one, the week would be over.',
    'Se quemó tu fusible de repuesto y juegas esta noche otra vez. Sin él, se habría acabado la semana.',
  ),

  // ---------------------------------------------------------------- when she sleeps for the first time
  sleep: t('She talks in her sleep. It is always true.', 'Habla dormida. Siempre es verdad.'),
} as const;

export type LessonId = keyof typeof LESSONS;

/** What a card is when its tag shows only lies, only truths, or both. */
export const TAGS = {
  lie: t('safe', 'segura'),
  truth: t('Blackout!', '¡Apagón!'),
  both: t('maybe', 'quizás'),
};

/**
 * The cards of the very first run of a player. They have been picked by hand, so that the second lesson always fits:
 * whatever you take first, her mouth then lies about one card, and another part of her tells the truth.
 * It is a multiple of 3^7, which gives every night its first version (nights.ts).
 */
export const FIRST_RUN_SEED = 1629315;
