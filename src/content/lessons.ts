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
  /**
   * The arrow points at the card that her mouth points at. On the first night of all, her mouth does nothing but lie.
   * Whoever has skipped the rules reads here for the first time what a Blackout is.
   */
  take: t(
    'One of these cards is the Blackout. It takes all your light!\nHer mouth says: it is THIS one. Her mouth lies. Take it!',
    'Una de estas cartas es el Apagón. ¡Se lleva toda tu luz!\nSu boca dice: es ESTA. Su boca miente. ¡Tómala!',
  ),
  /** The first pair has just been counted, and the arrow points at the numbers. */
  light: t(
    'Every pair gives volts. Every lie you catch gives amps. Volts times amps: that is your light.',
    'Cada par da volts. Cada mentira que atrapas da amperes. Volts por amperes: esa es tu luz.',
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

  // ---------------------------------------------------------------- her lies grow
  /** The arrow points at her list. On the first night only her mouth has lies of its own (src/rules/slips.ts). */
  learned: t(
    'She lies more now! Her list shows what every part has left: lies ∿ and truths ▮. Careful: even her mouth has a truth now.',
    '¡Ahora miente más! Su lista muestra lo que le queda a cada parte: mentiras ∿ y verdades ▮. Cuidado: hasta su boca tiene una verdad.',
  ),
  /** The arrow points at the first row that is pink. */
  pinkRow: t(
    'A pink row has only lies ∿ left, so what it points at is safe! After its last lie, it gets all its lies and truths back.',
    'Una fila rosa solo tiene mentiras ∿: ¡lo que señale es seguro! Tras la última, recupera todas sus mentiras y verdades.',
  ),
  /** You took a card without a tag, it was the Blackout, and you wonder why. */
  noTag: t(
    'Every tag was a lie! When they all lie, the Blackout is a card without a tag.',
    '¡Todos los papelitos mentían! Cuando todos mienten, el Apagón es una carta sin papelito.',
  ),

  // ---------------------------------------------------------------- as soon as there is time for it
  row: t(
    'Each lie in a row gives one more amp, even in the next round. If she lies and you catch nothing, or you get the Blackout, you start over.',
    'Cada mentira seguida da un ampere más, también en la próxima ronda. Si miente y no atrapas nada, o te toca el Apagón, empiezas de cero.',
  ),
  jackpot: t(
    'Take every picture from her, and it is a jackpot: the switch flips by itself, and all your light doubles.',
    'Quítale todos los dibujos y es premio mayor: el interruptor baja solo y toda tu luz se duplica.',
  ),
  /** `often` and `loss`: KISSED. */
  kiss: t(
    'She kissed this lamp: it works {often}. {loss} The kiss moves every round.',
    'Besó esta lámpara: funciona {often}. {loss} En cada ronda besa otra.',
  ),
  /** It waits for a night with a round left over. `watts` and `dust`: the next goal, as on the sign beside the switch. */
  more: t(
    'Stop now, and every round left over pays 1 dust. Or go on: {watts} more, and you get {dust} dust more.',
    'Si te detienes, cada ronda que te sobra paga 1 de polvo. O sigue: con {watts} más te llevas {dust} de polvo extra.',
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
  /** The same for somebody who has left all of it at Watt's. */
  noDust: t(
    'For {bribe} dust, one more part would point at a word. You have {have}. Keep a little for moments like this!',
    'Por {bribe} de polvo, otra parte señalaría una palabra. Tienes {have}. ¡Guarda un poco para momentos así!',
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
    'Habla dormida, y dormida no miente. Con mucha luz dice más.',
  ),
  /** In the endless nights: here begins the picture of two who have stayed up far too long. */
  tenth: t(
    'Night ten! Whenever you have had enough: "Menu", then "Go to bed". Another ending waits for you there.',
    '¡Noche diez! Cuando ya no quieras más: "Menú" y luego "Irme a dormir". Ahí te espera otro final.',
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
