/**
 * Every lamp that can hang on your string: its name, what it says on the box, and what it does.
 *
 * To add a lamp, add an entry. The rule of thumb is "plus while you draw, times when you flip the switch":
 * that way every card stays a question.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { DeedId } from './deeds.ts';
import { isTonight, speaksTonight, type HouseRuleId } from './houserules.ts';
import type { Colour, Lamp, Part, Picture, Round, Run } from './model.ts';
import { isLastNight } from './night.ts';
import { PICTURES, type PictureId } from './pictures.ts';
import { darkSockets, litSockets } from './sockets.ts';
import type { StickerId } from './stickers.ts';
import { termsOf } from './tariffs.ts';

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
  /** It does nothing in a night with this house rule. Watt says so before you pay for it. */
  uselessWith?: HouseRuleId;
  /** Growing lamps carry a label with what they have collected. */
  label?: 'V' | 'A';
  /** What it counts while you play, for the little paper beside it: "3/5", or "x3" for what it is going to do. */
  tally?: (run: Run, lamp: Lamp) => string;
  /** It burns down after so many rounds. `grown` says how many are left. */
  burnsFor?: number;
  on: Partial<Record<Moment, (flare: Flare) => void>>;
  /** Is there anything left in this round that it can do? Most lamps always have something. */
  canWork?: (run: Run, lamp: Lamp) => boolean;
}

