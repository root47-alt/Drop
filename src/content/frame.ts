/** Everything around a run: title, start page, result, collection, pause. It stands on white paper, so it is always true. */
import { t } from './t.ts';

export const TITLE = {
  running: t('Night {n}, {string}', 'Noche {n}, {string}'),
  /** The run was won, and she waits for your answer. */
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
  /** Before a new run throws the running one away. */
  stillRunning: t('You are in the middle of a run: night {n}.', 'Estás a media partida: noche {n}.'),
  newEndsOld: t('A new run ends the old one.', 'Una partida nueva termina la otra.'),
  newRun: t('New run', 'Partida nueva'),
  keepOld: t('Keep the old one', 'Conservar la otra'),
};

export const START = {
  heading: t('Which string of lights tonight?', '¿Qué luces ponemos hoy?'),
  tariff: t('Tariff {n}', 'Tarifa {n}'),
  andBefore: t('and all the ones before', 'y todas las anteriores'),
  tariffLocked: t(
    'Opens when you win all seven nights on tariff {n}.',
    'Se abre cuando ganes las siete noches con la tarifa {n}.',
  ),
  stringLocked: t('What opens it:', 'Para tenerlas:'),
  best: t('Night {n}', 'Noche {n}'),
  won: t('Won! Tariff {n}', '¡Ganada! Tarifa {n}'),
  notYet: t('Never lit', 'Sin estrenar'),
  lightsOn: t('Lights on!', '¡A prender!'),
  back: t('Title', 'Inicio'),
  /** What she says the first time that you pick a string. */
  sheSays: {
    leftovers: t('Watt says leftovers. Mommy says BREAKFAST.', 'Watt dice sobras. Mami dice DESAYUNO.'),
    birthday: t('Two candles. Mommy stopped COUNTING.', 'Dos velas. Mami dejó de CONTAR.'),
    savings: t(
      "You kept my dust? In a JAR? Mommy's not CRYING.",
      '¿Guardaste mi polvo? ¿En un FRASCO? Mami no está LLORANDO.',
    ),
    gossip: t(
      "All four at once? Mommy can't keep that many STORIES straight!",
      '¿Las cuatro a la vez? ¡Mami no puede con tantos CUENTOS!',
    ),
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
  mostWatts: t('the most you gave her at once', 'lo más que le diste de una vez'),
  liesCaught: t('Lies you caught', 'Mentiras que atrapaste'),
  fooledYou: t('Fooled you most', 'Lo que más te engañó'),
  nobodyFooled: t('Nothing about her fooled you.', 'Nada de ella te engañó.'),
  record: t('Record!', '¡Récord!'),
  inARow: t('{n} runs won in a row', '{n} partidas ganadas seguidas'),
  /** Of the run of the day only the first try counts. One line each. */
  firstTry: t(
    "Tonight's string: only your first try counts. This one!",
    'Las luces de hoy: solo cuenta tu primer intento. ¡Este!',
  ),
  practice: t("Tonight's string, just for fun.", 'Las luces de hoy, por diversión.'),

  /** Watt sells them from the next run on. */
  newLamp: t("New lamp at Watt's", 'Lámpara nueva con Watt'),
  newTrick: t("New trick at Watt's", 'Truco nuevo con Watt'),
  newString: t('New string', 'Luces nuevas'),
  newTariff: t('New tariff', 'Tarifa nueva'),
  /** Lamps that were yours for the first time. */
  newOnYourWall: t('New on your wall', 'Nuevas en tu pared'),
  nearly: t('So close', 'Por poquito'),
  forNextTime: t('For next time', 'Para la próxima'),
  count: t('{have} of {need}', '{have} de {need}'),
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
  stayUp: t('Endless nights', 'Noches sin fin'),
  /** The paper about it, as soon as you touch the button. */
  notTired: t('Not tired yet?', '¿Aún sin sueño?'),
  stayUpWhy: t(
    'Night 8, 9, 10 ... Keep your lamps and see how far you get.',
    'Noche 8, 9, 10... Conserva tus lámparas y ve hasta dónde llegas.',
  ),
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
  unknown: t('Nobody has seen it yet', 'Nadie la ha visto aún'),
  needsDeed: t('What brings it here:', 'Lo que la trae aquí:'),
  askWatt: t('Watt has it now and then.', 'Watt la tiene de vez en cuando.'),
  neverOwned: t('You have seen it, but it was never yours.', 'La has visto, pero nunca fue tuya.'),
  /** A run was won while this lamp hung on the string. The moon in front of the words grows with the tariff. */
  sleptUnder: t('Tariff {n}: you have won a run with it.', 'Tarifa {n}: ganaste una partida con ella.'),
  notYetUnder: t('You have not won a run with this one yet.', 'Con esta todavía no has ganado una partida.'),
  tricks: t('Tricks', 'Trucos'),
  stickers: t('Stickers', 'Calcomanías'),
  houseRules: t('House rules', 'Reglas de la casa'),
  notMet: t('You have not met this one yet.', 'Con esta todavía no te encuentras.'),
  /** The list of deeds is written on both sides of a sheet. */
  turnOver: t('Turn the sheet over', 'Voltear la hoja'),

  records: t('Records', 'Récords'),
  runs: t('Runs', 'Partidas'),
  wins: t('Won', 'Ganadas'),
  bestNight: t('Farthest night', 'Noche más lejana'),
  bestWatts: t('Most watts at once', 'Más watts de una vez'),
  streak: t('Wins in a row', 'Victorias seguidas'),
  daysInARow: t('Days in a row', 'Días seguidos'),

  /** At the end of the page about her sleep. */
  howToHear: t(
    'Make her so dizzy that she falls asleep, and listen.',
    'Maréala hasta que se duerma y escucha.',
  ),
  /** In her own hand, like the names of the subjects above it. */
  yourMouths: t('mouths from you', 'bocas que dibujaste'),
  herLipstick: t('Her own lipstick', 'Su propio labial'),
  itsColor: t('The color is called MOMMY.', 'El color se llama MAMI.'),
  yourDrawing: t('Drawn by you', 'La dibujaste tú'),
  /** What a click does: from now on this is her mouth in every run. */
  keepIt: t('Let her keep it on', 'Que juegue siempre así'),
  keepsIt: t('She wears it in every run.', 'Así juega en todas las partidas.'),
};

export const PAUSE = {
  goOn: t('Play on', 'Seguir jugando'),
  howItWorks: t('How it works', 'Cómo funciona'),
  giveUp: t('Give up', 'Rendirse'),
  where: t('Night {n}, round {round} of {rounds}', 'Noche {n}, ronda {round} de {rounds}'),
  counter: t("At Watt's, after night {n}", 'Con Watt, después de la noche {n}'),
  reallyGiveUp: t('End this run?', '¿Terminar esta partida?'),
  whatStays: t('What you have found stays yours.', 'Lo que encontraste sigue siendo tuyo.'),
  endIt: t('End it', 'Terminarla'),
  /** Below the way back to the title. */
  isSaved: t('Your run waits for you.', 'Tu partida te espera.'),

  /** Below the photo of her, once she could not hold her breath any longer. */
  sheMadeIt: t('She made it {n} seconds.', 'Aguantó {n} segundos.'),
};

/** What her painted mouth says about it. The paper has counted the seconds. */
export const OUT_OF_BREATH = [
  t('That was an HOUR!~', '¡Eso fue una HORA!~'),
  t('Mommy only stopped to look at YOU.', 'Mami solo paró para mirarte a TI.'),
  t('Your clock is BROKEN.', 'Tu reloj está MAL.'),
  t('I could do this ALL night.', 'Así aguanto TODA la noche.'),
  t('That one was only PRACTICE.', 'Esa fue de PRÁCTICA.'),
];

/** The photo at the end of a run, and the wall where all of them hang. */
export const ENDING = {
  fresh: t('New!', '¡Nuevo!'),
  count: t('{n} of {m} endings', '{n} de {m} finales'),
  missing: t('Still dark', 'Todavía a oscuras'),
  /** After a run, as something to aim at. */
  unseen: t('An unseen ending', 'Un final que te falta'),
  again: t('See it again', 'Verlo otra vez'),
};
