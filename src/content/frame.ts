/** Everything around a run: title, start page, result, collection, pause. It stands on white paper, so it is always true. */
import type { T } from '../engine/i18n.ts';
import { t } from './t.ts';

export const TITLE = {
  running: t('Night {n}, {string}', 'Noche {n}, {string}'),
  /** The run of the day. In Spanish a string is simply its lights: "las luces". */
  daily: t("Tonight's string", 'Las luces de hoy'),
  dailyNew: t('{string}, tariff {n}', '{string}, tarifa {n}'),
  dailyMoon: t('Full moon! {string}, tariff {n}', '¡Luna llena! {string}, tarifa {n}'),
  dailyDone: t('Today: night {n}, {watts} W', 'Hoy: noche {n}, {watts} W'),
  dailyWon: t('She sleeps already. {watts} W', 'Ella ya duerme. {watts} W'),
  collection: t('Collection', 'Colección'),
  /** Before a new run throws the running one away. */
  stillRunning: t('Your run is still on: night {n}.', 'Tu partida sigue en curso: noche {n}.'),
  newEndsOld: t('A new run ends it.', 'Una partida nueva la termina.'),
  newRun: t('New run', 'Partida nueva'),
  keepOld: t('Back to the old one', 'Volver a la otra'),
};

export const START = {
  heading: t('Which string tonight?', '¿Qué luces hoy?'),
  tariff: t('Tariff {n}', 'Tarifa {n}'),
  andBefore: t('Plus everything from the tariffs before.', 'Más todo lo de las tarifas anteriores.'),
  tariffLocked: t(
    'Opens when you win a run on tariff {n}.',
    'Se abre cuando ganes una partida con la tarifa {n}.',
  ),
  stringLocked: t('What opens it:', 'Para tenerlas:'),
  best: t('Night {n}', 'Noche {n}'),
  won: t('Won!', '¡Ganada!'),
  notYet: t('Never lit', 'Sin estrenar'),
  lightsOn: t('Lights on!', '¡A encender!'),
};

export const RESULT = {
  bill: t('Electricity bill', 'Recibo de luz'),
  night: t('Night {n}', 'Noche {n}'),
  mostWatts: t('the most you gave her at once', 'lo más que le diste de una vez'),
  liesCaught: t('Lies you caught', 'Mentiras que descubriste'),
  fooledYou: t('Fooled you most', 'Lo que más te engañó'),
  nobodyFooled: t('Nothing about her fooled you.', 'Nada de ella te engañó.'),
  lost: t('Lights out', 'Se fue la luz'),
  won: t('Sweet dreams', 'Dulces sueños'),
  record: t('Record!', '¡Récord!'),
  inARow: t('{n} runs won in a row', '{n} partidas ganadas seguidas'),
  firstTry: t("Tonight's string: this try counts.", 'Las luces de hoy: este intento cuenta.'),
  practice: t(
    "Tonight's string: only the first try counts.",
    'Las luces de hoy: solo cuenta el primer intento.',
  ),

  /** Watt sells them from the next run on. */
  newLamp: t("New lamp at Watt's", 'Lámpara nueva donde Watt'),
  newTrick: t("New trick at Watt's", 'Truco nuevo donde Watt'),
  newString: t('New string', 'Luces nuevas'),
  newTariff: t('New tariff', 'Tarifa nueva'),
  /** Lamps that were yours for the first time. */
  newOnYourWall: t('New on your wall', 'Nuevas en tu pared'),
  nearly: t('So close', 'Por poquito'),
  count: t('{have} of {need}', '{have} de {need}'),

  again: t('Again!', '¡Otra vez!'),
  anotherString: t('Another string', 'Otras luces'),
  toTitle: t('Title', 'Inicio'),
  stayUp: t('Stay up', 'Trasnochar'),
  stayUpWhy: t('No end. She keeps training.', 'Sin final. Ella sigue entrenando.'),
};

export const NOTE = {
  done: t('Done!', '¡Hecho!'),
  later: t(
    'Something new is waiting at the end of this run.',
    'Algo nuevo te espera al final de esta partida.',
  ),
};

export const COLLECTION = {
  lamps: t('Lamps', 'Lámparas'),
  things: t('Tricks and rules', 'Trucos y reglas'),
  deeds: t('Deeds', 'Hazañas'),
  her: t('Her', 'Ella'),
  count: t('{n} of {all}', '{n} de {all}'),
  unknown: t('Nobody has seen it yet', 'Nadie la ha visto aún'),
  needsDeed: t('What brings it here:', 'Lo que la trae aquí:'),
  askWatt: t('Watt has it now and then.', 'Watt la tiene de vez en cuando.'),
  neverOwned: t('You have seen it, but it was never yours.', 'La has visto, pero nunca fue tuya.'),
  tricks: t('Tricks', 'Trucos'),
  stickers: t('Stickers', 'Calcomanías'),
  houseRules: t('House rules', 'Reglas de la casa'),
  notMet: t('You have not met this one yet.', 'Con esta todavía no te encuentras.'),
  brings: t('It brought you:', 'Te trajo:'),
  willBring: t('Something new waits for it.', 'Algo nuevo te espera por esto.'),

  records: t('Records', 'Récords'),
  runs: t('Runs', 'Partidas'),
  wins: t('Won', 'Ganadas'),
  bestNight: t('Farthest night', 'Noche más lejana'),
  bestWatts: t('Most watts at once', 'Más vatios de una vez'),
  streak: t('Wins in a row', 'Victorias seguidas'),
  daysInARow: t('Days in a row', 'Días seguidos'),

  asleep: t('What she says in her sleep', 'Lo que dice dormida'),
  notAsleepYet: t(
    'Nothing yet. Make her so dizzy that she falls asleep, and listen.',
    'Nada todavía. Maréala hasta que se duerma y escucha.',
  ),
};

