/** Everything around a run: title, start page, result, collection, pause. It stands on white paper, so it is always true. */
import { t } from './t.ts';

export const TITLE = {
  running: t('Night {n}, {string}', 'Noche {n}, {string}'),
  /** The same for a run without scenes and endings. */
  justCards: t('Just cards, night {n}', 'Solo cartas, noche {n}'),
  /** The run was won. As long as no other one begins, it can still go on. */
  mayStayUp: t('You won! Endless nights?', '¡Ganaste! ¿Noches sin fin?'),
  /** The last night of the free demo was won, and the game was closed before the end. */
  sheSleeps: t('She sleeps on your table.', 'Ella duerme en tu mesa.'),
  /** The game was closed while the last light went out. */
  billWaits: t('Your bill is on the table.', 'Tu recibo está en la mesa.'),
  /** The run of the day. In Spanish a string is simply its lights: "las luces". */
  daily: t("Tonight's string", 'Las luces de hoy'),
  dailyNew: t('{string}, tariff {n}', '{string}, tarifa {n}'),
  dailyMoon: t('Full moon! {string}, tariff {n}', '¡Luna llena! {string}, tarifa {n}'),
  dailyDone: t('Today: night {n}, {watts}', 'Hoy: noche {n}, {watts}'),
  dailyWon: t('Today: won! {watts}', 'Hoy: ¡ganaste! {watts}'),
  collection: t('Collection', 'Colección'),
  /** They light up as soon as you go and look. */
  newLamps: t('{n} new lamps', '{n} lámparas nuevas'),
  newLamp: t('One new lamp', 'Una lámpara nueva'),
  /** Before a new run throws the running one away. The other answer goes on with that one. */
  stillRunning: t('You are in the middle of a run: night {n}.', 'Estás a media partida: noche {n}.'),
  newEndsOld: t('A new run ends the old one.', 'Una partida nueva termina la otra.'),
  newRun: t('New run', 'Partida nueva'),
  backToOld: t('Back to the old one', 'Volver a la otra'),
};

export const START = {
  heading: t('Which lights tonight?', '¿Qué luces ponemos hoy?'),
  tariff: t('Tariff {n}', 'Tarifa {n}'),
  andBefore: t('and all the ones before', 'y todas las anteriores'),
  tariffLocked: t(
    'Opens when you win all seven nights on tariff {n}.',
    'Se abre cuando ganes las siete noches con la tarifa {n}.',
  ),
  /** The other way to open it. */
  orSkipOne: t(
    'Or win tariff {n} without losing a single night.',
    'O gana con la tarifa {n} sin perder ni una noche.',
  ),
  stringLocked: t('What opens it:', 'Para tenerlas:'),
  /** About the empty cables. */
  /** Beside the key that lights up one lamp of the string after the other, and tells what each of them does. */
  itsLamps: t('lamps', 'lámparas'),
  roomForMore: t(
    'Room for more lights. Do what is on your list, and sooner or later it tells you how to get them.',
    'Aquí caben más luces. Cumple lo de tu lista y tarde o temprano te dirá cómo conseguirlas.',
  ),
  best: t('Night {n}', 'Noche {n}'),
  won: t('Won! Tariff {n}', '¡Ganada! Tarifa {n}'),
  notYet: t('Never lit', 'Sin estrenar'),
  lightsOn: t('Lights on!', '¡Luces!'),
  back: t('Title', 'Inicio'),
  /** What she says the first time that you pick a string. */
  sheSays: {
    leftovers: t('Watt says leftovers. Mommy says BREAKFAST.', 'Watt dice sobras. Mami dice DESAYUNO.'),
    birthday: t('Two candles. Mommy stopped COUNTING.', 'Dos velas. Mami dejó de CONTAR.'),
    savings: t(
      "You kept my dust? In a JAR? Mommy's not CRYING.",
      '¿Guardaste el polvo de mis ALAS? Mami no está LLORANDO.',
    ),
    gossip: t('Shh. Those four are talking about MOMMY.', 'Shhh. Esas cuatro están hablando de MAMI.'),
    album: t(
      'Who put stickers on EVERYTHING? ...Is there one of ME?',
      '¿Quién le pegó calcomanías a TODO? ...¿Hay una de MÍ?',
    ),
    shortCord: t(
      'A short cord! Now you have to sit CLOSER.~',
      '¡Cable corto! Ahora tienes que sentarte más CERCA.~',
    ),
    jumpStart: t(
      "Jump start? Mommy's heart does that by ITSELF.",
      '¿Pasar corriente? El corazón de Mami arranca SOLO.',
    ),
  },
};

