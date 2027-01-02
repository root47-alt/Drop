/** Who points at what: "that one is the Blackout!" A truth points at a Blackout, a lie at a harmless card. */
import { isTonight, speaksTonight } from './houserules.ts';
import { PARTS, type Claim, type Part, type Round, type Run, type Word, type WordClaim } from './model.ts';
import { pickOne, pickSome, rollBelow } from './random.ts';
import { drawsALie } from './slips.ts';
import { termsOf } from './tariffs.ts';

export const isBlackout = (round: Round, card: number): boolean => round.fan[card].picture === null;
export const blackoutsIn = (round: Round): number[] =>
  round.fan.flatMap((card, index) => (card.picture ? [] : [index]));
export const picturesIn = (round: Round): number => round.fan.length - blackoutsIn(round).length;

/** The parts of her that speak tonight. A house rule can silence one. */
export const speakingParts = (run: Run): Part[] => PARTS.filter((part) => speaksTonight(run, part));

/**
 * Two parts point, three when she is excited, and one less when only two pictures are left: she pulls herself together.
 * Before the very first card that somebody ever takes, only her mouth does: one certain lie, and nothing else to read.
 */
export function claimsPerCard(run: Run): number {
  if (run.gentle && run.stats.cards === 0) return 1;
  const pointing = isTonight(run, 'openBook') ? 3 : 2;
  return picturesIn(run.table) <= 2 ? pointing - 1 : pointing;
}

/** Every third card of a night with a loose contact is taken in the dark. */
export const isDarkCard = (run: Run): boolean => isTonight(run, 'looseContact') && run.table.pairs % 3 === 2;

/** Lets her point at the cards. `everythingTrue`: you gave her a lamp. */
export function pointAtCards(run: Run): void {
  const round = run.table;
  if (isDarkCard(run)) {
    round.claims = [];
    return;
  }
  round.claims = chooseSpeakers(run, claimsPerCard(run)).map((part) =>
    pointAtCard(run, part, drawsALie(run, part)),
  );
}

export function pointAtCard(run: Run, part: Part, lie: boolean): Claim {
  const blackouts = blackoutsIn(run.table);
  const harmless = run.table.fan.flatMap((card, index) => (card.picture ? [index] : []));
  return { part, lie, card: pickOne(run.random, lie ? harmless : blackouts) };
}

/** With her fingers in her ears she does not hear you: then only a letter can help. */
export const canTalk = (run: Run): boolean => !isTonight(run, 'earsShut');

/** She learns from the first talk: after it only one part gives itself away. */
const claimsPerTalk = (run: Run): number => (run.table.talks === 0 ? termsOf(run.tariff).firstHints : 1);

/** At the next Blackout of this round fewer parts of her will point at a word than the first time. */
export const willSayLess = (run: Run): boolean =>
  run.table.talks > 0 && canTalk(run) && termsOf(run.tariff).firstHints > 1;

/** Lets her point at the two words. */
export function pointAtWords(run: Run): void {
  const round = run.table;
  round.rightWord = rollBelow(run.random, 2) === 0 ? 'mine' : 'yours';
  round.wordClaims = chooseSpeakers(run, claimsPerTalk(run)).map((part) => pointAtWord(run, part));
}

/** The rule stays the same: a truth points at what will hurt you, a lie at what would help. */
export function pointAtWord(run: Run, part: Part): WordClaim {
  const { rightWord } = run.table;
  const wrongWord: Word = rightWord === 'mine' ? 'yours' : 'mine';
  const lie = drawsALie(run, part);
  return { part, lie, word: lie ? rightWord : wrongWord };
}

/** The parts of her that say nothing about the two words. */
export const silentAtTheWords = (run: Run): Part[] =>
  speakingParts(run).filter((part) => !run.table.wordClaims.some((claim) => claim.part === part));

/** Never the same parts twice in a row, if she has a choice. The very first card of a run always has her mouth, and catches her. */
function chooseSpeakers(run: Run, atMost: number): Part[] {
  const round = run.table;
  const able = speakingParts(run);
  const count = Math.min(able.length, atMost);
  const always = run.stats.cards === 0 ? 'mouth' : null;
  let speakers: Part[] = [];
  for (let attempt = 0; attempt < 5; attempt++) {
    const others = pickSome(
      run.random,
      able.filter((part) => part !== always),
      always ? count - 1 : count,
    );
    speakers = PARTS.filter((part) => part === always || others.includes(part));
    if (speakers.join() !== round.pointedLast || able.length <= count) break;
  }
  round.pointedLast = speakers.join();
  return speakers;
}