export const PAUSE = {
  goOn: t('Play on', 'Seguir jugando'),
  howItWorks: t('How it works', 'Cómo funciona'),
  giveUp: t('Give up', 'Rendirse'),
  where: t('Night {n}, round {round} of {rounds}', 'Noche {n}, ronda {round} de {rounds}'),
  counter: t("At Watt's counter, after night {n}", 'En el mostrador de Watt, tras la noche {n}'),
  reallyGiveUp: t('End this run?', '¿Terminar esta partida?'),
  whatStays: t('What you have found stays yours.', 'Lo que has encontrado sigue siendo tuyo.'),
  endIt: t('End it', 'Terminarla'),
  isSaved: t(
    'Your run is saved after every choice. It waits for you.',
    'Tu partida se guarda después de cada decisión. Te espera.',
  ),
};

/** Two sheets: how a round goes, and how a night goes. */
export const HOW_IT_WORKS = {
  round: t('A round', 'Una ronda'),
  roundSteps: [
    t(
      'Draw a card from her hand. If its partner lies in front of you, the pair charges your lamps with volts.',
      'Saca una carta de su mano. Si su pareja está frente a ti, el par carga tus lámparas con voltios.',
    ),
    t(
      'One of her cards is the Blackout. It takes the whole charge. Only your first card is free.',
      'Una de sus cartas es el Apagón. Se lleva toda la carga. Solo tu primera carta es gratis.',
    ),
    t(
      'Two parts of her point at a card and claim: that is the Blackout.',
      'Dos partes de ella señalan una carta y afirman: ese es el Apagón.',
    ),
  ],
  truth: t('Who tells the truth points at the Blackout.', 'Quien dice la verdad señala el Apagón.'),
  lie: t('Who lies points at a picture. Take that one!', 'Quien miente señala una imagen. ¡Toma esa!'),
  roundEnd: t(
    'Every lie you catch gives 1 amp. Flip the switch in time: volts times amps go to her head.',
    'Cada mentira descubierta da 1 amperio. Baja el interruptor a tiempo: voltios por amperios van a su cabeza.',
  ),
  night: t('A night', 'Una noche'),
  nightSteps: [
    t(
      'Fill her head before the moons run out. Then she falls asleep, and the night is yours.',
      'Llena su cabeza antes de que se acaben las lunas. Entonces se duerme y la noche es tuya.',
    ),
    t(
      'Still sober? She takes a lamp home, and the night starts again. That costs your spare fuse.',
      '¿Sigue sobria? Se lleva una lámpara y la noche empieza otra vez. Eso cuesta tu fusible de repuesto.',
    ),
    t('No fuse left: the lights go out. The run is over.', 'Sin fusible se va la luz. Se acabó la partida.'),
    t(
      'Watt pays with lamps for the dust from her wings. Lamps work from left to right.',
      'Watt cambia lámparas por el polvo de sus alas. Trabajan de izquierda a derecha.',
    ),
    t(
      'Red, rose, mint and violet lamps make her lie more. Lies are good for you.',
      'Las lámparas rojas, rosas, menta y violeta la hacen mentir más. Las mentiras te convienen.',
    ),
    t(
      'A lamp she has kissed works twice. If you lose the charge, it goes out for tonight.',
      'Una lámpara besada trabaja dos veces. Si pierdes la carga, se apaga por esta noche.',
    ),
  ],
};

interface Said {
  say: T;
}
interface Mumble {
  id: string;
  write: T;
}

/** What she says about the result. */
export const HER: { won: Said[]; wakesUp: Said[] } = {
  /** The lights are out, and she is very pleased with herself. */
  won: [
    { say: t('Mommy WINS!~ Who wants a hug?', '¡Mami GANA!~ ¿Quién quiere un abrazo?') },
    { say: t('Your lamps are coming home with MOMMY.~', 'Tus lámparas se van a casa con MAMI.~') },
    { say: t('Mommy sees VERY well in the dark.', 'Mami ve MUY bien en la oscuridad.') },
    { say: t('There, there. The bill was too BIG for you.', 'Ya, ya. Te quedó GRANDE el recibo.') },
  ],
  /** She had fallen asleep, and you have decided to stay up. */
  wakesUp: [
    { say: t('Mommy was only resting her EYES.', 'Mami solo descansaba los OJOS.') },
    { say: t('WHO turned the night back on?', '¿QUIÉN volvió a encender la noche?') },
  ],
};

/** What she says in her sleep. It is always true. */
export const MUMBLES: Mumble[] = [
  { id: 'spoon', write: t('the spoon started it.', 'empezó la cuchara.') },
  {
    id: 'chair',
    write: t('that chair is nice. it is by the lamp.', 'esa silla es buena. está junto a la lámpara.'),
  },
  { id: 'moon', write: t('i waved at the moon today. just in case.', 'hoy saludé a la luna. por si acaso.') },
  { id: 'count', write: t('i let you win once. not today.', 'una vez te dejé ganar. hoy no.') },
];
