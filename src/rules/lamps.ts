/**
 * Every lamp that can hang on your string: its name, what it says on the box, and what it does.
 *
 * To add a lamp, add an entry. The rule of thumb is "plus while you draw, times when you flip the switch":
 * that way every card stays a question.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { DeedId } from './deeds.ts';
import type { Colour, Lamp, Part, Round, Run } from './model.ts';
import type { StickerId } from './stickers.ts';

/** The moments at which lamps answer, always from left to right. */
export type Moment = 'night' | 'deal' | 'pair' | 'lie' | 'switch' | 'jackpot' | 'blackout' | 'lost';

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
  /** The sticker on this picture, if stickers count tonight. */
  readonly sticker: StickerId | null;
  /** The part you have just caught, and the how manieth it is at this card. */
  readonly part: Part | null;
  readonly nth: number;
  /** This Blackout was the free first card. */
  readonly free: boolean;
  /** You took all six pictures. */
  readonly jackpot: boolean;
  readonly darkSockets: number;
  volts(more: number): void;
  amps(more: number): void;
  times(factor: number): void;
  dust(more: number): void;
  grow(by: number): void;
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
  /** Growing lamps carry a label with what they have collected. */
  label?: 'V' | 'A';
  /** It burns down after so many rounds. */
  burnsFor?: number;
  on: Partial<Record<Moment, (flare: Flare) => void>>;
}

