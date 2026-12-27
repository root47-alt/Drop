/** What somebody knows who counts the slips and does the sums. The game never says the risks aloud; robots and tests ask here. */
import { blackoutsIn } from './claims.ts';
import type { Event, Part, Round, Run } from './model.ts';
import { dustOfAFlop, OVERLOAD_STEPS, sentencesFor } from './night.ts';
import { canFlipSwitch, flipSwitch } from './round.ts';

/** How likely this part is honest right now. */
function chanceOfTruth(round: Round, part: Part): number {
  if (round.magic.honest || round.magic.sweet === part) return 1;
  const { lies, truths } = round.slips[part];
  return truths / (lies + truths);
}

/** How likely every card in her fan is a Blackout. */
export function risks(run: Run): number[] {
  const round = run.table;
  const { fan, claims, magic } = round;
  const blackouts = blackoutsIn(round).length;
  const harmless = fan.length - blackouts;
  const honesty = claims.map((claim) =>
    magic.seesLies ? (claim.lie ? 0 : 1) : chanceOfTruth(round, claim.part),
  );

  /** How well a set of cards explains what she shows, if exactly these cards are the Blackouts. */
  const likelihood = (cards: readonly number[]): number =>
    claims.reduce(
      (product, claim, index) => {
        const pointsAtBlackout = cards.includes(claim.card);
        return product * (pointsAtBlackout ? honesty[index] / blackouts : (1 - honesty[index]) / harmless);
      },
      cards.every((card) => couldBeBlackout(round, card)) ? 1 : 0,
    );

  const weights = new Array<number>(fan.length).fill(0);
  let total = 0;
  for (const cards of possibleBlackouts(round, blackouts)) {
    const weight = likelihood(cards);
    total += weight;
    for (const card of cards) weights[card] += weight;
  }
  return weights.map((weight) => (total > 0 ? weight / total : blackouts / fan.length));
}

function couldBeBlackout({ fan, magic }: Round, card: number): boolean {
  if (fan[card].open) return false;
  return !magic.seen.includes(card) || fan[card].picture === null;
}

/** All places where the Blackouts can be. Whoever has seen one with the flashlight knows it. */
function possibleBlackouts({ fan, magic }: Round, count: number): number[][] {
  const known = magic.seen.filter((card) => fan[card].picture === null);
  const all = fan.map((_, card) => card);
  if (count === 1) return known.length ? [known] : all.map((card) => [card]);
  const pairs = all.flatMap((first) => all.slice(first + 1).map((second) => [first, second]));
  return pairs.filter((pair) => known.every((card) => pair.includes(card)));
}

/** What you get if you flip the switch now. The tube over her head and the paper at the switch show it. */
export interface Prospect {
  /** Watts the lamps would send, after the last word of every lamp. One sees them grow even while the switch is locked. */
  watts: number;
  /** Watts in her head if you flip it now. */
  head: number;
  /** Dust that falls off her wings: 0 as long as she does not flop. */
  dust: number;
  /** So many things she would say in her sleep. */
  sentences: number;
  /** The next goal: so many times over what she can take, and what you would get for that. */
  next: { times: number; dust: number; sentences: number } | null;
}

export function afterSwitch(run: Run): Prospect {
  const nothing: Prospect = { watts: 0, head: run.head, dust: 0, sentences: 0, next: null };
  if (run.phase !== 'card') return nothing;
  const future = structuredClone(run);
  const events: Event[] = [];
  flipSwitch({ run: future, tell: (event) => void events.push(event) });

  const charge = firstOf(events, 'to her head');
  const flop = firstOf(events, 'she flops');
  const { watts, after: head } = charge ?? { watts: 0, after: run.head };
  if (!canFlipSwitch(run)) return { ...nothing, watts };
  if (!flop) return { ...nothing, watts, head };
  const times = OVERLOAD_STEPS.find((step) => head < step * run.limit);
  const next = times ? { times, dust: dustOfAFlop(future, times), sentences: sentencesFor(times) } : null;
  return { watts, head, dust: flop.dust, sentences: flop.sentences, next };
}

const firstOf = <Type extends Event['type']>(
  events: readonly Event[],
  type: Type,
): Extract<Event, { type: Type }> | undefined =>
  events.find((event): event is Extract<Event, { type: Type }> => event.type === type);

/** How likely "mine!" is the right word. A truth points at the wrong word, a lie at the right one. */
export function chanceOfMine(run: Run): number {
  const { wordClaims } = run.table;
  let mine = 1;
  let yours = 1;
  for (const { part, word } of wordClaims) {
    const truth = chanceOfTruth(run.table, part);
    mine *= word === 'mine' ? 1 - truth : truth;
    yours *= word === 'yours' ? 1 - truth : truth;
  }
  return mine + yours > 0 ? mine / (mine + yours) : 0.5;
}
