import type { CardFace } from '../art/cards.ts';
import { Rng, type RngState } from './rng.ts';
import { LIVE, honestVoices, rollVoices, speakers, type Part, type TalkCfg, type Voice } from './talk.ts';
import { decide, learn, pool, type Cue, type ReaderState } from './reader.ts';

export type Side = 'you' | 'lumi';
export const other = (s: Side): Side => (s === 'you' ? 'lumi' : 'you');
export const SYMBOLS = ['lamp', 'key', 'teacup', 'spool', 'bell', 'snail', 'umbrella', 'perfume', 'scissors', 'sweater', 'cake', 'cat'] as const;
export interface Card { id: number; sym: CardFace; bow: boolean }

export interface HandCfg extends TalkCfg {
  pairs: number;
  /** Blackouts dealt to each side. Normally one, to Lumi. Two Blackouts are a pair: whoever unites them ends the danger for both. */
  odd: { you: 0 | 1; lumi: 0 | 1 };
  first: Side;
  /** One of her cards wears a bow on each of your draws: worth more if it is harmless. She ties it without looking. */
  bow: boolean;
  /** Whoever ends with the Blackout wins. She perks DOWN at it then, because she wants to keep it. */
  lucky: boolean;
  /** She cannot see you (sleep mask): she only guesses which of your cards to take. */
  blind: boolean;
  baseStake: number;
  /** "DOUBLE IT?" One more light at stake, one more reward if you win. */
  double: boolean;
  /** The first time the Blackout comes back to you costs nothing extra. */
  soft: boolean;
}
export const defaultHand: HandCfg = {
  pairs: 5, odd: { you: 0, lumi: 1 }, first: 'you', mouth: 'act', acting: [], voices: 2, hidden: [], always: [], honest: [], quiet: 0, bow: false, lucky: false, blind: false, baseStake: 1, double: false, soft: false,
};

/** One risky draw of yours, kept for the notes, the lie replay and the paper after the hand. */
export interface Evidence { voices: Voice[]; took: number; blackout: boolean; k: number; fed: boolean; cards: number[]; oddId: number }

export interface HandState {
  rng: RngState;
  cfg: HandCfg;
  you: Card[];
  lumi: Card[];
  turn: Side;
  /** What her parts say on your risky draw. Null on every other turn. */
  voices: Voice[] | null;
  spoke: Part[];
  fed: boolean;
  /** Times the Blackout has reached your hand. Each return makes the hand heavier. */
  came: number;
  /** Times it has reached hers after the deal. */
  gave: number;
  flustered: boolean;
  /** Living parts whose lie was found out in this hand, in that order. */
  caught: Part[];
  pairsYou: Card[];
  pairsLumi: Card[];
  evidence: Evidence[];
  over: null | { winner: Side | 'nobody' };
}

const hasOdd = (h: readonly Card[]) => h.some((c) => c.sym === 'blackout');
/** Who goes into the next hand still lying: whoever was found out has nothing to hide any more. */
export const liars = (s: Pick<HandState, 'cfg' | 'caught'>): Part[] => s.cfg.acting.filter((p) => !s.caught.includes(p));
export const isRisky = (s: HandState): boolean => hasOdd(s.turn === 'you' ? s.lumi : s.you);
/** Lights she puts out if you lose now. */
export const stake = (s: HandState): number => s.cfg.baseStake + (s.cfg.double ? 1 : 0) + Math.max(0, s.came - 1 - (s.cfg.soft ? 1 : 0));

export function deal(cfg: HandCfg, seed: number | RngState): HandState {
  const rng = new Rng(seed); const syms = rng.sample(SYMBOLS, cfg.pairs); let id = 0;
  const mk = (sym: CardFace): Card => ({ id: id++, sym, bow: false }); const you: Card[] = [], lumi: Card[] = [];
  for (const s of syms) { you.push(mk(s)); lumi.push(mk(s)); }
  if (cfg.odd.you) you.push(mk('blackout')); if (cfg.odd.lumi) lumi.push(mk('blackout'));
  rng.shuffle(you); rng.shuffle(lumi);
  return startTurn({
    rng: rng.s, cfg, you, lumi, turn: cfg.first, voices: null, spoke: [], fed: false, came: cfg.odd.you, gave: 0, flustered: false, caught: [], pairsYou: [], pairsLumi: [], evidence: [], over: null,
  });
}

