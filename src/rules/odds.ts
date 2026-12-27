/** What somebody knows who counts the slips. The game never says it aloud; robots and tests ask here. */
import { blackoutsIn } from './claims.ts';
import type { Part, Round, Run } from './model.ts';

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
