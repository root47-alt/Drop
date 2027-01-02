/**
 * Slips: how many lies and truths every part of her has left in this round.
 * They lie open on the table, so whoever counts them knows more and more.
 */
import { LAMPS } from './lamps.ts';
import { PARTS_OF_COLOUR, type Magic, type Part, type Run, type Session, type Slips } from './model.ts';
import { rollBelow } from './random.ts';

/** Her painted mouth is the worst liar. The rest of her mostly tells the truth. */
const LIES_OF_HER_OWN: Record<Part, number> = { mouth: 2, eyes: 1, antennae: 1, wings: 1 };
const TRUTHS_OF_HER_OWN: Record<Part, number> = { mouth: 1, eyes: 2, antennae: 2, wings: 2 };

/** More light makes her a bigger liar: every lit lamp puts one more lie into the part of its colour. */
const liesFromLamps = (run: Run, part: Part): number =>
  run.sockets.filter((lamp) => lamp && !lamp.dark && PARTS_OF_COLOUR[LAMPS[lamp.id].colour].includes(part))
    .length;

/**
 * What a part of her starts a round with. On the first night of a player's first run her mouth only lies,
 * and the rest of her knows no lies but those of the lamps.
 */
export function freshSlips(run: Run, part: Part): Slips {
  const firstNight = !!run.gentle && run.night === 0;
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

/** This part has no truths left, so the next thing it says is a lie. */
export const mustLie = ({ lies, truths }: Slips): boolean => truths === 0 && lies > 0;

/** This part has no lies left, so the next thing it says is the truth. */
export const mustBeTrue = ({ lies, truths }: Slips): boolean => lies === 0 && truths > 0;

/** Draws one of the slips a part has left, without showing it. */
export function drawsALie(run: Run, part: Part): boolean {
  const { slips, magic } = run.table;
  if (magic.honest || magic.sweet === part) return false;
  const { lies, truths } = slips[part];
  return rollBelow(run.random, lies + truths) < lies;
}

interface Claimed {
  part: Part;
  lie: boolean;
}

/** What her parts have just claimed lies open now. That costs a slip each, and sugar water has worked once more. */
export function layOpen({ run, tell }: Session, claims: readonly Claimed[]): void {
  const { magic } = run.table;
  if (!magic.honest) for (const part of useSlips(run, claims)) tell({ type: 'fresh slips', part });
  sugarMelts(magic, claims);
}

/**
 * Puts the used slips on the table. A part whose last lie is gone picks all of its slips up again.
 * Returns the parts that did.
 */
function useSlips(run: Run, used: readonly Claimed[]): Part[] {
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

/** It works a few times, and only a time at which the sweet part points is one. */
function sugarMelts(magic: Magic, claims: readonly Claimed[]): void {
  if (!claims.some(({ part }) => part === magic.sweet)) return;
  magic.sweetCards--;
  if (magic.sweetCards === 0) magic.sweet = null;
}
