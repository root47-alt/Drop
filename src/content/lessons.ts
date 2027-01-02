/**
 * How a newcomer learns the game: no page to read, but one short white paper at a time, at the moment when it matters.
 * It is the game that speaks here, not she, so every word is true. When each paper comes: src/table/lessons/plan.ts.
 * Everything at once, in pictures: "How it works" (howto.ts).
 *
 * The test for every sentence: would somebody who has never played cards understand it at once?
 * ∿ (a lie) and ▮ (the truth) are painted like on her tags. One thing on every paper, in three short sentences at most.
 */
import { t } from './t.ts';

export const LESSONS = {
  // ---------------------------------------------------------------- the first round
  /** The arrow points at the card that her mouth points at. On the first night of all, her mouth does nothing but lie. */
  take: t(
    'Her mouth says: THIS card is the Blackout!\nHer mouth lies. Take it!',
    'Su boca dice: ¡ESTA carta es el Apagón!\nSu boca miente. ¡Tómala!',
  ),
  /** The one that everything hangs on. Three tiny cards stand below it (TAGS). */
  truth: t(
    'Every tag says: this card is the Blackout!\n∿ is a lie: the card is safe.\n▮ is the truth: do not take it!',
    'Cada papelito dice: ¡esta carta es el Apagón!\n∿ es mentira: la carta es segura.\n▮ es verdad: ¡no la tomes!',
  ),
  switch: t(
    'Send your light to her head before the Blackout takes it! All {rounds} rounds add up. With {n} W, she falls asleep.',
    '¡Manda tu luz a su cabeza antes de que se la lleve el Apagón! Las {rounds} rondas se suman. Con {n} W se queda dormida.',
  ),
  enough: t(
    'That is enough light for tonight. Flip the switch, and she falls asleep!',
    'Esa luz ya alcanza para esta noche. ¡Baja el interruptor y se queda dormida!',
  ),

  // ---------------------------------------------------------------- as soon as there is time for it
  light: t(
    'Your light is volts times amps. Every pair gives volts. Every lie you catch gives amps.',
    'Tu luz son volts por amperes. Cada par da volts. Cada mentira que atrapas da amperes.',
  ),
  /** It waits for the first pink row, and points at it. */
  notebook: t(
    'This is what she has left: lies ∿ and truths ▮. A pink row can only lie!',
    'Esto es lo que le queda: mentiras ∿ y verdades ▮. ¡Una fila rosa solo puede mentir!',
  ),
  /** A part of her has just used up its last lie. The arrow points at its row. */
  fresh: t(
    'This part used its last lie ∿. So now it has all its lies and truths again.',
    'Esta parte usó su última mentira ∿. Por eso recuperó todas sus mentiras y verdades.',
  ),
  row: t(
    'Each lie in a row gives one more amp, even in the next round. If she lies and you catch nothing, or you get the Blackout, you start over.',
    'Cada mentira seguida da un ampere más, también en la próxima ronda. Si miente y no atrapas nada, o te toca el Apagón, empiezas de cero.',
  ),
  jackpot: t(
    'Take every picture from her, and it is a jackpot: the switch flips by itself, and all your light doubles.',
    'Quítale todas las imágenes y es premio mayor: el interruptor baja solo y toda tu luz se duplica.',
  ),
  /** `often` and `loss`: KISSED. */
  kiss: t(
    'She kissed this lamp: it works {often}. {loss} The kiss moves every round.',
    'Besó esta lámpara: funciona {often}. {loss} En cada ronda besa otra.',
  ),
  trick: t(
    'A trick works only once. You choose the moment.',
    'Un truco funciona una sola vez. Tú eliges el momento.',
  ),
  rule: t(
    "A house rule counts all night. At Watt's, you choose the next one.",
    'Una regla de la casa vale toda la noche. Con Watt eliges la próxima.',
  ),
  /** It waits for a night with a round left over. `watts` and `dust`: the next goal, as on the sign beside the switch. */
  more: t(
    'Stop now, and every round left over pays 1 dust. Or go on: {watts} more, and you get {dust} dust more.',
    'Si te detienes, cada ronda que te sobra paga 1 de polvo. O sigue: con {watts} más te llevas {dust} de polvo extra.',
  ),

  // ---------------------------------------------------------------- her lies grow
  /** On the first night only her mouth has lies of its own (src/rules/slips.ts). */
  learned: t(
    'She lies more now: look at all these ∿! And careful: her mouth knows a truth ▮, too.',
    'Ahora miente más: ¡mira cuántas ∿! Y cuidado: su boca ya sabe una verdad ▮.',
  ),
  /** Two parts of her point at the same card. What follows from it is yours to find out. */
  both: t(
    'Two tags on one card: both are lies, or both are true.',
    'Dos papelitos en una carta: o los dos mienten, o los dos dicen la verdad.',
  ),
  /** `more` is the same sentence as on the lamp: her antennae have one more lie. */
  tempt: t(
    'See the little sign on this lamp? {more} More for you to catch!',
    '¿Ves el signo de esta lámpara? {more} ¡Más para atrapar!',
  ),

  // ---------------------------------------------------------------- when you hold the Blackout
  /** The sign on the table says already that every tag means: not this one! From there on it is as with the cards (truth). */
  word: t(
    'You say one of these two words.\n∿ is a lie: the word is right.\n▮ is the truth: do not say it!',
    'Tú dices una de estas dos palabras.\n∿ es mentira: es la correcta.\n▮ es verdad: ¡no la digas!',
  ),
  bribe: t(
    'For {bribe} dust, one more part points at a word. It can still lie. The next one tonight costs 1 more.',
    'Por {bribe} de polvo, otra parte señala una palabra. También puede mentir. La siguiente de hoy cuesta 1 más.',
  ),
  give: t(
    'Choose this lamp to give it to her. It is hers for good, but every tag is true until your next card.',
    'Elige esta lámpara para regalársela. Será suya para siempre, pero todos sus papelitos son verdad hasta tu próxima carta.',
  ),

  // ---------------------------------------------------------------- at the end of a night, and later
  /** For the first time there is no round after this one. */
  last: t(
    'The last round tonight! If she is still awake after it, your spare fuse burns out, and she takes a lamp home.',
    '¡La última ronda de hoy! Si después sigue despierta, se quema tu fusible de repuesto y ella se lleva una lámpara.',
  ),
  fuse: t(
    'She stayed awake, and your spare fuse has burned out. You play night {night} once more. Without a fuse, the run would be over.',
    'Se quedó despierta y se quemó tu fusible de repuesto. Juegas la noche {night} otra vez. Sin fusible se habría acabado la partida.',
  ),
  sleep: t(
    'She talks in her sleep. It is always true. After a lot of light, she says more.',
    'Habla dormida. Siempre es verdad. Con mucha luz dice más.',
  ),
  /** In the endless nights: here begins the picture of two who have stayed up far too long. */
  tenth: t(
    'Night ten! Whenever you have had enough: "Menu", then "Go to bed". Another ending waits for you there.',
    '¡Noche diez! Cuando ya no quieras más: "Menú" y luego "Irme a dormir". Ahí te espera otro final.',
  ),
  help: t(
    'The question mark in the corner explains everything, whenever you like.',
    'El signo de pregunta de la esquina te explica todo, cuando quieras.',
  ),
} as const;