const asTalk = (c: Card) => ({ id: c.id, blackout: c.sym === 'blackout' });

/** Decides what she shows on your next risky draw. Her cards are already fixed: nothing here can move the Blackout. */
export function startTurn(s: HandState): HandState {
  if (s.over || s.turn !== 'you' || !isRisky(s)) return { ...s, voices: null, fed: false };
  const rng = new Rng(s.rng); const who = speakers(s.cfg, s.spoke, s.lumi.length, rng); const voices = rollVoices(s.lumi.map(asTalk), s.cfg, who, s.flustered, rng);
  // The bow goes on a card that some part of her body wants, so it is worth a thought every time.
  const want = [...new Set(voices.filter((v) => v.part !== 'mouth' && v.card !== null).map((v) => v.card!))], bow = s.cfg.bow && s.lumi.length > 1 ? rng.pick(want.length ? want : s.lumi.map((c) => c.id)) : -1;
  return { ...s, lumi: s.lumi.map((c) => ({ ...c, bow: c.id === bow })), voices, spoke: who, fed: false, flustered: false, rng: rng.s };
}

/** Parts that could take over a lie now. */
export const spare = (s: Pick<HandState, 'cfg' | 'caught'>): Part[] => LIVE.filter((p) => !s.caught.includes(p) && !s.cfg.hidden.includes(p) && !s.cfg.honest.includes(p));
/** A lie that was found out is no use any more: that part is honest for the rest of the hand, and exactly one of the parts you have not caught yet acts instead. */
function moveLie(s: HandState, found: readonly Part[]): HandState {
  const x = { ...s, caught: [...s.caught, ...found] }, left = spare(x), still = s.cfg.acting.filter((p) => left.includes(p)), rng = new Rng(s.rng); const next = still.length ? [rng.pick(still)] : left.length ? [rng.pick(left)] : [];
  return { ...x, cfg: { ...s.cfg, acting: next }, rng: rng.s };
}

export const canFeed = (s: HandState, lit: number): boolean => !s.over && s.turn === 'you' && !!s.voices && !s.fed && lit >= 2;
/** Give her a light (the caller removes the bulb). For this draw everything she shows is real. */
export const feed = (s: HandState): HandState => ({ ...s, fed: true, voices: honestVoices(s.lumi.map(asTalk), s.cfg.hidden) });

export interface Took { state: HandState; card: Card; pair: Card | null; blackout: boolean; called: Part[]; bow: boolean }

function settle(s: HandState): HandState {
  if (s.you.length && s.lumi.length) return s;
  const y = hasOdd(s.you), l = hasOdd(s.lumi); if (!y && !l) return { ...s, over: { winner: 'nobody' } };
  const stuck: Side = y ? 'you' : 'lumi'; return { ...s, over: { winner: s.cfg.lucky ? stuck : other(stuck) } };
}

function move(s: HandState, from: Side, id: number): { s: HandState; card: Card; pair: Card | null } {
  const src = [...s[from]]; const i = src.findIndex((c) => c.id === id); if (i < 0) throw new Error(`card ${id} is not in ${from}'s hand`);
  const [raw] = src.splice(i, 1); const card = { ...raw, bow: false }; const to = other(from); const dst = [...s[to]]; const j = dst.findIndex((c) => c.sym === card.sym); let pair: Card | null = null;
  const next: HandState = { ...s };
  if (j >= 0) { [pair] = dst.splice(j, 1); if (to === 'you') next.pairsYou = [...s.pairsYou, card, pair]; else next.pairsLumi = [...s.pairsLumi, card, pair]; }
  else { const rng = new Rng(s.rng); dst.splice(rng.int(dst.length + 1), 0, card); next.rng = rng.s; }
  next[from] = src; next[to] = dst; return { s: next, card, pair };
}

