import type { Rng } from './rng.ts';

/** The parts of Lumi that react when you reach for one of her cards. */
export type Part = 'mouth' | 'eyes' | 'antennae' | 'wings';
export const PARTS: readonly Part[] = ['mouth', 'eyes', 'antennae', 'wings'];
/** Parts that can be either a reflex or a mask. The mouth is always a mask: it is not real. */
export const LIVE_PARTS: readonly Part[] = ['eyes', 'antennae', 'wings'];
/** -1 sad (do not take it), 0 calm, 1 hopeful (take it). */
export type Mood = -1 | 0 | 1;

export interface Tell { mood: Mood; mask: boolean; delay: number }
/** tells[cardId][part] */
export type Tells = Record<number, Record<Part, Tell>>;

export interface TellRules {
  /** Parts she controls right now. Always contains the mouth unless honest. */
  masks: Part[];
  /** Chance that a reflex shows itself on a given draw. Reflexes never lie, they sometimes stay quiet. */
  leak: number;
  /** Chance that a mask takes part in tonight's act on a given draw. */
  act: number;
  /** Chance that a mask points at the Blackout itself, hoping you will call the bluff. */
  doubleBluff: number;
  /** Chance that a mask copies the mouth's target instead of choosing its own. */
  sync: number;
  /** Chance that masks fake sadness on the Blackout, as if it were a treasure. */
  fakeTreasure: number;
  /** Start of a masked reaction, in milliseconds after the hover. Reflexes start at once. */
  maskDelay: number;
}

export interface TellCard { id: number; blackout: boolean; gold: boolean }

const calm = (mask: boolean): Tell => ({ mood: 0, mask, delay: 0 });

export function rollTells(cards: readonly TellCard[], r: TellRules, rng: Rng): Tells {
  const out: Tells = {};
  for (const c of cards) out[c.id] = { mouth: calm(true), eyes: calm(false), antennae: calm(false), wings: calm(false) };
  const odd = cards.find((c) => c.blackout);
  const safe = cards.filter((c) => !c.blackout);
  const golds = safe.filter((c) => c.gold);
  const choose = () => (!odd ? null : rng.chance(r.doubleBluff) || !safe.length ? odd : rng.pick(safe));
  const lead = choose();
  for (const p of PARTS) {
    const mask = r.masks.includes(p);
    if (mask) {
      const on = rng.chance(r.act);
      const d = r.maskDelay * rng.range(0.85, 1.15);
      const target = p === 'mouth' || rng.chance(r.sync) ? lead : choose();
      const treasure = odd && target !== odd && rng.chance(r.fakeTreasure);
      for (const c of cards) out[c.id][p].mask = true;
      if (on && target) out[target.id][p] = { mood: 1, mask: true, delay: d };
      if (on && treasure && odd) out[odd.id][p] = { mood: -1, mask: true, delay: d };
    } else if (p !== 'mouth') {
      if (odd && rng.chance(r.leak)) out[odd.id][p] = { mood: 1, mask: false, delay: rng.range(0, 40) };
      for (const g of golds) if (rng.chance(r.leak)) out[g.id][p] = { mood: -1, mask: false, delay: rng.range(0, 40) };
    }
  }
  return out;
}

/** Everything true, nothing quiet: what she shows after you feed her a light. */
export function honestTells(cards: readonly TellCard[]): Tells {
  const out: Tells = {};
  for (const c of cards) {
    const m: Mood = c.blackout ? 1 : c.gold ? -1 : 0;
    out[c.id] = { mouth: calm(true), eyes: { mood: m, mask: false, delay: 0 }, antennae: { mood: m, mask: false, delay: 0 }, wings: { mood: m, mask: false, delay: 0 } };
  }
  return out;
}

export const partsWith = (t: Record<Part, Tell>, mood: Mood): Part[] => PARTS.filter((p) => t[p].mood === mood);