export const RESULT = {
  bill: t('Electricity bill', 'Recibo de luz'),
  night: t('Night {n}', 'Noche {n}'),
  /** So little was missing in the last night. */
  short: t('{watts} short', 'faltaron {watts}'),
  mostWatts: t('your brightest round', 'tu ronda más brillante'),
  record: t('Record!', '¡Récord!'),
  inARow: t('{n} runs won in a row', '{n} partidas ganadas seguidas'),
  practice: t("Tonight's string, just for fun.", 'Las luces de hoy, por diversión.'),

  /** Watt sells them from the next run on. */
  newLamp: t("New lamp at Watt's", 'Lámpara nueva con Watt'),
  newTrick: t("New trick at Watt's", 'Truco nuevo con Watt'),
  newString: t('New string', 'Luces nuevas'),
  newTariff: t('New tariff', 'Tarifa nueva'),
  /** After a week without a lost night two of them open at once. */
  twoTariffs: t('Tariffs {a}\u00a0and\u00a0{b}', 'Tarifas {a}\u00a0y\u00a0{b}'),
  maySkipOne: t(
    'You did not lose a single night. So you may skip tariff {a}!',
    'No perdiste ni una noche. ¡Así que puedes saltarte la tarifa {a}!',
  ),
  /** Lamps that were yours for the first time. */
  newInYourCollection: t('New in your collection', 'Nuevas en tu colección'),
  nearly: t('So close', 'Por poquito'),
  /** For somebody who has done all deeds. Every lamp gets a moon when a run is won with it. */
  moons: t('Moons', 'Lunas'),
  aMoonForEach: t('Win a run with every lamp.', 'Gana una partida con cada lámpara.'),
  /** When the very first ones appear. */
  whatMoonsAre: t(
    'Every lamp on your string gets a moon when you win a run. The harder the tariff, the fuller the moon.',
    'Cuando ganas una partida, cada una de tus lámparas recibe una luna. Entre más alta la tarifa, más llena.',
  ),

  again: t('Again!', '¡Otra vez!'),
  anotherString: t('Other lights', 'Otras luces'),
  toTitle: t('Title', 'Inicio'),
  /** Below it: what most players would not find otherwise. */
  collectionToo: t('and your collection', 'y tu colección'),
  stayUp: t('Endless nights', 'Noches sin fin'),
  /** The paper about it, as soon as you touch the button. */
  notTired: t('Not tired yet?', '¿Todavía sin sueño?'),
};

export const NOTE = {
  done: t('Done!', '¡Hecho!'),
};