/** You take a card from Lumi. */
export function take(s: HandState, id: number): Took {
  if (s.over) throw new Error('hand is over'); if (s.turn !== 'you') throw new Error('not your turn');
  const risky = isRisky(s); const { s: n, card, pair } = move(s, 'lumi', id); const blackout = card.sym === 'blackout'; const bow = !!s.lumi.find((c) => c.id === id)?.bow; let next = n; let called: Part[] = [];
  if (risky && s.voices) {
    const good = s.cfg.lucky ? blackout : !blackout;
    called = good && !s.fed ? s.voices.filter((v) => v.card === id && !v.real && !(v.part === 'mouth' && s.cfg.mouth === 'paint')).map((v) => v.part) : []; // A painted mouth knows nothing: that is no lie.
    next = { ...next, flustered: called.length > 0, evidence: [...s.evidence, { voices: s.voices, took: id, blackout, k: s.lumi.length, fed: s.fed, cards: s.lumi.map((c) => c.id), oddId: s.lumi.find((c) => c.sym === 'blackout')!.id }] };
  }
  if (blackout && !pair) next = { ...next, came: s.came + 1 };
  next = settle({ ...next, turn: 'lumi', voices: null, fed: false });
  // With the last pair on the table there is nothing left to lie about: the lie stays where it was found.
  const found = called.filter((p) => p !== 'mouth'); if (found.length) next = next.over ? { ...next, caught: [...next.caught, ...found] } : moveLie(next, found);
  return { state: next, card, pair, blackout, called, bow: bow && !blackout };
}

/** The first of your cards she puts her finger on, before you have said a word. */
export function touch(s: HandState, reader: ReaderState, cues: readonly Cue[]): { state: HandState; id: number } { const rng = new Rng(s.rng), id = cues[rng.pick(s.cfg.blind ? cues.map((_, i) => i) : pool(reader, cues, s.cfg.lucky))].id; return { state: { ...s, rng: rng.s }, id }; }
/** Lumi decides which of your cards to take. On a free draw she just grabs one. */
export function plan(s: HandState, reader: ReaderState, cues: readonly Cue[]): { state: HandState; id: number } {
  const rng = new Rng(s.rng), id = isRisky(s) && cues.length ? cues[decide(reader, cues, rng, s.cfg.blind, s.cfg.lucky)].id : rng.pick(s.you).id; return { state: { ...s, rng: rng.s }, id };
}

/** Night 5, in the dark: she asks "is it this one?" and believes whatever you say. */
export function trusting(s: HandState, asked: number, saidItIsTheBlackout: boolean): { state: HandState; id: number } {
  const rng = new Rng(s.rng); const rest = s.you.filter((c) => c.id !== asked); const id = saidItIsTheBlackout && rest.length ? rng.pick(rest).id : asked; return { state: { ...s, rng: rng.s }, id };
}

/** She shuffles before you draw, so the Blackout has to be found again every time. Only with her mouth on: the Lumi without it does not move the cards. */
export const shuffles = (s: HandState): boolean => !s.over && s.turn === 'you' && s.cfg.mouth !== 'none' && isRisky(s);
export function mixed(s: HandState): HandState { const rng = new Rng(s.rng); return { ...s, lumi: rng.shuffle([...s.lumi]), rng: rng.s }; }
/** Lumi takes a card from you. Pass the cues she saw so that she can learn from the result. */
export function give(s: HandState, id: number, reader: ReaderState, cues: readonly Cue[] = []): Took & { reader: ReaderState } {
  if (s.over) throw new Error('hand is over'); if (s.turn !== 'lumi') throw new Error('not her turn');
  const risky = isRisky(s); const odd = cues.findIndex((c) => s.you.find((y) => y.id === c.id)?.sym === 'blackout'); const { s: n, card, pair } = move(s, 'you', id); const blackout = card.sym === 'blackout';
  let next: HandState = blackout && !pair ? { ...n, gave: s.gave + 1 } : n; next = settle({ ...next, turn: 'you' }); if (!next.over) next = startTurn(shuffles(next) ? mixed(next) : next);
  return { state: next, card, pair, blackout, called: [], bow: false, reader: risky && cues.length > 1 && !s.cfg.blind ? learn(reader, cues, cues.findIndex((c) => c.id === id), odd) : reader };
}
