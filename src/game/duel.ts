import { Rng, type RngState } from './rng.ts';
import { honestTells, partsWith, rollTells, type Mood, type Part, type Tell, type Tells } from './tells.ts';
import { choose, learn, type Cue, type Reading, type ReaderState } from './reader.ts';

export type Side = 'you' | 'lumi';
export const other = (s: Side): Side => (s === 'you' ? 'lumi' : 'you');
export const SYMBOLS = ['lamp', 'key', 'teacup', 'spool', 'bell', 'snail', 'umbrella', 'perfume', 'scissors', 'sweater', 'cake', 'cat'] as const;
export type Sym = (typeof SYMBOLS)[number] | 'blackout';
export interface Card { id: number; sym: Sym; gold: boolean; mark: boolean }

export interface HandCfg {
  pairs: number;
  golds: number;
  /** Blackouts dealt to each side. Normally one, to Lumi. A second Blackout is its partner: whoever unites them ends the danger for both. */
  odd: { you: 0 | 1; lumi: 0 | 1 };
  /** Who draws first. */
  first: Side;
  /** Live masks for this hand (the mouth is always one unless mouthless). */
  masks: Part[];
  mouthless: boolean;
  leak: number;
  act: number;
  doubleBluff: number;
  bluffPerCall: number;
  sync: number;
  fakeTreasure: number;
  maskDelay: number;
  /** Whoever ends with the Blackout wins. */
  lucky: boolean;
  /** Every reaction is shown reversed. */
  opposite: boolean;
  readSkill: number;
  baseStake: number;
}
export const defaultHand: HandCfg = {
  pairs: 5, golds: 1, odd: { you: 0, lumi: 1 }, first: 'you', masks: [], mouthless: false, leak: 0.75, act: 0.8, doubleBluff: 0.25, bluffPerCall: 0.08, sync: 0,
  fakeTreasure: 0.2, maskDelay: 260, lucky: false, opposite: false, readSkill: 1, baseStake: 1,
};

/** What was visible and what was true for one of your risky draws. Feeds the notes and the recap. */
export interface Evidence { up: Part[]; down: Part[]; lied: Part[]; honest: Part[]; blackout: boolean; k: number }

export interface HandState {
  rng: RngState;
  cfg: HandCfg;
  you: Card[];
  lumi: Card[];
  turn: Side;
  tells: Tells | null;
  /** She was fed a light: everything she shows on this draw is true. */
  fed: boolean;
  /** Times the Blackout has reached your hand. Each return makes the hand heavier. */
  came: number;
  /** Times it has reached hers after the deal. */
  gave: number;
  flustered: boolean;
  calls: number;
  pairsYou: Card[];
  pairsLumi: Card[];
  goldYou: number;
  goldLumi: number;
  evidence: Evidence[];
  over: null | { winner: Side | 'nobody' };
}

const hasOdd = (h: readonly Card[]) => h.some((c) => c.sym === 'blackout');
export const isRisky = (s: HandState): boolean => hasOdd(s.turn === 'you' ? s.lumi : s.you);
/** Bulbs she drinks if you lose now. */
export const stake = (s: HandState): number => s.cfg.baseStake + Math.max(0, s.came - 1);
/** Reward weight if you win now. */
export const prize = (s: HandState): number => 1 + Math.max(0, s.gave - s.cfg.odd.you);

export function deal(cfg: HandCfg, seed: number | RngState, calls = 0): HandState {
  const rng = new Rng(seed);
  const syms = rng.sample(SYMBOLS, cfg.pairs);
  let id = 0;
  const mk = (sym: Sym, gold = false): Card => ({ id: id++, sym, gold, mark: false });
  const you: Card[] = [], lumi: Card[] = [];
  syms.forEach((s, i) => { const g = i < cfg.golds; you.push(mk(s, g)); lumi.push(mk(s, g)); });
  if (cfg.odd.you) you.push(mk('blackout'));
  if (cfg.odd.lumi) lumi.push(mk('blackout'));
  rng.shuffle(you); rng.shuffle(lumi);
  const s: HandState = {
    rng: rng.s, cfg, you, lumi, turn: cfg.first, tells: null, fed: false, came: cfg.odd.you, gave: 0, flustered: false, calls,
    pairsYou: [], pairsLumi: [], goldYou: 0, goldLumi: 0, evidence: [], over: null,
  };
  return startTurn(s);
}

const asTell = (c: Card) => ({ id: c.id, blackout: c.sym === 'blackout', gold: c.gold });

/** Rolls her reactions when it is your turn. Her cards are already fixed: only what she shows is decided here. */
export function startTurn(s: HandState): HandState {
  if (s.over || s.turn !== 'you') return { ...s, tells: null, fed: false };
  const rng = new Rng(s.rng);
  const cards = s.lumi.map(asTell);
  let masks: Part[] = s.cfg.masks.filter((m) => m !== 'mouth');
  if (s.flustered && masks.length) masks = masks.filter((_, i) => i !== rng.int(masks.length));
  if (!s.cfg.mouthless) masks = ['mouth', ...masks];
  const rules = {
    masks, leak: s.cfg.leak, act: s.cfg.act, sync: s.cfg.sync, fakeTreasure: s.cfg.fakeTreasure, maskDelay: s.cfg.maskDelay,
    doubleBluff: Math.min(0.55, s.cfg.doubleBluff + s.cfg.bluffPerCall * s.calls),
  };
  return { ...s, tells: rollTells(cards, rules, rng), fed: false, flustered: false, rng: rng.s };
}