export const COLLECTION = {
  lamps: t('Lamps', 'Lámparas'),
  things: t('Tricks and rules', 'Trucos y reglas'),
  deeds: t('Deeds', 'Hazañas'),
  endings: t('Endings', 'Finales'),
  her: t('Her', 'Ella'),
  isNew: t('new', 'nueva'),
  /** A run was won while this lamp hung on the string. The moon in front of the words grows with the tariff. */
  sleptUnder: t('Tariff {n}: you have won a run with it.', 'Tarifa {n}: ganaste una partida con ella.'),
  notYetUnder: t('You have not won a run with this one yet.', 'Con esta todavía no has ganado una partida.'),
  tricks: t('Tricks', 'Trucos'),
  stickers: t('Stickers', 'Calcomanías'),
  houseRules: t('House rules', 'Reglas de la casa'),
  notMet: t('You have not met this one yet.', 'A esta todavía no la conoces.'),

  runs: t('Runs', 'Partidas'),
  wins: t('Won', 'Ganadas'),
  bestNight: t('Farthest night', 'Noche más lejana'),
  bestWatts: t('Most watts at once', 'Más watts de una vez'),
  streak: t('Wins in a row', 'Victorias seguidas'),
  daysInARow: t('Days in a row', 'Días seguidos'),

  /** At the end of the page about her sleep. */
  howToHear: t(
    'She talks in her sleep. Win a night, and listen.',
    'Ella habla dormida. Gana una noche y escucha.',
  ),
  /** In her own hand, like the names of the subjects above it. */
  yourMouths: t('mouths you drew', 'bocas que dibujaste'),
  herLipstick: t('Her own lipstick', 'Su propio labial'),
  itsColor: t('The color is called MOMMY.', 'El color se llama MAMI.'),
  yourDrawing: t('Drawn by you', 'La dibujaste tú'),
  /** What a click does: from now on this is her mouth in every run. */
  keepIt: t('Let her keep it on', 'Que juegue siempre así'),
  keepsIt: t('She wears it in every run.', 'Así juega en todas las partidas.'),
  /** What another click does: the photo that was taken of it. */
  seePhoto: t('See the photo', 'Ver la foto'),
  /** The last paper of that row: a lipstick. */
  anotherMouth: t('A new mouth', 'Una boca nueva'),
  drawIt: t('Draw her another one', 'Dibújale otra'),
};

export const PAUSE = {
  goOn: t('Play on', 'Seguir jugando'),
  howItWorks: t('How it works', 'Cómo funciona'),
  giveUp: t('Give up', 'Rendirse'),
  /** Once the week is won, nobody gives up any more. */
  goToBed: t('Go to bed', 'Irme a dormir'),
  where: t('Night {n}, round {round} of {rounds}', 'Noche {n}, ronda {round} de {rounds}'),
  counter: t("At Watt's, after night {n}", 'Con Watt, después de la noche {n}'),
  reallyGiveUp: t('End this run?', '¿Terminar esta partida?'),
  whatStays: t('What you have found stays yours.', 'Lo que encontraste sigue siendo tuyo.'),
  endIt: t('End it', 'Terminarla'),
  reallyGoToBed: t('Go to bed? Then this run is over.', '¿Ya te vas a dormir? Así termina esta partida.'),
  weekIsWon: t('The week is won, and it stays won.', 'La semana ya está ganada, y así se queda.'),
  goodNight: t('Good night', 'Buenas noches'),
  /** There is a picture for it that this player has never seen. */
  endingWaits: t('Another ending waits for you.', 'Te espera otro final.'),
  /** Below the way back to the title. */
  isSaved: t('Your run waits for you.', 'Tu partida te espera.'),

  /** Below the photo of her, once she could not hold her breath any longer. */
  sheMadeIt: t('She held her breath for {n} seconds.', 'Aguantó {n} segundos sin respirar.'),
};

/** What her painted mouth says about it. The paper has counted the seconds. */
export const OUT_OF_BREATH = [
  t('That was an HOUR!~', '¡Eso fue una HORA!~'),
  t('Mommy only breathed because YOU distracted her.', 'Mami respiró porque TÚ la distrajiste.'),
  t('Your clock is BROKEN.', 'Tu reloj está MAL.'),
  t('Who needs AIR? ...Mommy. A little.', '¿Quién necesita AIRE? ...Mami. Un poquito.'),
  t('That one was only PRACTICE.', 'Esa fue de PRÁCTICA.'),
];

/** The photo at the end of a run, and the wall where all of them hang. */
export const ENDING = {
  fresh: t('New!', '¡Nuevo!'),
  count: t('{n} of {m} endings', '{n} de {m} finales'),
  /** Behind that number: so many more have been earned. They come with the next runs. */
  developing: t('{n} still developing', '{n} en el revelado'),
  missing: t('Still dark', 'Todavía a oscuras'),
  again: t('See it again', 'Verlo otra vez'),
  /** Below the photo, when it is one that you know: so many runs you have won. */
  winNumber: t('Win number {n}. The confetti is new.', 'Victoria número {n}. El confeti es nuevo.'),
};
