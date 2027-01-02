/** Everything the card table says as a game: labels, papers, tickets. Always true. */
import type { T } from '../engine/i18n.ts';
import type { Reason } from '../rules/magic.ts';
import { t } from './t.ts';

/** On the paper of a trick that would not change anything right now: why not (src/rules/magic.ts). */
export const NOT_NOW: Record<Reason, T> = {
  'no Blackout yet': t('It only helps after the Blackout.', 'Solo sirve después del Apagón.'),
  'you hold the Blackout': t(
    'It does not help while you hold the Blackout.',
    'No sirve mientras tengas el Apagón.',
  ),
  'every tag is true': t(
    'Not now: every tag is true until your next card.',
    'Ahora no: hasta tu próxima carta, todos los papelitos dicen la verdad.',
  ),
  'nobody else can point': t('Not now: nobody else can point.', 'Ahora no: nadie más puede señalar.'),
  'nobody points': t('Not now: nobody is pointing.', 'Ahora no: nadie está señalando.'),
  'you see the lies': t(
    'Not now: you can already see which tags lie.',
    'Ahora no: ya se ve cuáles papelitos mienten.',
  ),
  'sugar is in': t('Not now: one part has sugar already.', 'Ahora no: una parte ya tiene azúcar.'),
  'gloves are on': t('You are wearing a pair already.', 'Ya traes unos puestos.'),
  'safety bulb': t('Your safety bulb does the same.', 'Tu foco de seguridad hace lo mismo.'),
  'cord is in': t('One is waiting for your next pair already.', 'Ya hay una esperando tu próximo par.'),
  'all lamps are lit': t('Not now: none of your lamps is out.', 'Ahora no: ninguna está apagada.'),
  'no pair': t('Not now: you have no pair.', 'Ahora no: no tienes ningún par.'),
  'no kiss': t(
    'Not now: none of your lamps has her kiss.',
    'Ahora no: ninguna de tus lámparas tiene su beso.',
  ),
  'no other lamp to kiss': t(
    'Not now: there is no other lamp for her kiss.',
    'Ahora no: no hay otra lámpara para su beso.',
  ),
};