const lamp = (kind: LampKind): LampKind => kind;
const liesOf = (round: Round, part: Part): number => round.caught.filter((caught) => caught === part).length;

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
    text: t('Each lie of her eyes: +6 A.', 'Cada mentira de sus ojos: +6 A.'),
    colour: 'rose',
    price: 4,
    on: { lie: (flare) => flare.part === 'eyes' && flare.amps(6) },
  }),
  radio: lamp({
    name: t('Radio lamp', 'Lámpara radio'),
    text: t('Each lie of her antennae: +20 V.', 'Cada mentira de sus antenas: +20 V.'),
    colour: 'mint',
    price: 4,
    on: { lie: (flare) => flare.part === 'antennae' && flare.volts(20) },
  }),
  moth: lamp({
    name: t('Moth lamp', 'Foco con polilla'),
    text: t('Each lie of her wings: +3 A and 1 dust.', 'Cada mentira de sus alas: +3 A y 1 de polvo.'),
    colour: 'violet',
    price: 4,
    on: {
      lie: (flare) => {
        if (flare.part !== 'wings') return;
        flare.amps(3);
        flare.dust(1);
      },
    },
  }),
  lipstick: lamp({
    name: t('Lipstick lamp', 'Lámpara labial'),
    text: t('Switch: x1.5 for each lie of her mouth.', 'Interruptor: x1.5 por cada mentira de su boca.'),
    colour: 'red',
    price: 6,
    deed: 'mouth',
    on: { switch: (flare) => flare.times(1.5 ** liesOf(flare.round, 'mouth')) },
  }),
  spot: lamp({
    name: t('Spotlight', 'Reflector'),
    text: t(
      'The part that starts a round with the most lies points at every card.',
      'La parte que empieza la ronda con más mentiras señala en cada carta.',
    ),
    colour: 'clear',
    price: 4,
    on: {},
  }),

  // Every lie.
  neon: lamp({
    name: t('Neon bolt', 'Rayo de neón'),
    text: t('Each lie you catch: +3 A.', 'Cada mentira que descubras: +3 A.'),
    colour: 'rose',
    price: 6,
    on: { lie: (flare) => flare.amps(3) },
  }),
  strobe: lamp({
    name: t('Strobe', 'Flash'),
    text: t('Two lies on one card: +20 A.', 'Dos mentiras en una sola carta: +20 A.'),
    colour: 'rose',
    price: 5,
    on: { lie: (flare) => flare.nth === 2 && flare.amps(20) },
  }),
  siren: lamp({
    name: t('Siren', 'Sirena'),
    text: t('Switch, with four lies or more: x3.', 'Interruptor, con cuatro mentiras o más: x3.'),
    colour: 'red',
    price: 6,
    on: { switch: (flare) => flare.round.caught.length >= 4 && flare.times(3) },
  }),
  disco: lamp({
    name: t('Disco ball', 'Bola disco'),
    text: t(
      'Switch: x1.5 for each different part you caught.',
      'Interruptor: x1.5 por cada parte distinta que descubriste.',
    ),
    colour: 'violet',
    price: 8,
    deed: 'confession',
    on: { switch: (flare) => flare.times(1.5 ** new Set(flare.round.caught).size) },
  }),
  grow: lamp({
    name: t('Grow light', 'Luz para plantas'),
    text: t(
      'Starts with its volts. Each lie you catch: 2 more, forever.',
      'Empieza con sus voltios. Cada mentira que descubras: 2 más, para siempre.',
    ),
    colour: 'violet',
    price: 5,
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), lie: (flare) => flare.grow(2) },
  }),

  // Quiet cards.
  ghost: lamp({
    name: t('Night light', 'Luz de noche'),
    text: t('Each card nobody points at: +8 V.', 'Cada carta que nadie señala: +8 V.'),
    colour: 'clear',
    price: 4,
    on: { pair: (flare) => flare.quiet && flare.volts(8) },
  }),
  banker: lamp({
    name: t('Reading lamp', 'Lámpara de lectura'),
    text: t(
      'Quiet cards in a row: +1 A, then +2 A, +3 A ...',
      'Cartas calladas seguidas: +1 A, luego +2 A, +3 A...',
    ),
    colour: 'mint',
    price: 5,
    on: { pair: (flare) => flare.quiet && flare.amps(flare.round.quiet) },
  }),
  traffic: lamp({
    name: t('Traffic light', 'Semáforo'),
    text: t(
      'A quiet card after a pointed one, or the other way round: +4 A.',
      'Una carta callada después de una señalada, o al revés: +4 A.',
    ),
    colour: 'mint',
    price: 5,
    on: { pair: (flare) => flare.changed && flare.amps(4) },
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
    text: t('The fourth pair pops up again: it counts twice.', 'El cuarto par salta otra vez: cuenta doble.'),
    colour: 'mint',
    price: 5,
    on: {},
  }),
  moon: lamp({
    name: t('Moon lamp', 'Lámpara de luna'),
    text: t('Jackpot: x3 on top.', 'Premio mayor: x3 además.'),
    colour: 'violet',
    price: 7,
    deed: 'jackpots',
    on: { jackpot: (flare) => flare.times(3) },
  }),
  lava: lamp({
    name: t('Lava lamp', 'Lámpara de lava'),
    text: t(
      'Switch: +1 A for each pair you made tonight.',
      'Interruptor: +1 A por cada par que hiciste esta noche.',
    ),
    colour: 'violet',
    price: 5,
    on: { switch: (flare) => flare.amps(flare.run.pairsTonight) },
  }),

  // Stopping early.
  timer: lamp({
    name: t('Egg timer', 'Reloj de cocina'),
    text: t('Switch after exactly three pairs: x4.', 'Interruptor justo después de tres pares: x4.'),
    colour: 'rose',
    price: 7,
    on: { switch: (flare) => flare.pairs === 3 && flare.times(4) },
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
      'Starts with its volts. Each time you flip the switch: 10 more, forever.',
      'Empieza con sus voltios. Cada vez que uses el interruptor: 10 más, para siempre.',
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
      'Starts with +5 A for every round already played tonight.',
      'Empieza con +5 A por cada ronda ya jugada esta noche.',
    ),
    colour: 'rose',
    price: 5,
    deed: 'lastRound',
    on: { deal: (flare) => flare.amps(5 * flare.run.round) },
  }),

  // The dark.
  saver: lamp({
    name: t('Energy saver', 'Foco ahorrador'),
    text: t(
      'Every round starts with +2 A for each dark socket.',
      'Cada ronda empieza con +2 A por cada enchufe a oscuras.',
    ),
    colour: 'clear',
    price: 5,
    on: { deal: (flare) => flare.amps(2 * flare.darkSockets) },
  }),
  fireflies: lamp({
    name: t('Firefly jar', 'Frasco de luciérnagas'),
    text: t(
      'Switch, with four dark sockets or more: x3.',
      'Interruptor, con cuatro enchufes a oscuras o más: x3.',
    ),
    colour: 'clear',
    price: 6,
    deed: 'dark',
    on: { switch: (flare) => flare.darkSockets >= 4 && flare.times(3) },
  }),

  // Short lives.
  candle: lamp({
    name: t('Candle bulb', 'Foco vela'),
    text: t('Switch: x3. Burns down after six rounds.', 'Interruptor: x3. Se consume en seis rondas.'),
    colour: 'clear',
    price: 4,
    burnsFor: 6,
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
      'Starts with its amps. Each Blackout you take: 2 more, forever.',
      'Empieza con sus amperios. Cada Apagón que saques: 2 más, para siempre.',
    ),
    colour: 'red',
    price: 6,
    deed: 'blackouts',
    label: 'A',
    on: { deal: (flare) => flare.amps(flare.lamp.grown), blackout: (flare) => flare.grow(2) },
  }),
  battery: lamp({
    name: t('Battery lamp', 'Lámpara de pilas'),
    text: t(
      'Starts with its volts. Each round you lose: 8 more, forever.',
      'Empieza con sus voltios. Cada ronda que pierdas: 8 más, para siempre.',
    ),
    colour: 'clear',
    price: 4,
    label: 'V',
    on: { deal: (flare) => flare.volts(flare.lamp.grown), lost: (flare) => flare.grow(8) },
  }),
  black: lamp({
    name: t('Black light', 'Luz negra'),
    text: t('Take the Blackout as your free card: +8 A.', 'Saca el Apagón como carta gratis: +8 A.'),
    colour: 'violet',
    price: 5,
    on: { blackout: (flare) => flare.free && flare.amps(8) },
  }),
  ship: lamp({
    name: t('Ship lantern', 'Farol de barco'),
    text: t(
      'After a lost round the next one starts with all its volts.',
      'Después de una ronda perdida, la siguiente empieza con todos sus voltios.',
    ),
    colour: 'mint',
    price: 5,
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
  }),

  // Dust.
  gold: lamp({
    name: t('Gold bulb', 'Foco de oro'),
    text: t('Switch with a caught lie: 2 dust.', 'Interruptor con una mentira descubierta: 2 de polvo.'),
    colour: 'clear',
    price: 3,
    on: { switch: (flare) => flare.round.caught.length > 0 && flare.dust(2) },
  }),
  piggy: lamp({
    name: t('Piggy lamp', 'Lámpara alcancía'),
    text: t('Switch: +2 A for each dust you own.', 'Interruptor: +2 A por cada polvo que tengas.'),
    colour: 'rose',
    price: 5,
    deed: 'rich',
    on: { switch: (flare) => flare.amps(2 * flare.run.dust) },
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
      'Switch: +3 A for each lamp in your most common color.',
      'Interruptor: +3 A por cada lámpara de tu color más repetido.',
    ),
    colour: 'violet',
    price: 5,
    on: { switch: (flare) => flare.amps(3 * mostCommonColour(flare.run)) },
  }),
  prism: lamp({
    name: t('Prism', 'Prisma'),
    text: t(
      'Switch: x3 if red, rose, mint and violet all burn.',
      'Interruptor: x3 si están prendidos rojo, rosa, menta y violeta.',
    ),
    colour: 'clear',
    price: 6,
    on: { switch: (flare) => litColours(flare.run).size === 4 && flare.times(3) },
  }),
  snail: lamp({
    name: t('Snail lamp', 'Lámpara caracol'),
    text: t(
      'Starts with its amps. Every night: 3 more, forever.',
      'Empieza con sus amperios. Cada noche: 3 más, para siempre.',
    ),
    colour: 'mint',
    price: 5,
    label: 'A',
    on: { night: (flare) => flare.grow(3), deal: (flare) => flare.amps(flare.lamp.grown) },
  }),
  globe: lamp({
    name: t('Snow globe', 'Bola de nieve'),
    text: t(
      'A third of your volts stays for the next round.',
      'Un tercio de tus voltios se queda para la siguiente ronda.',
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
    text: t('Each pair with a sticker: +5 A.', 'Cada par con una calcomanía: +5 A.'),
    colour: 'red',
    price: 4,
    on: { pair: (flare) => flare.sticker && flare.amps(5) },
  }),
} satisfies Record<string, LampKind>;

export type LampId = keyof typeof LAMPS;
export const LAMP_IDS = Object.keys(LAMPS) as LampId[];
export const PLAIN_LAMPS: readonly LampId[] = ['warm', 'red', 'rose', 'mint', 'violet'];

export const lampKind = (id: LampId): LampKind => LAMPS[id];

const litLamps = (run: Run): Lamp[] => run.sockets.filter((lamp): lamp is Lamp => !!lamp && !lamp.dark);

/** The colours that burn. Clear glass does not count. */
function litColours(run: Run): Set<Colour> {
  const colours = new Set(litLamps(run).map((lamp) => lampKind(lamp.id).colour));
  colours.delete('clear');
  return colours;
}

/** How many lamps burn in the colour you have most of. */
function mostCommonColour(run: Run): number {
  const count = new Map<Colour, number>();
  for (const lamp of litLamps(run)) {
    const { colour } = lampKind(lamp.id);
    if (colour !== 'clear') count.set(colour, (count.get(colour) ?? 0) + 1);
  }
  return Math.max(0, ...count.values());
}
