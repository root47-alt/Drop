/**
 * Every lamp that can hang on your string: its name, what it says on the box, and what it does.
 *
 * To add a lamp, add an entry. The rule of thumb is "plus while you draw, times when you flip the switch":
 * that way every card stays a question.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { DeedId } from './deeds.ts';
import { isTonight, speaksTonight } from './houserules.ts';
import type { Colour, Lamp, Part, Picture, Round, Run } from './model.ts';
import { isLastNight } from './night.ts';
import { PICTURES, type PictureId } from './pictures.ts';
import { darkSockets } from './sockets.ts';
import type { StickerId } from './stickers.ts';
import { firstCardIsFree } from './tariffs.ts';

/** The moments at which lamps answer, always from left to right. */
export type Moment =
  | 'night'
  | 'deal'
  | 'pair'
  | 'lie'
  | 'truth'
  | 'switch'
  | 'jackpot'
  | 'blackout'
  | 'returned'
  | 'lost'
  | 'trick'
  | 'flop';

/** What a lamp sees and what it can do when its moment comes. */
export interface Flare {
  readonly run: Run;
  readonly round: Round;
  readonly lamp: Lamp;
  /** Pairs on the table, the new one included. */
  readonly pairs: number;
  /** Nobody pointed at this card. */
  readonly quiet: boolean;
  /** Somebody pointed at this card and nobody at the last one, or the other way round. */
  readonly changed: boolean;
  /** The picture of this pair, and the volts it brings. */
  readonly picture: PictureId | null;
  readonly worth: number;
  /** The sticker on this picture, if stickers count tonight. */
  readonly sticker: StickerId | null;
  /** This card was the first or the last one in her fan. */
  readonly atEnd: boolean;
  /** The part you have just caught, and the how manieth it is at this card. */
  readonly part: Part | null;
  readonly nth: number;
  /** This Blackout was the free first card. */
  readonly free: boolean;
  /** You took all six pictures. */
  readonly jackpot: boolean;
  readonly darkSockets: number;
  /** Rounds you did not need tonight. */
  readonly roundsLeft: number;
  /** True one time in so many. */
  chance(oneIn: number): boolean;
  volts(more: number): void;
  amps(more: number): void;
  times(factor: number): void;
  dust(more: number): void;
  grow(by: number): void;
  /** The lamp wears this number until the next round. */
  shows(number: number): void;
  /** The lamp is gone for good. */
  breaks(): void;
}

export interface LampKind {
  name: T;
  /** One sentence, always true. */
  text: T;
  colour: Colour;
  price: number;
  /** Watt has it only after this deed. Without one it is there from the first run on. */
  deed?: DeedId;
  /** It lives on the free first card. Watt does not sell it on a tariff that has none. */
  needsFreeCard?: boolean;
  /** Growing lamps carry a label with what they have collected, an egg timer one with the number it shows. */
  label?: 'V' | 'A' | 'pairs';
  /** It burns down after so many rounds. `grown` says how many are left. */
  burnsFor?: number;
  on: Partial<Record<Moment, (flare: Flare) => void>>;
  /** Can it do anything at all in the round that has just been dealt? Most lamps always can. */
  canWork?: (run: Run, lamp: Lamp) => boolean;
}

const lamp = (kind: LampKind): LampKind => kind;
const liesOf = (round: Round, part: Part): number => round.caught.filter((caught) => caught === part).length;

/** What some lamps need before they can do anything. */
const speaks =
  (part: Part) =>
  (run: Run): boolean =>
    speaksTonight(run, part);
const inHerFan =
  (isRight: (picture: Picture) => boolean) =>
  ({ table }: Run): boolean =>
    table.fan.some(({ picture }) => picture && isRight(picture));
const canHearYou = (run: Run): boolean => !isTonight(run, 'earsShut') || run.tricks.includes('letter');
/** On the last night of the week nobody buys anything any more. Only a piggy lamp still turns dust into light. */
const canSpendDust = (run: Run): boolean =>
  !isLastNight(run) || run.sockets.some((lamp) => lamp?.id === 'piggy');