const lamp = (kind: LampKind): LampKind => kind;
const liesOf = (round: Round, part: Part): number => round.caught.filter((caught) => caught === part).length;
const partsCaught = ({ caught }: Round): number => new Set(caught).size;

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
    text: t('Each lie you catch from her eyes: +10 A.', 'Cada mentira de sus ojos que atrapas: +10 A.'),
    colour: 'rose',
    price: 3,
    on: { lie: (flare) => flare.part === 'eyes' && flare.amps(10) },
    uselessWith: 'eyesShut',
    canWork: speaks('eyes'),
  }),
  radio: lamp({
    name: t('Radio lamp', 'Lámpara radio'),
    text: t(
      'Each lie you catch from her antennae: +20 V.',
      'Cada mentira de sus antenas que atrapas: +20 V.',
    ),
    colour: 'mint',
    price: 5,
    on: { lie: (flare) => flare.part === 'antennae' && flare.volts(20) },
    uselessWith: 'flatAntennae',
    canWork: speaks('antennae'),
  }),
  moth: lamp({
    name: t('Moth lamp', 'Foco con polilla'),
    text: t(
      'Each lie you catch from her wings: +6 A and 1 dust.',
      'Cada mentira de sus alas que atrapas: +6 A y 1 de polvo.',
    ),
    colour: 'violet',
    price: 3,
    on: {
      lie: (flare) => {
        if (flare.part !== 'wings') return;
        flare.amps(6);
        flare.dust(1);
      },
    },
    uselessWith: 'foldedWings',
    canWork: speaks('wings'),
  }),
  lipstick: lamp({
    name: t('Lipstick lamp', 'Lámpara labial'),
    text: t(
      'Catch her mouth twice in a round: amps x2 at the switch. Three times: x3...',
      'Atrapa a su boca dos veces en una ronda: amperes x2 al bajar el interruptor. Tres: x3...',
    ),
    colour: 'red',
    price: 8,
    deed: 'mouth',
    on: { switch: (flare) => flare.times(Math.max(1, liesOf(flare.round, 'mouth'))) },
    tally: ({ table }) => {
      const lies = liesOf(table, 'mouth');
      return lies < 2 ? `${lies}/2` : `x${lies}`;
    },
  }),
  spot: lamp({
    name: t('Spotlight', 'Reflector'),
    text: t(
      'In one round, catch the same part twice in a row: +12 A.',
      'En una ronda, atrapa a la misma parte dos veces seguidas: +12 A.',
    ),
    colour: 'clear',
    price: 3,
    on: { lie: (flare) => flare.part === flare.round.caught.at(-2) && flare.amps(12) },
  }),

  // Every lie.
  neon: lamp({
    name: t('Neon bolt', 'Rayo de neón'),
    text: t('Each lie you catch: +3 A.', 'Cada mentira que atrapas: +3 A.'),
    colour: 'rose',
    price: 4,
    on: { lie: (flare) => flare.amps(3) },
  }),
  strobe: lamp({
    name: t('Strobe', 'Estrobo'),
    text: t('Catch two lies with one card: +30 A.', 'Atrapa dos mentiras con una sola carta: +30 A.'),
    colour: 'rose',
    price: 3,
    on: { lie: (flare) => flare.nth === 2 && flare.amps(30) },
  }),
  siren: lamp({
    name: t('Siren', 'Sirena'),
    text: t(
      'At the switch: amps x3 if you caught five lies or more this round.',
      'Atrapa cinco mentiras en una ronda: amperes x3 al bajar el interruptor.',
    ),
    colour: 'red',
    price: 8,
    on: { switch: (flare) => flare.round.caught.length >= 5 && flare.times(3) },
    tally: ({ table }) => `${Math.min(5, table.caught.length)}/5`,
  }),
  disco: lamp({
    name: t('Disco ball', 'Bola disco'),
    text: t(
      'Catch three parts of her in a round: amps x2 at the switch. All four: x4.',
      'Atrapa a tres partes en una ronda: amperes x2 al bajar el interruptor. Cuatro: x4.',
    ),
    colour: 'violet',
    price: 8,
    deed: 'confession',
    on: { switch: (flare) => flare.times(DISCO[partsCaught(flare.round)]) },
    tally: ({ table }) => `${partsCaught(table)}/4`,
  }),
  grow: lamp({
    name: t('Grow light', 'Luz para plantas'),
    text: t(
      'Each lie you catch: +1 V in every round from then on.',
      'Cada mentira que atrapas: +1 V en cada ronda de ahí en adelante.',
    ),
    colour: 'violet',
    price: 4,
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), lie: (flare) => flare.grow(1) },
  }),

  // Quiet cards.
  ghost: lamp({
    name: t('Night light', 'Luz de noche'),
    text: t('Each pair from a card without a tag: +16 V.', 'Cada par de una carta sin papelito: +16 V.'),
    colour: 'clear',
    price: 5,
    on: { pair: (flare) => flare.quiet && flare.volts(16) },
  }),
  banker: lamp({
    name: t('Reading lamp', 'Lámpara de lectura'),
    text: t(
      'Cards without a tag, one after the other: +3 A, then +6 A, +9 A...',
      'Cartas sin papelito, una tras otra: +3 A, luego +6 A, +9 A...',
    ),
    colour: 'mint',
    price: 3,
    on: { pair: (flare) => flare.quiet && flare.amps(3 * flare.round.quiet) },
  }),
  traffic: lamp({
    name: t('Traffic light', 'Semáforo'),
    text: t(
      'A card with a tag after one without, or the other way around: +8 A.',
      'Cada vez que cambias entre carta con papelito y carta sin papelito: +8 A.',
    ),
    colour: 'mint',
    price: 4,
    on: { pair: (flare) => flare.changed && flare.amps(8) },
  }),

  // Going deep.
  cellar: lamp({
    name: t('Cellar lamp', 'Lámpara de sótano'),
    text: t(
      'From the fourth pair of a round on: +5 A each.',
      'Desde el cuarto par de la ronda: +5 A cada uno.',
    ),
    colour: 'violet',
    price: 4,
    on: { pair: (flare) => flare.pairs >= 4 && flare.amps(5) },
  }),
  lighthouse: lamp({
    name: t('Lighthouse', 'Faro'),
    text: t('Each pair: +2 V for every pair before it.', 'Cada par: +2 V por cada par anterior.'),
    colour: 'rose',
    price: 6,
    on: { pair: (flare) => flare.volts(2 * (flare.pairs - 1)) },
  }),
  toast: lamp({
    name: t('Toast bulb', 'Foco tostador'),
    text: t(
      'The fourth pair of a round counts three times. Caught lies count as usual.',
      'El cuarto par de la ronda cuenta triple. Las mentiras atrapadas cuentan normal.',
    ),
    colour: 'mint',
    price: 4,
    on: {},
    canWork: ({ table }) => table.pairs < 4,
    tally: ({ table }) => (table.pairs < 4 ? `${table.pairs}/4` : ''),
  }),
  moon: lamp({
    name: t('Moon lamp', 'Lámpara de luna'),
    text: t(
      'With a jackpot: amps x2, after all your other lamps.',
      'Con el premio mayor: amperes x2, después de tus demás lámparas.',
    ),
    colour: 'violet',
    price: 7,
    deed: 'jackpots',
    on: { jackpot: (flare) => flare.times(2) },
  }),
  lava: lamp({
    name: t('Lava lamp', 'Lámpara de lava'),
    text: t(
      'At the switch: +2 A for each pair you made tonight.',
      'Al bajar el interruptor: +2 A por cada par que hiciste esta noche.',
    ),
    colour: 'violet',
    price: 4,
    on: { switch: (flare) => flare.amps(2 * flare.run.pairsTonight) },
  }),

  // Stopping early.
  timer: lamp({
    name: t('Egg timer', 'Reloj de cocina'),
    text: t(
      'Flip the switch after exactly as many pairs as it shows (2 to 5): amps x4.',
      'Baja el interruptor justo con los pares que marca (de 2 a 5): amperes x4.',
    ),
    colour: 'rose',
    price: 5,
    on: {
      deal: (flare) => flare.shows(flare.round.timer),
      // What it shows, and not what the others show: a box of bulbs may light it again in the middle of a round.
      switch: (flare) => flare.pairs === flare.lamp.grown && flare.times(4),
    },
    canWork: ({ table }, { grown }) => table.pairs <= grown,
    tally: ({ table }, { grown }) => `${table.pairs}/${grown}`,
  }),
  doorbell: lamp({
    name: t('Doorbell', 'Timbre'),
    text: t('The first pair of a round: +20 V.', 'El primer par de cada ronda: +20 V.'),
    colour: 'red',
    price: 5,
    on: { pair: (flare) => flare.pairs === 1 && flare.volts(20) },
    canWork: ({ table }) => table.pairs === 0,
  }),
  exit: lamp({
    name: t('Exit sign', 'Letrero de salida'),
    text: t(
      'Each time you flip the switch yourself: +10 V in every round from then on.',
      'Cada vez que tú bajas el interruptor: +10 V en cada ronda de ahí en adelante.',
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
      'Every round starts with +8 A for each round already played tonight.',
      'Cada ronda empieza con +8 A por cada ronda ya jugada esta noche.',
    ),
    colour: 'rose',
    price: 3,
    deed: 'comeback',
    on: { deal: (flare) => flare.amps(8 * flare.run.round) },
    canWork: (run) => run.round > 0,
  }),

  // The dark.
  saver: lamp({
    name: t('Energy saver', 'Foco ahorrador'),
    text: t(
      'Every round starts with +4 A for each socket that is empty or has a dark lamp.',
      'Cada ronda empieza con +4 A por cada sóquet vacío o con la lámpara apagada.',
    ),
    colour: 'clear',
    price: 3,
    on: { deal: (flare) => flare.amps(4 * flare.darkSockets) },
    canWork: (run) => darkSockets(run) > 0,
  }),
  fireflies: lamp({
    name: t('Firefly jar', 'Frasco de luciérnagas'),
    text: t(
      'At the switch: amps x3 if four or fewer lamps are lit.',
      'Al bajar el interruptor: amperes x3 si hay cuatro lámparas prendidas o menos.',
    ),
    colour: 'clear',
    price: 5,
    deed: 'dark',
    on: { switch: (flare) => litSockets(flare.run).length <= 4 && flare.times(3) },
    canWork: (run) => litSockets(run).length <= 4,
  }),

  // Short lives.
  candle: lamp({
    name: t('Candle bulb', 'Foco vela'),
    text: t(
      'At the switch: amps x3. It burns for four rounds, then it is gone.',
      'Al bajar el interruptor: amperes x3. Arde cuatro rondas y se acaba.',
    ),
    colour: 'clear',
    price: 7,
    burnsFor: 4,
    on: { switch: (flare) => flare.times(3) },
  }),
  taped: lamp({
    name: t('Taped bulb', 'Foco con cinta'),
    text: t(
      'At the switch: amps x2. Lose a round, and it breaks for good.',
      'Al bajar el interruptor: amperes x2. Si pierdes una ronda, se rompe para siempre.',
    ),
    colour: 'clear',
    price: 6,
    on: { switch: (flare) => flare.times(2), lost: (flare) => flare.breaks() },
  }),

  // Blackouts and lost rounds.
  fuse: lamp({
    name: t('Safety bulb', 'Foco de seguridad'),
    text: t(
      'Lose a round: half of your light still reaches her, and no lamp goes out.',
      'Si pierdes la ronda, le llega la mitad de tu luz y no se apaga ninguna lámpara.',
    ),
    colour: 'mint',
    price: 3,
    on: {},
  }),
  spark: lamp({
    name: t('Spark bulb', 'Foco chispa'),
    text: t(
      'Each Blackout you take: +2 A in every round from then on.',
      'Cada Apagón que tomas: +2 A en cada ronda de ahí en adelante.',
    ),
    colour: 'red',
    price: 4,
    deed: 'bigLoss',
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), blackout: (flare) => flare.grow(2) },
  }),
  battery: lamp({
    name: t('Battery lamp', 'Lámpara de pilas'),
    text: t(
      'Each round you lose: +8 V in every round from then on.',
      'Cada ronda que pierdes: +8 V en cada ronda de ahí en adelante.',
    ),
    colour: 'clear',
    price: 4,
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), lost: (flare) => flare.grow(8) },
  }),
  black: lamp({
    name: t('Black light', 'Luz negra'),
    text: t(
      'If your free first card is the Blackout: +20 A.',
      'Si tu primera carta, la gratis, es el Apagón: +20 A.',
    ),
    colour: 'violet',
    price: 3,
    needsFreeCard: true,
    uselessWith: 'coldStart',
    on: { blackout: (flare) => flare.free && flare.amps(20) },
    canWork: ({ table }) => table.free,
  }),
  ship: lamp({
    name: t('Ship lantern', 'Farol de barco'),
    text: t(
      'Lose a round, and the next one starts with twice its volts.',
      'Si pierdes una ronda, la siguiente empieza con el doble de los volts que perdiste.',
    ),
    colour: 'mint',
    price: 3,
    deed: 'ruleKinds',
    label: 'V',
    on: {
      lost: (flare) => flare.grow(2 * flare.round.meter.volts - flare.lamp.grown),
      deal: (flare) => flare.volts(flare.lamp.grown),
      switch: (flare) => flare.grow(-flare.lamp.grown),
    },
    canWork: (_, { grown }) => grown > 0,
  }),
  phone: lamp({
    name: t('Telephone lamp', 'Lámpara teléfono'),
    text: t(
      'At the switch: amps x3 if a Blackout went back to her this round. Not the free one.',
      'Al bajar el interruptor: amperes x3 si un Apagón volvió a ella en la ronda. El gratis no.',
    ),
    colour: 'red',
    price: 7,
    deed: 'returned',
    on: { switch: (flare) => flare.round.returned > 0 && flare.times(3) },
    uselessWith: 'earsShut',
    canWork: canHearYou,
  }),

  // Dust.
  gold: lamp({
    name: t('Gold bulb', 'Foco de oro'),
    text: t(
      'At the switch: 2 dust if you caught a lie this round.',
      'Al bajar el interruptor: 2 de polvo si atrapaste una mentira en esta ronda.',
    ),
    colour: 'clear',
    price: 3,
    on: { switch: (flare) => flare.round.caught.length > 0 && flare.dust(2) },
    canWork: canSpendDust,
  }),
  piggy: lamp({
    name: t('Piggy lamp', 'Lámpara alcancía'),
    text: t(
      'At the switch: +4 A for each dust in your jar.',
      'Al bajar el interruptor: +4 A por cada 1 de polvo en tu frasco.',
    ),
    colour: 'rose',
    price: 4,
    deed: 'rich',
    on: { switch: (flare) => flare.amps(4 * flare.run.dust) },
    canWork: (run) => run.dust > 0,
  }),

  // The string itself.
  fairy: lamp({
    name: t('Fairy lights', 'Lucecitas'),
    text: t('Does what the lamp on its left does.', 'Hace lo mismo que la lámpara a su izquierda.'),
    colour: 'violet',
    price: 6,
    deed: 'fullString',
    on: {},
  }),
  kisses: lamp({
    name: t('Kissed bulb', 'Foco besado'),
    text: t('She kisses one more lamp in every round.', 'Ella besa una lámpara más en cada ronda.'),
    colour: 'red',
    price: 5,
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
      'At the switch: +6 A for each lit lamp of your most common color.',
      'Al bajar el interruptor: +6 A por cada luz de tu color más común.',
    ),
    colour: 'violet',
    price: 4,
    on: { switch: (flare) => flare.amps(6 * mostCommonColour(flare.run)) },
  }),
  prism: lamp({
    name: t('Prism', 'Prisma'),
    text: t(
      'At the switch: amps x3 if red, rose, mint and violet are all lit.',
      'Al bajar el interruptor: amperes x3 si están prendidos rojo, rosa, menta y violeta.',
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
    price: 4,
    label: 'A',
    on: { night: (flare) => flare.grow(5), deal: (flare) => flare.amps(flare.lamp.grown) },
  }),
  globe: lamp({
    name: t('Snow globe', 'Esfera de nieve'),
    text: t(
      'At the switch: you keep a third of your volts for the next round.',
      'Al bajar el interruptor: guardas un tercio de tus volts para la siguiente ronda.',
    ),
    colour: 'clear',
    price: 4,
    label: 'V',
    on: {
      switch: (flare) => flare.grow(Math.floor(flare.round.meter.volts / 3)),
      deal: (flare) => flare.volts(flare.lamp.grown),
      pair: (flare) => flare.pairs === 1 && flare.grow(-flare.lamp.grown),
      lost: (flare) => flare.grow(-flare.lamp.grown),
    },
  }),
  lantern: lamp({
    name: t('Paper lantern', 'Farolito de papel'),
    text: t('Each pair with a sticker: +10 A.', 'Cada par con una calcomanía: +10 A.'),
    colour: 'red',
    price: 4,
    on: { pair: (flare) => flare.sticker && flare.amps(10) },
    uselessWith: 'cleanBacks',
    canWork: (run) => !isTonight(run, 'cleanBacks') && inHerFan(({ sticker }) => !!sticker)(run),
  }),

  // Luck, places and favourite pictures.
  dice: lamp({
    name: t('Dice lamp', 'Lámpara dado'),
    text: t(
      'Each pair: one time in four, the amps double.',
      'Cada par: una de cada cuatro veces se duplican los amperes.',
    ),
    colour: 'clear',
    price: 7,
    deed: 'lampKinds',
    on: { pair: (flare) => flare.chance(4) && flare.times(2) },
  }),
  arrow: lamp({
    name: t('Arrow sign', 'Letrero de flechas'),
    text: t(
      'A pair from the left or right end of her fan: +4 A.',
      'Un par de la orilla izquierda o derecha de su abanico: +4 A.',
    ),
    colour: 'red',
    price: 4,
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
    text: t('The pair of cats: amps x3.', 'El par de gatos: amperes x3.'),
    colour: 'violet',
    price: 6,
    deed: 'stickerKinds',
    on: { pair: (flare) => flare.picture === 'cat' && flare.times(3) },
    canWork: inHerFan(({ id }) => id === 'cat'),
  }),
  cuckoo: lamp({
    name: t('Cuckoo clock', 'Reloj cucú'),
    text: t(
      'Every third pair of the night counts twice. Caught lies count as usual.',
      'Los pares 3, 6, 9... de la noche cuentan doble. Las mentiras atrapadas cuentan normal.',
    ),
    colour: 'mint',
    price: 4,
    deed: 'nights',
    on: {},
    tally: ({ pairsTonight }) => `${pairsTonight % 3}/3`,
  }),

  // What she says.
  ring: lamp({
    name: t('Ring light', 'Aro de luz'),
    text: t(
      'At the end of each pair: +4 A for every tag that told the truth.',
      'Al final de cada par: +4 A por cada papelito que dijo la verdad.',
    ),
    colour: 'clear',
    price: 3,
    on: { truth: (flare) => flare.amps(4) },
  }),
  pumpkin: lamp({
    name: t('Pumpkin lantern', 'Calabaza'),
    text: t(
      'At the switch: amps x4 if you caught one lie or none this round.',
      'Al bajar el interruptor: amperes x4 si atrapaste una mentira o ninguna en esta ronda.',
    ),
    colour: 'clear',
    price: 4,
    deed: 'blind',
    on: { switch: (flare) => flare.round.caught.length <= 1 && flare.times(4) },
    canWork: ({ table }) => table.caught.length <= 1,
  }),
  microphone: lamp({
    name: t('Microphone', 'Micrófono'),
    text: t(
      'Each Blackout you give back to her: +10 V in every round from then on.',
      'Cada Apagón que le regresas: +10 V en cada ronda de ahí en adelante.',
    ),
    colour: 'red',
    price: 5,
    deed: 'manyReturned',
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), returned: (flare) => flare.grow(10) },
    uselessWith: 'earsShut',
    canWork: (run, { grown }) => grown > 0 || canHearYou(run),
  }),

  // Early and late in the night.
  sparkler: lamp({
    name: t('Sparkler', 'Luz de bengala'),
    text: t(
      'At the switch, in the first round of a night: amps x3.',
      'Al bajar el interruptor en la primera ronda de la noche: amperes x3.',
    ),
    colour: 'rose',
    price: 5,
    deed: 'firstRound',
    on: { switch: (flare) => flare.run.round === 0 && flare.times(3) },
    canWork: (run) => run.round === 0,
  }),
  emergency: lamp({
    name: t('Emergency light', 'Luz de emergencia'),
    text: t(
      'At the switch, in the last round of a night: amps x3.',
      'Al bajar el interruptor en la última ronda de la noche: amperes x3.',
    ),
    colour: 'red',
    price: 5,
    deed: 'lastRound',
    on: { switch: (flare) => flare.run.round === flare.run.rounds - 1 && flare.times(3) },
    canWork: (run) => run.round === run.rounds - 1,
  }),
  bicycle: lamp({
    name: t('Bicycle lamp', 'Luz de bicicleta'),
    text: t(
      'Each round left over when she falls asleep: +2 A in every round from then on.',
      'Cada ronda que te sobra en una noche: +2 A en cada ronda de ahí en adelante.',
    ),
    colour: 'mint',
    price: 3,
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), flop: (flare) => flare.grow(2 * flare.roundsLeft) },
  }),
  bus: lamp({
    name: t('Bus lamp', 'Lámpara autobús'),
    text: t(
      'Each round you do not lose: +3 A in every round after it. Lose one: back to zero.',
      'Cada ronda que no pierdes: +3 A en las siguientes. Si pierdes una, vuelve a cero.',
    ),
    colour: 'red',
    price: 3,
    deed: 'manyNights',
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
      'Each jackpot: +3 A in every round from then on.',
      'Cada premio mayor: +3 A en cada ronda de ahí en adelante.',
    ),
    colour: 'violet',
    price: 3,
    deed: 'manyJackpots',
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), jackpot: (flare) => flare.grow(3) },
  }),
  tophat: lamp({
    name: t('Top hat', 'Sombrero de copa'),
    text: t(
      'Each trick you use: +6 A in every round from then on.',
      'Cada truco que usas: +6 A en cada ronda de ahí en adelante.',
    ),
    colour: 'violet',
    price: 3,
    deed: 'tricks',
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), trick: (flare) => flare.grow(6) },
    canWork: (run, { grown }) => grown > 0 || run.tricks.length > 0,
  }),
  cone: lamp({
    name: t('Roadwork lamp', 'Luz de obra'),
    text: t(
      'At the switch: +8 A for each house rule you have had so far.',
      'Al bajar el interruptor: +8 A por cada regla de la casa que ya te tocó.',
    ),
    colour: 'clear',
    price: 3,
    deed: 'dared',
    on: { switch: (flare) => flare.amps(8 * flare.run.pastRules.length) },
    canWork: (run) => run.pastRules.length > 0,
  }),
  genie: lamp({
    name: t('Magic oil lamp', 'Lámpara maravillosa'),
    text: t('Every night starts with 3 dust for you.', 'Cada noche empieza con 3 de polvo para ti.'),
    colour: 'violet',
    price: 4,
    deed: 'trickKinds',
    on: { night: (flare) => flare.dust(3) },
  }),
  plasma: lamp({
    name: t('Plasma ball', 'Bola de plasma'),
    text: t('Extra dust for an overload counts double.', 'El polvo extra por una sobrecarga cuenta doble.'),
    colour: 'violet',
    price: 3,
    deed: 'hugeOverload',
    on: {},
    canWork: canSpendDust,
  }),
  bag: lamp({
    name: t('Shop sign', 'Letrero de tienda'),
    text: t(
      'At Watt\'s, the first "Show me others" is free every evening.',
      'Con Watt, el primer "Enséñame otras" de cada noche es gratis.',
    ),
    colour: 'clear',
    price: 2,
    on: {},
  }),

  // The rules themselves.
  chandelier: lamp({
    name: t('Chandelier', 'Candil'),
    text: t(
      'At the switch: +4 A for each lamp that is lit.',
      'Al bajar el interruptor: +4 A por cada lámpara prendida.',
    ),
    colour: 'rose',
    price: 4,
    deed: 'halfway',
    on: { switch: (flare) => flare.amps(4 * litSockets(flare.run).length) },
  }),
  transformer: lamp({
    name: t('Transformer', 'Transformador'),
    text: t('At the switch: +1 A for every 2 V.', 'Al bajar el interruptor: +1 A por cada 2 V.'),
    colour: 'clear',
    price: 4,
    deed: 'bigCharge',
    on: { switch: (flare) => flare.amps(Math.floor(flare.round.meter.volts / 2)) },
  }),
  ufo: lamp({
    name: t('UFO', 'Ovni'),
    text: t(
      'Once a night, a Blackout that is not free flies back to her by itself.',
      'Una vez por noche, un Apagón que no sea gratis regresa a ella volando.',
    ),
    colour: 'mint',
    price: 6,
    deed: 'unlucky',
    // It counts its flights of tonight.
    on: { night: (flare) => flare.grow(-flare.lamp.grown) },
  }),
  mirror: lamp({
    name: t('Vanity mirror', 'Espejo de tocador'),
    text: t('Does what the lamp on its right does.', 'Hace lo mismo que la lámpara a su derecha.'),
    colour: 'rose',
    price: 6,
    deed: 'hugeCharge',
    on: {},
  }),
  keyhole: lamp({
    name: t('Keyhole', 'Ojo de la cerradura'),
    text: t('In every round, you can see two of her cards.', 'En cada ronda ves dos de sus cartas.'),
    colour: 'clear',
    price: 4,
    deed: 'lastNight',
    on: {},
  }),
  rainbow: lamp({
    name: t('Rainbow bulb', 'Foco arcoíris'),
    text: t('Counts as all four colors.', 'Cuenta como los cuatro colores.'),
    colour: 'every',
    price: 4,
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
  !PLAIN_LAMPS.includes(id) && (!lampKind(id).needsFreeCard || termsOf(tariff).firstCardIsFree);

/** Is there an x on its paper? */
export const multiplies = (id: LampId): boolean => /\bx\d/.test(lampKind(id).text.en);

/** The colour of a lamp counts until it goes out, also while she keeps her finger on it. */
const colouredLamps = (run: Run): Lamp[] => run.sockets.filter((lamp): lamp is Lamp => !!lamp && !lamp.dark);

const GLASS_COLOURS: readonly Colour[] = ['red', 'rose', 'mint', 'violet'];
const isOfColour = (lamp: Lamp, colour: Colour): boolean =>
  [colour, 'every'].includes(lampKind(lamp.id).colour);

/** How many of the four colours burn on the string. */
export const coloursOnString = (run: Run): number =>
  GLASS_COLOURS.filter((colour) => colouredLamps(run).some((lamp) => isOfColour(lamp, colour))).length;

const allColoursBurn = (run: Run): boolean => coloursOnString(run) === GLASS_COLOURS.length;

/** How many lamps burn in the colour you have most of. */
const mostCommonColour = (run: Run): number =>
  Math.max(
    ...GLASS_COLOURS.map((colour) => colouredLamps(run).filter((lamp) => isOfColour(lamp, colour)).length),
  );
