/**
 * The very first night: the table fills up while you play. First there are only her cards, your pictures and one
 * certain lie. Everything else comes when it matters for the first time. In all later runs it is there at once.
 * What is there follows from the run alone, so a night that goes on after a break looks the same.
 */
import type { Event, Run } from '../../rules/model.ts';
import { afterSwitch } from '../../rules/odds.ts';

/** What can still be missing. arrivals.css knows them by the same names. */
export const THINGS = [
  /** Volts x amps = watts. */
  'charge',
  /** What the next lie brings that you catch. */
  'row',
  /** The light in her head: the tube, and how much she can take. */
  'head',
  'switch',
  /** What she still has. */
  'notebook',
  /** Which night it is, and a moon for every round. */
  'night',
  /** Your purse, and what the switch would bring. Both come as soon as there is some dust to get. */
  'dust',
  'fuse',
  'tricks',
  /** The line at the edge of the table. */
  'sign',
  /** The signs of her parts on the lamps. */
  'signs',
] as const;
export type Thing = (typeof THINGS)[number];

const wasDealtAgain = ({ round }: Run): boolean => round > 0;
const hasTwoPairs = (run: Run): boolean => run.table.pairs >= 2 || wasDealtAgain(run);
const hasTakenACard = ({ stats }: Run): boolean => stats.cards > 0;

const MATTERS: Record<Thing, (run: Run) => boolean> = {
  charge: (run) => run.table.pairs > 0 || wasDealtAgain(run),
  row: (run) => run.inARow > 1 || wasDealtAgain(run),
  head: hasTwoPairs,
  switch: hasTwoPairs,
  notebook: hasTakenACard,
  night: wasDealtAgain,
  dust: (run) => run.dust > 0 || afterSwitch(run).dust > 0,
  fuse: ({ again }) => again,
  tricks: ({ tricks }) => tricks.length > 0,
  sign: hasTakenACard,
  signs: () => false,
};

/** The first night of the very first run, and not the same night once more. */
const isTheFirstNight = ({ gentle, night, round, stats }: Run): boolean =>
  !!gentle && night === 0 && stats.rounds <= round + 1;

/** What is not on the table yet. */
export const missingAt = (run: Run): Thing[] =>
  isTheFirstNight(run) ? THINGS.filter((thing) => !MATTERS[thing](run)) : [];

/** While a card is being counted, only that comes which is part of it. The rest waits until she has pointed again. */
const COUNTING: ReadonlySet<Event['type']> = new Set<Event['type']>([
  ...([
    'reveal',
    'fresh slips',
    'pair',
    'sticker',
    'lamp',
    'caught',
    'got away',
    'bow',
    'in the dark',
  ] as const),
]);
const PART_OF_COUNTING: ReadonlySet<Thing> = new Set<Thing>(['charge', 'row', 'dust']);
/** Nobody looks for the number of the night while the light runs to her head. */
const BRINGS_THE_NIGHT: ReadonlySet<Event['type']> = new Set<Event['type']>(['deal', 'night']);

function hasTimeFor(thing: Thing, event: Event): boolean {
  if (thing === 'night') return BRINGS_THE_NIGHT.has(event.type);
  return !COUNTING.has(event.type) || PART_OF_COUNTING.has(thing);
}

/** What comes to the table right before this step is shown. */
export function comingWith(event: Event, run: Run, missing: readonly Thing[]): Thing[] {
  const still = missingAt(run);
  return missing.filter((thing) => !still.includes(thing) && hasTimeFor(thing, event));
}
