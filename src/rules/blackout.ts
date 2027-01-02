/** You hold the Blackout: a free first card, an umbrella, two words, a bribe, and a round that is lost. */
import { canTalk, pointAtWord, pointAtWords } from './claims.ts';
import { shuffleAndPoint } from './dealing.ts';
import { fire, strengthOf } from './flares.ts';
import { wattsOf } from './meter.ts';
import type { Part, Round, Run, Session, Word, WordClaim } from './model.ts';
import { finishRound } from './night.ts';
import { layOpen } from './slips.ts';
import { isLit } from './sockets.ts';

/**
 * Dust for one more part of her that points at a word. They know how much there is to lose: a word costs as much as the
 * night has for a number. And they talk to each other: every further part that you pay tonight wants 1 more.
 */
export const bribePrice = ({ night, paidTonight }: Pick<Run, 'night' | 'paidTonight'>): number =>
  night + 1 + paidTonight;

export function takeBlackout(session: Session, free: boolean): void {
  const { run, tell } = session;
  const round = run.table;
  run.stats.blackouts++;
  if (free) tell({ type: 'free blackout' });
  if (free || isSaved(session)) {
    fire(session, 'blackout', { free });
    shuffleAndPoint(session);
    return;
  }
  endRow(session);
  const isHopeless = !canTalk(run) && !run.tricks.includes('letter');
  tell({ type: 'blackout', canTalk: !isHopeless });
  fire(session, 'blackout');
  if (isHopeless) {
    loseRound(session);
    return;
  }
  run.phase = 'word';
  if (canTalk(run)) pointAtWords(run);
  else round.wordClaims = [];
  tell({ type: 'words', claims: shownWordClaims(round), nth: round.talks + 1 });
}

/** The row of caught lies is over: she got away with one, or you hold the Blackout. */
export function endRow({ run, tell }: Session): void {
  if (run.inARow === 0) return;
  run.inARow = 0;
  tell({ type: 'got away' });
}

const shownWordClaims = ({ wordClaims }: Round): Omit<WordClaim, 'lie'>[] =>
  wordClaims.map(({ part, word }) => ({ part, word }));

/** The umbrella on a picture saves you from one Blackout. Without it a UFO does, once a night, and twice if it is kissed. */
function isSaved({ run, tell }: Session): boolean {
  const round = run.table;
  if (round.magic.umbrella) {
    round.magic.umbrella = false;
    tell({ type: 'umbrella', socket: null });
    return true;
  }
  const socket = run.sockets.findIndex((lamp) => lamp?.id === 'ufo');
  const ufo = run.sockets[socket];
  if (!ufo || ufo.grown >= strengthOf(run, 'ufo')) return false;
  ufo.grown++;
  round.returned++;
  tell({ type: 'umbrella', socket });
  return true;
}

/** You hold the Blackout and say "mine!" or "yours!". `word` is null if a love letter speaks for you. */
export function sayWord(session: Session, word: Word | null): void {
  const { run, tell } = session;
  const round = run.table;
  const works = word === null || word === round.rightWord;
  if (word) round.talks++;
  tell({ type: 'word', word, works, claims: round.wordClaims });
  layOpen(session, round.wordClaims);
  if (!works) {
    loseRound(session);
    return;
  }
  round.returned++;
  run.stats.returned++;
  run.phase = 'card';
  fire(session, 'returned');
  shuffleAndPoint(session);
}

/** Dust loosens every tongue: one more part of her points at a word. */
export function bribe({ run, tell }: Session, part: Part): void {
  const dust = bribePrice(run);
  run.dust -= dust;
  run.paidTonight++;
  const claim = pointAtWord(run, part);
  run.table.wordClaims.push(claim);
  tell({ type: 'bribe', claim: { part, word: claim.word }, dust });
}

/** She thinks again about the two words. Whoever has just got a lamp from you tells the truth now. */
export function pointAtWordsAgain({ run, tell }: Session, parts: readonly Part[]): void {
  const round = run.table;
  round.wordClaims = parts.map((part) => pointAtWord(run, part));
  tell({ type: 'words', claims: shownWordClaims(round), nth: round.talks + 1 });
}

/** Without a word and without a letter there is only one thing left to do. */
export const giveUp = (session: Session): void => loseRound(session);

function loseRound(session: Session): void {
  const { run, tell } = session;
  const watts = whatTheSwitchWouldSend(run);
  const hasFuse = isLit(run, 'fuse');
  const saved = run.table.magic.safe || hasFuse ? Math.ceil(watts / 2) : 0;
  run.lostTonight++;
  run.stats.lostRounds++;
  run.stats.biggestLoss = Math.max(run.stats.biggestLoss, watts);
  tell({ type: 'charge lost', saved });
  fire(session, 'lost');
  if (!hasFuse) putOutKissedLamps(session);
  finishRound(session, saved);
}

/** The large number beside the switch, with the last word of every lamp. They say it on a sheet of paper: nothing happens. */
function whatTheSwitchWouldSend(run: Run): number {
  const onPaper = structuredClone(run);
  fire({ run: onPaper, tell: () => {} }, 'switch');
  return wattsOf(onPaper.table.meter);
}

function putOutKissedLamps({ run, tell }: Session): void {
  for (const socket of run.table.kissed) {
    const lamp = run.sockets[socket];
    if (!lamp) continue;
    lamp.dark = true;
    run.stats.lampsOut++;
    tell({ type: 'lamp out', socket });
  }
}
