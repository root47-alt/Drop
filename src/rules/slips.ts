/**
 * Slips: how many lies and truths every part of her has left in this round.
 * They lie open on the table, so whoever counts them knows more and more.
 */
import { LAMPS } from './lamps.ts';
import { PART_OF_COLOUR, PARTS, type Part, type Run, type Slips } from './model.ts';
import { rollBelow } from './random.ts';

/** Her painted mouth is the worst liar. The rest of her mostly tells the truth. */
const LIES_OF_HER_OWN: Record<Part, number> = { mouth: 2, eyes: 1, antennae: 1, wings: 1 };
const TRUTHS_OF_HER_OWN: Record<Part, number> = { mouth: 1, eyes: 2, antennae: 2, wings: 2 };

/** More light makes her a bigger liar: every lit lamp puts one more lie into the part of its colour. */
const liesFromLamps = (run: Run, part: Part): number =>
  run.sockets.filter((lamp) => lamp && !lamp.dark && PART_OF_COLOUR[LAMPS[lamp.id].colour] === part).length;

/** What a part of her starts a round with. On the first night her mouth only lies, and the rest of her knows no lies but those of the lamps. */
export function freshSlips(run: Run, part: Part): Slips {
  const firstNight = run.night === 0;
  const isMouth = part === 'mouth';
  return {
    lies: (firstNight && !isMouth ? 0 : LIES_OF_HER_OWN[part]) + liesFromLamps(run, part),
    truths: firstNight && isMouth ? 0 : TRUTHS_OF_HER_OWN[part],
  };
}

export const allFreshSlips = (run: Run): Record<Part, Slips> => ({
  mouth: freshSlips(run, 'mouth'),
  eyes: freshSlips(run, 'eyes'),
  antennae: freshSlips(run, 'antennae'),
  wings: freshSlips(run, 'wings'),
});

/** Draws one of the slips a part has left, without showing it. */
export function drawsALie(run: Run, part: Part): boolean {
  const { slips, magic } = run.table;
  if (magic.sweet === part) return false;
  const { lies, truths } = slips[part];
  return rollBelow(run.random, lies + truths) < lies;
}

/**
 * Puts the used slips on the table. A part whose last lie is gone picks all of its slips up again.
 * Returns the parts that did.
 */
export function useSlips(run: Run, used: readonly { part: Part; lie: boolean }[]): Part[] {
  const refilled: Part[] = [];
  for (const { part, lie } of used) {
    if (run.table.magic.sweet === part) continue;
    const slips = run.table.slips[part];
    if (lie) slips.lies--;
    else slips.truths--;
    if (slips.lies > 0) continue;
    run.table.slips[part] = freshSlips(run, part);
    refilled.push(part);
  }
  return refilled;
}

/** The part with the most lies, for the spotlight. */
export const biggestLiar = (run: Run, among: readonly Part[]): Part =>
  among.reduce((worst, part) => (freshSlips(run, part).lies > freshSlips(run, worst).lies ? part : worst));

export { PARTS };