/** What the player sees on one part, after house rules that change how reactions are displayed. */
export function shown(s: HandState, t: Tell): Mood {
  let m: number = t.mood;
  if (s.cfg.lucky && m === 1) m = -1; // the Blackout is precious now, so she is sad to lose it
  if (s.cfg.opposite) m = -m;
  return (m === 0 ? 0 : m) as Mood;
}

export const canFeed = (s: HandState, lit: number): boolean => !s.over && s.turn === 'you' && !s.fed && isRisky(s) && lit >= 2;
/** Feed her a light (the caller removes the bulb). She shows the truth for this draw. */
export function feed(s: HandState): HandState { return { ...s, fed: true, tells: honestTells(s.lumi.map(asTell)) }; }

export interface Took { state: HandState; card: Card; pair: Card | null; blackout: boolean; called: Part[]; gold: boolean }

function settle(s: HandState): HandState {
  if (s.you.length && s.lumi.length) return s;
  const y = hasOdd(s.you), l = hasOdd(s.lumi);
  if (!y && !l) return s.you.length + s.lumi.length === 0 ? { ...s, over: { winner: 'nobody' } } : { ...s, over: { winner: s.you.length ? 'lumi' : 'you' } };
  const stuck: Side = y ? 'you' : 'lumi';
  return { ...s, over: { winner: s.cfg.lucky ? stuck : other(stuck) } };
}

function move(s: HandState, from: Side, id: number): { s: HandState; card: Card; pair: Card | null } {
  const src = [...s[from]]; const i = src.findIndex((c) => c.id === id);
  if (i < 0) throw new Error(`card ${id} is not in ${from}'s hand`);
  const [card] = src.splice(i, 1); const to = other(from); const dst = [...s[to]];
  const j = dst.findIndex((c) => c.sym === card.sym); let pair: Card | null = null;
  const next: HandState = { ...s };
  if (j >= 0) {
    [pair] = dst.splice(j, 1);
    if (to === 'you') { next.pairsYou = [...s.pairsYou, card, pair]; if (card.gold) next.goldYou = s.goldYou + 1; } else { next.pairsLumi = [...s.pairsLumi, card, pair]; if (card.gold) next.goldLumi = s.goldLumi + 1; }
  } else { const rng = new Rng(s.rng); dst.splice(rng.int(dst.length + 1), 0, card); next.rng = rng.s; }
  next[from] = src; next[to] = dst;
  return { s: next, card, pair };
}

/** You take a card from Lumi. */
export function take(s: HandState, id: number): Took {
  if (s.over) throw new Error('hand is over'); if (s.turn !== 'you') throw new Error('not your turn');
  const risky = isRisky(s); const t = s.tells?.[id];
  const { s: n, card, pair } = move(s, 'lumi', id);
  const blackout = card.sym === 'blackout';
  let called: Part[] = [];
  let next = n;
  if (risky && t && s.tells) {
    const bad = s.cfg.lucky ? !blackout : blackout;
    called = !bad && !s.fed ? partsWith(t, 1).filter((p) => t[p].mask) : [];
    const lied = new Set<Part>(), honest = new Set<Part>();
    // Only what this draw proves: a part that pushed the card you took was right or wrong about it.
    for (const p of partsWith(t, 1)) (blackout ? honest : lied).add(p);
    if (s.lumi.length === 2) { const o = s.lumi.find((c) => c.id !== id)!; for (const p of partsWith(s.tells[o.id], 1)) (o.sym === 'blackout' ? honest : lied).add(p); }
    next = { ...next, evidence: [...s.evidence, { up: partsWith(t, 1), down: partsWith(t, -1), lied: [...lied], honest: [...honest], blackout, k: s.lumi.length }] };
    if (called.length) next = { ...next, flustered: true, calls: s.calls + 1 }; else if (!blackout) next = { ...next, calls: Math.max(0, s.calls - 0.5) };
  }
  if (blackout && !pair) next = { ...next, came: s.came + 1 };
  next = settle({ ...next, turn: 'lumi', tells: null, fed: false });
  return { state: next, card, pair, blackout, called, gold: !!pair && card.gold };
}

/** Lumi decides which of your cards to take. On a free draw she just grabs one. */
export function plan(s: HandState, reader: ReaderState, cues: readonly Cue[], skill = s.cfg.readSkill): { state: HandState; id: number; reading: Reading | null } {
  const rng = new Rng(s.rng);
  if (!isRisky(s)) { const id = rng.pick(s.you).id; return { state: { ...s, rng: rng.s }, id, reading: null }; }
  const reading = choose(reader, cues, skill, rng, !s.cfg.lucky);
  return { state: { ...s, rng: rng.s }, id: cues[reading.index].id, reading };
}

/** Lumi takes a card from you. Pass the cues she saw so that she can learn from the result. */
export function give(s: HandState, id: number, reader: ReaderState, cues: readonly Cue[] = []): Took & { reader: ReaderState } {
  if (s.over) throw new Error('hand is over'); if (s.turn !== 'lumi') throw new Error('not her turn');
  const risky = isRisky(s);
  const odd = cues.findIndex((c) => s.you.find((y) => y.id === c.id)?.sym === 'blackout');
  const { s: n, card, pair } = move(s, 'you', id);
  const blackout = card.sym === 'blackout';
  let next: HandState = blackout && !pair ? { ...n, gave: s.gave + 1 } : n;
  next = settle({ ...next, turn: 'you' });
  if (!next.over) next = startTurn(next);
  // She only learns when the truth shows itself: she drew it, or just one other card was left.
  const known = risky && cues.length > 1 && (blackout || s.you.length === 2);
  return { state: next, card, pair, blackout, called: [], gold: !!pair && card.gold, reader: known ? learn(reader, cues, odd) : reader };
}