/** What a disco ball does with no, one, two, three and four different parts caught. */
const DISCO: readonly number[] = [1, 1, 1, 2, 4];

const startsWithFourVolts = { deal: (flare: Flare) => flare.volts(4) };
const FOUR_VOLTS = t('Every round starts with +4 V.', 'Cada ronda empieza con +4 V.');

export const LAMPS = {
  // Plain bulbs. You start with some of them, Watt does not sell them.
  warm: lamp({
    name: t('Warm bulb', 'Foco cálido'),
    text: FOUR_VOLTS,
    colour: 'clear',
    price: 2,
    on: startsWithFourVolts,
  }),
  red: lamp({
    name: t('Red bulb', 'Foco rojo'),
    text: FOUR_VOLTS,
    colour: 'red',
    price: 2,
    on: startsWithFourVolts,
  }),
  rose: lamp({
    name: t('Rose bulb', 'Foco rosa'),
    text: FOUR_VOLTS,
    colour: 'rose',
    price: 2,
    on: startsWithFourVolts,
  }),
  mint: lamp({
    name: t('Mint bulb', 'Foco menta'),
    text: FOUR_VOLTS,
    colour: 'mint',
    price: 2,
    on: startsWithFourVolts,
  }),
  violet: lamp({
    name: t('Violet bulb', 'Foco violeta'),
    text: FOUR_VOLTS,
    colour: 'violet',
    price: 2,
    on: startsWithFourVolts,
  }),

  // One part of her.
  eye: lamp({
    name: t('Eye bulb', 'Foco con ojo'),
    text: t('Each lie of her eyes: +10 A.', 'Cada mentira de sus ojos: +10 A.'),
    colour: 'rose',
    price: 4,
    on: { lie: (flare) => flare.part === 'eyes' && flare.amps(10) },
    canWork: speaks('eyes'),
  }),
  radio: lamp({
    name: t('Radio lamp', 'Lámpara radio'),
    text: t('Each lie of her antennae: +20 V.', 'Cada mentira de sus antenas: +20 V.'),
    colour: 'mint',
    price: 4,
    on: { lie: (flare) => flare.part === 'antennae' && flare.volts(20) },
    canWork: speaks('antennae'),
  }),
  moth: lamp({
    name: t('Moth lamp', 'Foco con polilla'),
    text: t('Each lie of her wings: +6 A and 1 dust.', 'Cada mentira de sus alas: +6 A y 1 de polvo.'),
    colour: 'violet',
    price: 4,
    on: {
      lie: (flare) => {
        if (flare.part !== 'wings') return;
        flare.amps(6);
        flare.dust(1);
      },
    },
    canWork: speaks('wings'),
  }),
  lipstick: lamp({
    name: t('Lipstick lamp', 'Lámpara labial'),
    text: t(
      'Switch, two lies of her mouth: x2, three: x3, four: x4 ...',
      'Interruptor, dos mentiras de su boca: x2, tres: x3, cuatro: x4...',
    ),
    colour: 'red',
    price: 7,
    deed: 'mouth',
    on: { switch: (flare) => flare.times(Math.max(1, liesOf(flare.round, 'mouth'))) },
  }),
  spot: lamp({
    name: t('Spotlight', 'Reflector'),
    text: t(
      'Catch the same part twice in a row: +12 A.',
      'Pesca a la misma parte dos veces seguidas: +12 A.',
    ),
    colour: 'clear',
    price: 5,
    on: { lie: (flare) => flare.part === flare.round.caught.at(-2) && flare.amps(12) },
  }),

  // Every lie.
  neon: lamp({
    name: t('Neon bolt', 'Rayo de neón'),
    text: t('Each lie you catch: +3 A.', 'Cada mentira que pesques: +3 A.'),
    colour: 'rose',
    price: 6,
    on: { lie: (flare) => flare.amps(3) },
  }),
  strobe: lamp({
    name: t('Strobe', 'Flash'),
    text: t('Two lies on one card: +30 A.', 'Dos mentiras en una sola carta: +30 A.'),
    colour: 'rose',
    price: 5,
    on: { lie: (flare) => flare.nth === 2 && flare.amps(30) },
  }),
  siren: lamp({
    name: t('Siren', 'Sirena'),
    text: t('Switch, with four lies or more: x3.', 'Interruptor, con cuatro mentiras o más: x3.'),
    colour: 'red',
    price: 7,
    on: { switch: (flare) => flare.round.caught.length >= 4 && flare.times(3) },
  }),
  disco: lamp({
    name: t('Disco ball', 'Bola disco'),
    text: t(
      'Switch, three different parts caught: x2, all four: x4.',
      'Interruptor, si pescaste a tres partes: x2, a las cuatro: x4.',
    ),
    colour: 'violet',
    price: 8,
    deed: 'confession',
    on: { switch: (flare) => flare.times(DISCO[new Set(flare.round.caught).size]) },
  }),
  grow: lamp({
    name: t('Grow light', 'Luz para plantas'),
    text: t(
      'Each lie you catch: +1 V in every later round.',
      'Cada mentira que pesques: +1 V en todas las rondas siguientes.',
    ),
    colour: 'violet',
    price: 5,
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), lie: (flare) => flare.grow(1) },
  }),

  // Quiet cards.
  ghost: lamp({
    name: t('Night light', 'Luz de noche'),
    text: t('Each card nobody points at: +16 V.', 'Cada carta que nadie señala: +16 V.'),
    colour: 'clear',
    price: 4,
    on: { pair: (flare) => flare.quiet && flare.volts(16) },
  }),
  banker: lamp({
    name: t('Reading lamp', 'Lámpara de lectura'),
    text: t(
      'Quiet cards in a row: +2 A, then +4 A, +6 A ...',
      'Cartas calladas seguidas: +2 A, luego +4 A, +6 A...',
    ),
    colour: 'mint',
    price: 5,
    on: { pair: (flare) => flare.quiet && flare.amps(2 * flare.round.quiet) },
  }),
  traffic: lamp({
    name: t('Traffic light', 'Semáforo'),
    text: t(
      'A quiet card after a pointed one, or the other way round: +8 A.',
      'Una carta callada después de una señalada, o al revés: +8 A.',
    ),
    colour: 'mint',
    price: 5,
    on: { pair: (flare) => flare.changed && flare.amps(8) },
  }),

  // Going deep.
  cellar: lamp({
    name: t('Cellar lamp', 'Lámpara de sótano'),
    text: t('Each pair from the fourth on: +5 A.', 'Cada par desde el cuarto: +5 A.'),
    colour: 'violet',
    price: 6,
    on: { pair: (flare) => flare.pairs >= 4 && flare.amps(5) },
  }),
  lighthouse: lamp({
    name: t('Lighthouse', 'Faro'),
    text: t('Each pair: +2 V for every pair before it.', 'Cada par: +2 V por cada par anterior.'),
    colour: 'rose',
    price: 5,
    on: { pair: (flare) => flare.volts(2 * (flare.pairs - 1)) },
  }),
  toast: lamp({
    name: t('Toast bulb', 'Foco tostador'),
    text: t('The fourth pair counts three times.', 'El cuarto par cuenta triple.'),
    colour: 'mint',
    price: 5,
    on: {},
  }),
  moon: lamp({
    name: t('Moon lamp', 'Lámpara de luna'),
    text: t('Jackpot: x3 on top.', 'Premio mayor: x3 además.'),
    colour: 'violet',
    price: 8,
    deed: 'jackpots',
    on: { jackpot: (flare) => flare.times(3) },
  }),
  lava: lamp({
    name: t('Lava lamp', 'Lámpara de lava'),
    text: t(
      'Switch: +2 A for each pair you made tonight.',
      'Interruptor: +2 A por cada par que hiciste esta noche.',
    ),
    colour: 'violet',
    price: 5,
    on: { switch: (flare) => flare.amps(2 * flare.run.pairsTonight) },
  }),

  // Stopping early.
  timer: lamp({
    name: t('Egg timer', 'Reloj de cocina'),
    text: t(
      'Shows a new number every round. Switch after exactly so many pairs: x4.',
      'Cada ronda muestra otro número. Interruptor justo después de esos pares: x4.',
    ),
    colour: 'rose',
    price: 6,
    label: 'pairs',
    on: {
      deal: (flare) => flare.shows(flare.round.timer),
      switch: (flare) => flare.pairs === flare.round.timer && flare.times(4),
    },
  }),
  doorbell: lamp({
    name: t('Doorbell', 'Timbre'),
    text: t('The first pair of a round: +20 V.', 'El primer par de cada ronda: +20 V.'),
    colour: 'red',
    price: 4,
    on: { pair: (flare) => flare.pairs === 1 && flare.volts(20) },
  }),
  exit: lamp({
    name: t('Exit sign', 'Letrero de salida'),
    text: t(
      'Each time you flip the switch: +10 V in every later round.',
      'Cada vez que uses el interruptor: +10 V en todas las rondas siguientes.',
    ),
    colour: 'mint',
    price: 5,
    label: 'V',
    on: {
      deal: (flare) => flare.volts(flare.lamp.grown),
      switch: (flare) => !flare.jackpot && flare.grow(10),
    },
  }),
  sunrise: lamp({
    name: t('Sunrise lamp', 'Lámpara amanecer'),
    text: t(
      'Starts with +8 A for every round already played tonight.',
      'Empieza con +8 A por cada ronda ya jugada esta noche.',
    ),
    colour: 'rose',
    price: 5,
    deed: 'comeback',
    on: { deal: (flare) => flare.amps(8 * flare.run.round) },
    canWork: (run) => run.round > 0,
  }),

  // The dark.
  saver: lamp({
    name: t('Energy saver', 'Foco ahorrador'),
    text: t(
      'Every round starts with +3 A for each dark socket.',
      'Cada ronda empieza con +3 A por cada enchufe a oscuras.',
    ),
    colour: 'clear',
    price: 5,
    on: { deal: (flare) => flare.amps(3 * flare.darkSockets) },
    canWork: (run) => darkSockets(run) > 0,
  }),
  fireflies: lamp({
    name: t('Firefly jar', 'Frasco de luciérnagas'),
    text: t('Switch, with three lights or fewer: x5.', 'Interruptor, con tres luces o menos: x5.'),
    colour: 'clear',
    price: 6,
    deed: 'dark',
    on: { switch: (flare) => litLamps(flare.run).length <= 3 && flare.times(5) },
    canWork: (run) => litLamps(run).length <= 3,
  }),

  // Short lives.
  candle: lamp({
    name: t('Candle bulb', 'Foco vela'),
    text: t('Switch: x3. Burns down after four rounds.', 'Interruptor: x3. Se consume en cuatro rondas.'),
    colour: 'clear',
    price: 5,
    burnsFor: 4,
    on: { switch: (flare) => flare.times(3) },
  }),
  taped: lamp({
    name: t('Taped bulb', 'Foco con cinta'),
    text: t(
      'Switch: x2. Lose a round, and it breaks for good.',
      'Interruptor: x2. Si pierdes una ronda, se rompe para siempre.',
    ),
    colour: 'clear',
    price: 4,
    on: { switch: (flare) => flare.times(2), lost: (flare) => flare.breaks() },
  }),

  // Blackouts and lost rounds.
  fuse: lamp({
    name: t('Glass fuse', 'Fusible de vidrio'),
    text: t(
      'Lose a round: half the charge still reaches her, and no lamp goes out.',
      'Si pierdes una ronda, la mitad de la carga igual le llega, y no se apaga ningún foco.',
    ),
    colour: 'mint',
    price: 4,
    on: {},
  }),
  spark: lamp({
    name: t('Spark bulb', 'Foco chispa'),
    text: t(
      'Each Blackout you take: +2 A in every later round.',
      'Cada Apagón que saques: +2 A en todas las rondas siguientes.',
    ),
    colour: 'red',
    price: 6,
    deed: 'bigLoss',
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), blackout: (flare) => flare.grow(2) },
  }),
  battery: lamp({
    name: t('Battery lamp', 'Lámpara de pilas'),
    text: t(
      'Each round you lose: +8 V in every later one.',
      'Cada ronda que pierdas: +8 V en todas las siguientes.',
    ),
    colour: 'clear',
    price: 4,
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), lost: (flare) => flare.grow(8) },
  }),
  black: lamp({
    name: t('Black light', 'Luz negra'),
    text: t('Take the Blackout as your free card: +12 A.', 'Saca el Apagón como carta gratis: +12 A.'),
    colour: 'violet',
    price: 5,
    needsFreeCard: true,
    on: { blackout: (flare) => flare.free && flare.amps(12) },
    canWork: ({ table }) => table.free,
  }),
  ship: lamp({
    name: t('Ship lantern', 'Farol de barco'),
    text: t(
      'After a lost round the next one starts with all its volts.',
      'Después de una ronda perdida, la siguiente empieza con todos sus voltios.',
    ),
    colour: 'mint',
    price: 5,
    deed: 'eightRules',
    label: 'V',
    on: {
      lost: (flare) => flare.grow(flare.round.meter.volts - flare.lamp.grown),
      deal: (flare) => flare.volts(flare.lamp.grown),
      switch: (flare) => flare.grow(-flare.lamp.grown),
    },
  }),
  phone: lamp({
    name: t('Telephone lamp', 'Lámpara teléfono'),
    text: t(
      'Switch, if she took a Blackout back: x3.',
      'Interruptor, si ella recibió de vuelta un Apagón: x3.',
    ),
    colour: 'red',
    price: 6,
    deed: 'returned',
    on: { switch: (flare) => flare.round.returned > 0 && flare.times(3) },
    canWork: canHearYou,
  }),

  // Dust.
  gold: lamp({
    name: t('Gold bulb', 'Foco de oro'),
    text: t('Switch with a caught lie: 2 dust.', 'Interruptor con una mentira pescada: 2 de polvo.'),
    colour: 'clear',
    price: 3,
    on: { switch: (flare) => flare.round.caught.length > 0 && flare.dust(2) },
    canWork: canSpendDust,
  }),
  piggy: lamp({
    name: t('Piggy lamp', 'Lámpara alcancía'),
    text: t('Switch: +3 A for each dust you own.', 'Interruptor: +3 A por cada polvo que tengas.'),
    colour: 'rose',
    price: 5,
    deed: 'rich',
    on: { switch: (flare) => flare.amps(3 * flare.run.dust) },
    canWork: (run) => run.dust > 0,
  }),

  // The string itself.
  fairy: lamp({
    name: t('Fairy lights', 'Lucecitas'),
    text: t('Does what the lamp on its left does.', 'Hace lo mismo que la lámpara de su izquierda.'),
    colour: 'violet',
    price: 6,
    deed: 'fullString',
    on: {},
  }),
  kisses: lamp({
    name: t('Kissed bulb', 'Foco besado'),
    text: t('She kisses one more lamp in every round.', 'Ella besa una lámpara más en cada ronda.'),
    colour: 'red',
    price: 4,
    deed: 'kissedOut',
    on: {},
  }),
  heart: lamp({
    name: t('Heart bulb', 'Foco corazón'),
    text: t(
      'Kissed lamps work three times, not twice.',
      'Las lámparas besadas funcionan tres veces, no dos.',
    ),
    colour: 'rose',
    price: 5,
    on: {},
  }),
  twin: lamp({
    name: t('Twin bulb', 'Foco gemelo'),
    text: t(
      'Switch: +6 A for each lamp in your most common color.',
      'Interruptor: +6 A por cada lámpara de tu color más repetido.',
    ),
    colour: 'violet',
    price: 5,
    on: { switch: (flare) => flare.amps(6 * mostCommonColour(flare.run)) },
  }),
  prism: lamp({
    name: t('Prism', 'Prisma'),
    text: t(
      'Switch: x3 if red, rose, mint and violet all burn.',
      'Interruptor: x3 si están prendidos rojo, rosa, menta y violeta.',
    ),
    colour: 'clear',
    price: 6,
    on: { switch: (flare) => allColoursBurn(flare.run) && flare.times(3) },
    canWork: (run) => allColoursBurn(run),
  }),
  snail: lamp({
    name: t('Snail lamp', 'Lámpara caracol'),
    text: t(
      'Every round starts with +5 A for each night you have had it.',
      'Cada ronda empieza con +5 A por cada noche que lleva contigo.',
    ),
    colour: 'mint',
    price: 5,
    label: 'A',
    on: { night: (flare) => flare.grow(5), deal: (flare) => flare.amps(flare.lamp.grown) },
  }),
  globe: lamp({
    name: t('Snow globe', 'Bola de nieve'),
    text: t(
      'Switch: a third of your volts stays for the next round.',
      'Interruptor: un tercio de tus voltios se queda para la siguiente ronda.',
    ),
    colour: 'clear',
    price: 5,
    label: 'V',
    on: {
      switch: (flare) => flare.grow(Math.floor(flare.round.meter.volts / 3)),
      deal: (flare) => flare.volts(flare.lamp.grown),
      pair: (flare) => flare.pairs === 1 && flare.grow(-flare.lamp.grown),
    },
  }),
  lantern: lamp({
    name: t('Paper lantern', 'Farolito de papel'),
    text: t('Each pair with a sticker: +10 A.', 'Cada par con una calcomanía: +10 A.'),
    colour: 'red',
    price: 4,
    on: { pair: (flare) => flare.sticker && flare.amps(10) },
    canWork: (run) => !isTonight(run, 'cleanBacks') && inHerFan(({ sticker }) => !!sticker)(run),
  }),

  // Luck, places and favourite pictures.
  dice: lamp({
    name: t('Dice lamp', 'Lámpara dado'),
    text: t('Each pair: one time in four, x2.', 'Cada par: una de cada cuatro veces, x2.'),
    colour: 'clear',
    price: 6,
    deed: 'fifteenLamps',
    on: { pair: (flare) => flare.chance(4) && flare.times(2) },
  }),
  arrow: lamp({
    name: t('Arrow sign', 'Letrero de flechas'),
    text: t(
      'A card from the left or right end of her fan: +4 A.',
      'Una carta de la orilla izquierda o derecha de su abanico: +4 A.',
    ),
    colour: 'red',
    price: 5,
    on: { pair: (flare) => flare.atEnd && flare.amps(4) },
  }),
  dollhouse: lamp({
    name: t('Dollhouse', 'Casita de muñecas'),
    text: t('Each pair with 1 V: +10 A.', 'Cada par de 1 V: +10 A.'),
    colour: 'rose',
    price: 4,
    on: { pair: (flare) => flare.worth === 1 && flare.amps(10) },
    canWork: inHerFan(({ id }) => PICTURES[id].volts === 1),
  }),
  cat: lamp({
    name: t('Cat lamp', 'Lámpara gato'),
    text: t('The pair of cats: x3.', 'El par de gatos: x3.'),
    colour: 'violet',
    price: 4,
    deed: 'fourStickers',
    on: { pair: (flare) => flare.picture === 'cat' && flare.times(3) },
    canWork: inHerFan(({ id }) => id === 'cat'),
  }),
  cuckoo: lamp({
    name: t('Cuckoo clock', 'Reloj cucú'),
    text: t('Every third pair of the night counts twice.', 'Cada tercer par de la noche cuenta doble.'),
    colour: 'mint',
    price: 5,
    deed: 'eightNights',
    on: {},
  }),

  // What she says.
  ring: lamp({
    name: t('Ring light', 'Aro de luz'),
    text: t('Each tag that told the truth: +4 A.', 'Cada etiqueta que dijo la verdad: +4 A.'),
    colour: 'clear',
    price: 5,
    on: { truth: (flare) => flare.amps(4) },
  }),
  pumpkin: lamp({
    name: t('Pumpkin lantern', 'Calabaza'),
    text: t('Switch, if you caught nobody: x5.', 'Interruptor, si no pescaste a nadie: x5.'),
    colour: 'clear',
    price: 5,
    deed: 'blind',
    on: { switch: (flare) => flare.round.caught.length === 0 && flare.times(5) },
  }),
  microphone: lamp({
    name: t('Microphone', 'Micrófono'),
    text: t(
      'Each word that works: +10 V in every later round.',
      'Cada palabra que funcione: +10 V en todas las rondas siguientes.',
    ),
    colour: 'red',
    price: 5,
    deed: 'manyReturned',
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), returned: (flare) => flare.grow(10) },
    canWork: (run, { grown }) => grown > 0 || canHearYou(run),
  }),

  // Early and late in the night.
  sparkler: lamp({
    name: t('Sparkler', 'Luz de bengala'),
    text: t(
      'Switch, in the first round of a night: x3.',
      'Interruptor, en la primera ronda de la noche: x3.',
    ),
    colour: 'rose',
    price: 6,
    deed: 'firstRound',
    on: { switch: (flare) => flare.run.round === 0 && flare.times(3) },
    canWork: (run) => run.round === 0,
  }),
  emergency: lamp({
    name: t('Emergency light', 'Luz de emergencia'),
    text: t('Switch, in the last round of a night: x3.', 'Interruptor, en la última ronda de la noche: x3.'),
    colour: 'red',
    price: 5,
    deed: 'lastRound',
    on: { switch: (flare) => flare.run.round === flare.run.rounds - 1 && flare.times(3) },
    canWork: (run) => run.round === run.rounds - 1,
  }),
  bicycle: lamp({
    name: t('Bicycle lamp', 'Luz de bicicleta'),
    text: t(
      'Each round you have left when she flops: +2 A in every later one.',
      'Cada ronda que te sobre cuando ella caiga: +2 A en todas las siguientes.',
    ),
    colour: 'mint',
    price: 5,
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), flop: (flare) => flare.grow(2 * flare.roundsLeft) },
  }),
  bus: lamp({
    name: t('Bus lamp', 'Lámpara autobús'),
    text: t(
      'Each round you do not lose: +3 A in every later one. Lose one: back to zero.',
      'Cada ronda que no pierdas: +3 A en todas las siguientes. Si pierdes una: vuelve a cero.',
    ),
    colour: 'red',
    price: 5,
    deed: 'twentyNights',
    label: 'A',
    on: {
      deal: (flare) => flare.amps(flare.lamp.grown),
      switch: (flare) => flare.grow(3),
      lost: (flare) => flare.grow(-flare.lamp.grown),
    },
  }),

  // Collecting.
  stars: lamp({
    name: t('Star projector', 'Proyector de estrellas'),
    text: t(
      'Each jackpot: +3 A in every later round.',
      'Cada premio mayor: +3 A en todas las rondas siguientes.',
    ),
    colour: 'violet',
    price: 5,
    deed: 'manyJackpots',
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), jackpot: (flare) => flare.grow(3) },
  }),
  tophat: lamp({
    name: t('Top hat', 'Sombrero de copa'),
    text: t(
      'Each trick you use: +6 A in every later round.',
      'Cada truco que uses: +6 A en todas las rondas siguientes.',
    ),
    colour: 'violet',
    price: 5,
    deed: 'tricks',
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), trick: (flare) => flare.grow(6) },
    canWork: (run, { grown }) => grown > 0 || run.tricks.length > 0,
  }),
  cone: lamp({
    name: t('Road works lamp', 'Luz de obra'),
    text: t(
      'Switch: +6 A for each house rule of this run.',
      'Interruptor: +6 A por cada regla de la casa de esta partida.',
    ),
    colour: 'clear',
    price: 5,
    deed: 'dared',
    on: { switch: (flare) => flare.amps(6 * flare.run.pastRules.length) },
    canWork: (run) => run.pastRules.length > 0,
  }),
  genie: lamp({
    name: t('Magic oil lamp', 'Lámpara maravillosa'),
    text: t('Every night: 2 dust.', 'Cada noche: 2 de polvo.'),
    colour: 'violet',
    price: 4,
    deed: 'fiveTricks',
    on: { night: (flare) => flare.dust(2) },
  }),
  plasma: lamp({
    name: t('Plasma ball', 'Bola de plasma'),
    text: t('Dust for too much light counts twice.', 'El polvo por luz de más cuenta doble.'),
    colour: 'violet',
    price: 4,
    deed: 'hugeOverload',
    on: {},
    canWork: canSpendDust,
  }),
  bag: lamp({
    name: t('Shop sign', 'Letrero de tienda'),
    text: t(
      "At Watt's, the first look at other goods is free.",
      'Con Watt, pedir otras cosas es gratis la primera vez.',
    ),
    colour: 'clear',
    price: 2,
    on: {},
  }),

  // The rules themselves.
  chandelier: lamp({
    name: t('Chandelier', 'Candelabro'),
    text: t('Switch: +4 A for each lamp that burns.', 'Interruptor: +4 A por cada lámpara prendida.'),
    colour: 'rose',
    price: 5,
    deed: 'halfway',
    on: { switch: (flare) => flare.amps(4 * litLamps(flare.run).length) },
  }),
  transformer: lamp({
    name: t('Transformer', 'Transformador'),
    text: t('Switch: +1 A for every 2 V.', 'Interruptor: +1 A por cada 2 V.'),
    colour: 'clear',
    price: 6,
    deed: 'bigCharge',
    on: { switch: (flare) => flare.amps(Math.floor(flare.round.meter.volts / 2)) },
  }),
  ufo: lamp({
    name: t('UFO', 'Ovni'),
    text: t(
      'Once a night, the Blackout flies back to her by itself.',
      'Una vez por noche, el Apagón regresa volando a ella.',
    ),
    colour: 'mint',
    price: 7,
    deed: 'unlucky',
    // It counts its flights of tonight.
    on: { night: (flare) => flare.grow(-flare.lamp.grown) },
  }),
  mirror: lamp({
    name: t('Vanity mirror', 'Espejo de tocador'),
    text: t('Does what the lamp on its right does.', 'Hace lo mismo que la lámpara de su derecha.'),
    colour: 'rose',
    price: 6,
    deed: 'hugeCharge',
    on: {},
  }),
  keyhole: lamp({
    name: t('Keyhole', 'Ojo de la cerradura'),
    text: t('In every round, one of her cards lies open.', 'En cada ronda, una de sus cartas está abierta.'),
    colour: 'clear',
    price: 5,
    deed: 'lastNight',
    on: {},
  }),
  rainbow: lamp({
    name: t('Rainbow bulb', 'Foco arcoíris'),
    text: t('Counts as every color.', 'Cuenta como todos los colores.'),
    colour: 'every',
    price: 5,
    deed: 'fourColours',
    on: {},
  }),
} satisfies Record<string, LampKind>;