export type LessonId = keyof typeof LESSONS;

/** Under this name the save file notes that somebody has read it. */
export const keyOfLesson = (id: LessonId): string => `lesson.${id}`;

/** How often a lamp works that she has kissed, and what a lost round does to it. Two lamps on your string can change that. */
export const KISSED = {
  twice: t('twice', 'dos veces'),
  withHeartBulb: t('three times', 'tres veces'),
  goesOut: t('Lose the round, and it is out all night.', 'Si pierdes la ronda, se apaga por esta noche.'),
  withSafetyBulb: t('If you lose, your safety bulb saves it.', 'Si pierdes, tu foco de seguridad la salva.'),
};

/** What a card is when its tag shows only lies, only truths, or both. */
export const TAGS = {
  lie: t('safe', 'segura'),
  truth: t('Blackout!', '¡Apagón!'),
  both: t('maybe', 'quizás'),
};

/**
 * The cards of the very first run of a player. They have been picked (tools/run/firstrun.ts): whatever you take first,
 * her mouth then lies about one card, and another part of her tells the truth about the Blackout. Whoever trusts the
 * first two papers has nearly enough light when the switch comes.
 * An even multiple of 5^7 gives every night its first version (nights.ts).
 */
export const FIRST_RUN_SEED = 1034 * 5 ** 7;