export const TABLE = {
  inHerHead: t('In her head', 'En su cabeza'),
  switch: t('Light to her head!', '¡Luz a su cabeza!'),
  /** Below the switch, as long as it cannot be used. */
  missingPairs: {
    one: t('1 more pair first', 'Falta 1 par'),
    many: t('{n} more pairs first', 'Faltan {n} pares'),
  },
  /** Below the sum, as long as she would stay awake. */
  wattsMissing: {
    one: t('1 W to go', 'Falta 1 W'),
    many: t('{watts} to go', 'Faltan {watts}'),
  },
  /** The same in the last round of the night. */
  notEnough: {
    one: t('Not enough: 1 W short', 'No alcanza: falta 1 W'),
    many: t('Not enough: {watts} short', 'No alcanza: faltan {watts}'),
  },
  /** Above the dust of the next goal: so much light is still missing for it. */
  moreWatts: t('{watts} more:', '{watts} más:'),
  liesLeft: t('What she still has', 'Lo que le queda'),
  /** The first card of a round is free. Players asked: free of what? */
  freeCard: t('The Blackout costs nothing yet', 'El Apagón todavía no cuesta nada'),
  pickCard: t('Pick a card', 'Elige una carta'),
  /** Instead of it, as soon as she pulls herself together (rules/claims.ts, claimsPerCard). */
  fewerTags: {
    one: t('Two pictures left: only one tag now', 'Quedan dos dibujos: ahora solo un papelito'),
    many: t('Two pictures left: only {n} tags now', 'Quedan dos dibujos: ahora solo {n} papelitos'),
  },
  /** Instead of it, once a word has saved this round: before you dare the next card (rules/claims.ts, claimsPerTalk). */
  nextTimeOneTag: t(
    'She has learned: one more Blackout this round, and only one tag helps you',
    'Ya aprendió: otro Apagón en esta ronda, y solo te ayuda un papelito',
  ),
  /** Instead of it in the first run, while you look at a card with more than one tag. */
  sameCard: t(
    'Tags on the same card: all of them lie, or none',
    'Papelitos en la misma carta: mienten todos o ninguno',
  ),
  /** Before she points: so nobody believes that a card stays in its place. */
  shuffles: t('She shuffles the cards', 'Ella baraja las cartas'),
  /** In the corner of the first long shows, for the mouse, for a finger, and behind the cap of a key. */
  goFaster: {
    mouse: t('Click to go faster', 'Clic para ir más rápido'),
    touch: t('Tap to go faster', 'Toca para ir más rápido'),
    keys: t('Go faster', 'Más rápido'),
  },
  /** A trick wants to be pointed at something. */
  which: {
    card: t('Which card?', '¿Qué carta?'),
    socket: t('Which lamp?', '¿Qué lámpara?'),
    /** She has kissed more than one lamp, and the lipstick moves one kiss. */
    kiss: t('Which kiss?', '¿Qué beso?'),
    part: t('Mouth, eyes, antennae or wings?', '¿Boca, ojos, antenas o alas?'),
  },
  night: t('Night {n}', 'Noche {n}'),
  /** On the card of a new night, as long as the week is not over. */
  nightOf: t('Night {n} of {all}', 'Noche {n} de {all}'),
  /** On the card of the very first night: what this is all about. */
  theGoal: t(
    'Make so much light that she falls asleep on the table.',
    'Haz tanta luz que ella se quede dormida en la mesa.',
  ),
  sheCanTake: t('She can take', 'Aguanta'),
  mine: t('Mine!', '¡Mía!'),
  yours: t('Yours!', '¡Tuya!'),
  /**
   * You hold the Blackout: what the two words are about, and what her tags on them mean. On a card the same tag says:
   * here is the Blackout. In a hurry one takes a tag on a word for a good sign, so this line says it every time.
   */
  sayIt: t(
    'One word saves this round. Every tag says: not this one!',
    'Una palabra salva esta ronda. Cada papelito dice: ¡esta no!',
  ),
  /** The same, if only one part of her points at a word. */
  oneTagSaysIt: t(
    'One word saves this round. The tag says: not this one!',
    'Una palabra salva esta ronda. El papelito dice: ¡esta no!',
  ),
  /** She asks again in the same round, and fewer parts of her point at a word than before. */
  sheHasLearned: {
    one: t(
      'She has learned: this round, only one part still says "not this one!".',
      'Ya aprendió: en esta ronda solo una parte dice todavía "¡esta no!".',
    ),
    many: t(
      'She has learned: this round, only {n} parts still say "not this one!".',
      'Ya aprendió: en esta ronda solo {n} partes dicen todavía "¡esta no!".',
    ),
  },
  /** She has got a lamp from you. */
  cannotLieNow: t(
    'She cannot lie now. A word with a tag is the wrong word.',
    'Ahora no puede mentir: la del papelito es la equivocada.',
  ),
  /** Below it. */
  untilYourNextCard: t('It stays like that until your next card.', 'Así se queda hasta tu próxima carta.'),
  /** Below it, for whoever does not know the answer: "Not sure? Pay a part 2 dust or use your love letter." */
  notSure: t('Not sure? {ways}.', '¿Dudas? {ways}.'),
  waysOut: {
    pay: t('Pay a part {n} dust', 'Paga {n} de polvo a una parte'),
    lamp: t('Give her the kissed lamp', 'Dale la lámpara que besó'),
    /** On some nights she kisses two or three of them, and one is enough. */
    oneOfTheLamps: t('Give her a kissed lamp', 'Dale una lámpara que besó'),
    letter: t('Use your love letter', 'Usa tu carta de amor'),
  },
  /** While you look at a part in the notebook that has said nothing about the two words. */
  payPart: {
    mouth: t('Her mouth points at a word for {n} dust.', 'Su boca señala una palabra por {n} de polvo.'),
    eyes: t('Her eyes point at a word for {n} dust.', 'Sus ojos señalan una palabra por {n} de polvo.'),
    antennae: t(
      'Her antennae point at a word for {n} dust.',
      'Sus antenas señalan una palabra por {n} de polvo.',
    ),
    wings: t('Her wings point at a word for {n} dust.', 'Sus alas señalan una palabra por {n} de polvo.'),
  },
  /** Below it, if that is more than you have. */
  tooDear: t('You have {n}.', 'Tienes {n}.'),
  /** Below it, if its row in the notebook says already what you would buy: the answer. */
  onlyLiesThere: t(
    'Only lies come from there now, so that word is the right one.',
    'De ahí ya solo salen mentiras: esa palabra es la correcta.',
  ),
  noLiesThere: t(
    'No lie comes from there now, so that word is the wrong one.',
    'De ahí ya no sale ninguna mentira: esa palabra es la equivocada.',
  ),
  /** Tonight she does not listen, but there is a letter in your pocket. */
  onlyTheLetter: t(
    'No word helps now. Only your love letter does.',
    'Ahora no sirve ninguna palabra. Solo tu carta de amor.',
  ),
  /** You lose this round. (The button that ends the whole run stands in PAUSE.) */
  giveUp: t('I give up', 'Me rindo'),
  caught: t('Caught!', '¡Te atrapé!'),
  inARow: t('{n} in a row!', '¡{n} seguidas!'),
  /** The row was long enough to hurt: she got away with a lie, or you hold the Blackout. */
  rowIsOver: t('{n} in a row: back to 0', '{n} seguidas: de vuelta a 0'),
  /** Every picture is out of her hand. Lamps and house rules call it by the same name. */
  jackpot: t('Jackpot!', '¡Premio mayor!'),
  /** Enough, and more light than you have ever sent at once. */
  record: t('New record!', '¡Nuevo récord!'),
  blackout: t('Blackout!', '¡Apagón!'),
  chargeLost: t('All your light is gone', 'Se fue toda tu luz'),
  /** Rubber gloves and the safety bulb save half of it. */
  saved: t('{watts} saved', 'Se salvaron {watts}'),
  itWorked: t('She takes it back!', '¡Se lo queda ella!'),
  itDidNot: t('Wrong word.', 'Palabra equivocada.'),
  dripsOff: t('It drips off your umbrella', 'Resbala por tu paraguas'),
  fliesBack: t('The UFO flies it back to her', 'El ovni se lo lleva de regreso'),
  freeOne: t('That one was free', 'Esa fue gratis'),
  /** On the paper of a trick, before it is used up. */
  useTrick: t('Use it now', 'Usarlo ya'),
  /** On every paper of a trick, also at Watt's. */
  worksOnce: t('Works once.', 'Sirve una sola vez.'),
  /** On the paper of the switch, if somebody got there with the arrow keys. */
  flipNow: t('Flip it now', 'Bajarlo ya'),
  giveLamp: t('Give her this lamp', 'Darle esta lámpara'),
  giveLampWhy: t(
    'Hers for good. In return, every tag is true until your next card.',
    'Será suya para siempre. A cambio, todos los papelitos son verdad hasta tu próxima carta.',
  ),
  /** The same paper on the right side hides the sum that you could save with it. */
  atStake: t('On the table: {watts}', 'En la mesa: {watts}'),
  /** The paper of a lamp that she has kissed (src/table/kisses.ts). The first one: while you look for the right word. */
  canBeGiven: t('You can give it to her now, for good.', 'Ahora puedes regalársela para siempre.'),
  kissedTwice: t('With her kiss it works twice.', 'Con su beso funciona dos veces.'),
  kissedThrice: t('With her kiss it works three times.', 'Con su beso funciona tres veces.'),
  /** Two lamps let a pair count more often. There "twice" would leave open how often that is in the end. */
  kissedToast: t(
    'With her kiss the fourth pair counts {n} times.',
    'Con su beso el cuarto par cuenta {n} veces.',
  ),
  kissedCuckoo: t(
    'With her kiss every third pair counts {n} times.',
    'Con su beso los pares 3, 6, 9... cuentan {n} veces.',
  ),
  kissCosts: t(
    'If you lose the round, it goes out for tonight.',
    'Si pierdes la ronda, se apaga por esta noche.',
  ),
  everyPartLies: t('Every part of her lies once more.', 'Cada parte de ella miente una vez más.'),
  oneMoreLie: {
    mouth: t('Her mouth has one more lie.', 'Su boca tiene una mentira más.'),
    eyes: t('Her eyes have one more lie.', 'Sus ojos tienen una mentira más.'),
    antennae: t('Her antennae have one more lie.', 'Sus antenas tienen una mentira más.'),
    wings: t('Her wings have one more lie.', 'Sus alas tienen una mentira más.'),
  },
  outTonight: t('It is out for tonight.', 'Se apagó por esta noche.'),
  /** It burns low: what it waits for cannot happen any more in this round. */
  restsNow: t('Right now it cannot do anything.', 'Ahora mismo no puede hacer nada.'),
  /** At the lamp, in the moment when it happens. */
  goesOut: {
    one: t('Out for tonight!', '¡Apagada por hoy!'),
    many: t('Out for tonight!', '¡Apagadas por hoy!'),
  },
  grown: t('So far: +{n}', 'Hasta ahora: +{n}'),
  /** The number that an egg timer shows in this round. */
  stopAfter: t('This round: {n} pairs', 'Esta ronda: {n} pares'),
  /** A candle burns down. */
  roundsLeft: {
    one: t('It burns for 1 more round.', 'Le queda 1 ronda.'),
    many: t('It burns for {n} more rounds.', 'Le quedan {n} rondas.'),
  },
  /** She has fallen asleep on the table: the night is won. */
  asleep: t('Out like a light!', '¡Se le fue la luz!'),
  /** On a small tag below each sentence: so many of them you have heard by now. */
  thingsHeard: t('{n} of {all} things she says in her sleep', '{n} de {all} cosas que dice dormida'),
  overload: t('Overload x{n}', 'Sobrecarga x{n}'),
  /** Only the best round of the night counts, and this one was weaker. */
  notBetter: t('Your best round is still better', 'Tu mejor ronda sigue siendo mejor'),
  nextNight: t('Next night', 'Siguiente noche'),
  /** Her head was not full after the last round. She may well be dizzy, but she has not fallen asleep. */
  stillSober: t('Still awake!', '¡Sigue despierta!'),
  /** By the number of lamps she takes. The tariff says how many she looks for (`lampsSheTakes`). */
  sheTakes: [
    t(
      'She is still awake. There is no lamp left to take.',
      'Sigue despierta. Ya no hay lámpara que llevarse.',
    ),
    t('She is still awake, and she takes a lamp home.', 'Sigue despierta, y se lleva una lámpara.'),
    t('She is still awake, and she takes two lamps home.', 'Sigue despierta, y se lleva dos lámparas.'),
  ],
  /** Then it snows on your table, and your jar is not empty any more. */
  sheLeavesDust: t('Her wings leave {n} dust on the table.', 'Sus alas dejan {n} de polvo en la mesa.'),
  won: t('You made it through the week', 'Sobreviviste a la semana'),
};