export type LampId = keyof typeof LAMPS;
export const LAMP_IDS = Object.keys(LAMPS) as LampId[];
export const PLAIN_LAMPS: readonly LampId[] = ['warm', 'red', 'rose', 'mint', 'violet'];

export const lampKind = (id: LampId): LampKind => LAMPS[id];

/** Can Watt sell this lamp on this tariff? A plain bulb hangs on every string already. */
export const isForSale = (id: LampId, tariff: number): boolean =>
  !PLAIN_LAMPS.includes(id) && (!lampKind(id).needsFreeCard || firstCardIsFree(tariff));

const litLamps = (run: Run): Lamp[] => run.sockets.filter((lamp): lamp is Lamp => !!lamp && !lamp.dark);

const GLASS_COLOURS: readonly Colour[] = ['red', 'rose', 'mint', 'violet'];
const isOfColour = (lamp: Lamp, colour: Colour): boolean =>
  [colour, 'every'].includes(lampKind(lamp.id).colour);

/** How many of the four colours burn on the string. */
export const coloursOnString = (run: Run): number =>
  GLASS_COLOURS.filter((colour) => litLamps(run).some((lamp) => isOfColour(lamp, colour))).length;

const allColoursBurn = (run: Run): boolean => coloursOnString(run) === GLASS_COLOURS.length;

/** How many lamps burn in the colour you have most of. */
const mostCommonColour = (run: Run): number =>
  Math.max(...GLASS_COLOURS.map((colour) => litLamps(run).filter((lamp) => isOfColour(lamp, colour)).length));
