/**
 * How a newcomer learns the game: no page to read, but one short white paper at a time, at the moment when it matters.
 * It is the game that speaks here, not she, so every word is true. When each paper comes: src/table/lessons/plan.ts.
 *
 * The test for every sentence: would somebody who has never played cards understand it at once?
 * ∿ (a lie) and ▮ (the truth) are painted like on her tags. Two sentences at most.
 */
import { t } from './t.ts';

export const LESSONS = {
  // ---------------------------------------------------------------- as soon as you need it
  take: t(
    'Take one of her cards, but not the Blackout! The first try is free.',
    'Toma una de sus cartas, ¡pero no el Apagón! El primer intento es gratis.',
  ),
  /** The one that everything hangs on. Three tiny cards stand below it (TAGS), and one below the first lesson. */
  truth: t(
    'Every tag says: this card is the Blackout!\n∿ is a lie: the card is safe.\n▮ is the truth: do not take it!',
    'Cada etiqueta dice: ¡esta carta es el Apagón!\n∿ es mentira: la carta es segura.\n▮ es verdad: ¡no la tomes!',
  ),
  switch: t(
    'Send your light to her head before the Blackout takes it. With {n} W in {rounds} rounds, she falls asleep.',
    'Manda tu luz a su cabeza antes de que se la lleve el Apagón. Con {n} W en {rounds} rondas se queda dormida.',
  ),
  /** `times` is the next goal, as it stands on the paper at the switch. */
  enough: t(
    'That is enough light: flip the switch, and she falls asleep! Or reach x{times} first, for more dust.',
    'Esa luz ya alcanza: ¡baja el interruptor y se queda dormida! O llega antes a x{times} y ganas más polvo.',
  ),
  light: t(
    'Your light is volts times amps. Pairs bring volts, and the lies that you catch bring amps.',
    'Tu luz son voltios por amperios. Los pares traen voltios, y las mentiras que pescas traen amperios.',
  ),
  /** The sign on the table says already what the right word does. */
  word: t('Here, every tag says: this is the wrong word!', 'Aquí cada etiqueta dice: ¡esta palabra no es!'),

  // ---------------------------------------------------------------- one in every round, from the second on
  row: t(
    'Catch lie after lie, and each one brings one amp more. If one gets away, you start at 1 again.',
    'Pesca mentira tras mentira, y cada una trae un amperio más. Si una se te escapa, empiezas otra vez en 1.',
  ),
  /** It waits for the first pink row, and points at it. */
  notebook: t(
    'Here is what she has left: lies ∿ and truths ▮. A pink row can only lie!',
    'Aquí ves lo que le queda: mentiras ∿ y verdades ▮. ¡Una fila rosa solo puede mentir!',
  ),
  kiss: t(
    'She has kissed this lamp. It works twice, but if you lose the round, it goes out for tonight.',
    'Ella besó esta lámpara. Funciona dos veces, pero si pierdes la ronda, se apaga por esta noche.',
  ),
  /** `more` is the same sentence as on the lamp: her antennae have one more lie. */
  tempt: t(
    'This lamp tempts her to lie. {more} Catch it!',
    'Esta lámpara la tienta a mentir. {more} ¡Péscala!',
  ),
  give: t(
    'Press the lamp she has kissed, and it is hers for good. Until your next card, she cannot lie.',
    'Presiona la lámpara que besó y será suya para siempre. Hasta tu próxima carta, no puede mentir.',
  ),
  trick: t(
    'This trick works only once. You choose the moment.',
    'Este truco funciona una sola vez. Tú eliges el momento.',
  ),
  rule: t(
    "This house rule counts all night. At Watt's, you choose the next one.",
    'Esta regla de la casa vale toda la noche. Donde Watt eliges la próxima.',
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
 * whatever you take first, her mouth then lies about one card, and another part of her tells the truth about the Blackout.
 * A multiple of 5^7 gives every night its first version (nights.ts).
 */
export const FIRST_RUN_SEED = 222 * 5 ** 7;
