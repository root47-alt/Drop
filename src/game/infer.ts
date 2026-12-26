import { isRisky, type HandState } from './duel.ts';
import { LIVE_PARTS, PARTS, type Part, type Tells } from './tells.ts';

/** What a careful player could work out from what has been visible. Used by the balance bots and by the optional hints. */
export interface Belief { hyps: { masks: Part[]; w: number }[] }

export function subsets(n: number, pool: readonly Part[]): Part[][] {
  const out: Part[][] = [];
  const go = (i: number, a: Part[]) => { if (a.length === n) { out.push(a); return; } for (let j = i; j < pool.length; j++) go(j + 1, [...a, pool[j]]); };
  go(0, []); return out;
}

/** n = number of live masks tonight. knowsMouth: the player has understood that the mouth is never real. */
export function newBelief(n: number, knowsMouth = true): Belief {
  const h = knowsMouth ? subsets(n, LIVE_PARTS).map((s) => ['mouth', ...s] as Part[]) : subsets(n + 1, PARTS);
  return { hyps: h.map((masks) => ({ masks, w: 1 / h.length })) };
}

/** Chance of the visible pattern if these parts are masks and the Blackout is card i. */
function likelihood(t: Tells, ids: number[], masks: readonly Part[], i: number, r: { leak: number; act: number; sync: number; bluff: number }): number {
  const k = ids.length; let l = 1;
  const target = (p: Part) => ids.findIndex((id) => t[id][p].mood === 1);
  for (const p of PARTS) {
    if (masks.includes(p)) continue;
    const g = target(p); if (g >= 0 && g !== i) return 0; // a reflex never lies
    l *= g >= 0 ? r.leak : 1 - r.leak;
  }
  const tp = (j: number) => (j === i ? r.bluff : (1 - r.bluff) / Math.max(1, k - 1));
  let act = 0;
  for (let lead = 0; lead < k; lead++) {
    let v = tp(lead);
    for (const p of masks) {
      const g = target(p);
      if (p === 'mouth') v *= g >= 0 ? (g === lead ? r.act : 0) : 1 - r.act;
      else v *= g >= 0 ? r.act * ((g === lead ? r.sync : 0) + (1 - r.sync) * tp(g)) : 1 - r.act;
    }
    act += v;
  }
  return l * act;
}

const rates = (s: HandState) => ({ leak: s.cfg.leak, act: s.cfg.act, sync: s.cfg.sync, bluff: Math.min(0.55, s.cfg.doubleBluff + s.cfg.bluffPerCall * s.calls) });

/** Probability that each of her cards (in hand order) is the Blackout. */
export function blackoutOdds(b: Belief, s: HandState): number[] {
  const ids = s.lumi.map((c) => c.id); const n = ids.length;
  if (!s.tells || !isRisky(s)) return ids.map(() => 0);
  if (s.fed) return s.lumi.map((c) => (s.tells![c.id].eyes.mood === 1 ? 1 : 0));
  const r = rates(s); const p = new Array<number>(n).fill(0);
  for (const h of b.hyps) if (h.w > 0) for (let i = 0; i < n; i++) p[i] += h.w * likelihood(s.tells, ids, h.masks, i, r);
  const z = p.reduce((a, x) => a + x, 0);
  return z > 0 ? p.map((x) => x / z) : p.map(() => 1 / n);
}

/** Update after taking card `id` in state s. */
export function observe(b: Belief, s: HandState, id: number): Belief {
  if (!s.tells || !isRisky(s) || s.fed) return b;
  const ids = s.lumi.map((c) => c.id); const took = s.lumi.findIndex((c) => c.id === id); const hit = s.lumi[took].sym === 'blackout'; const r = rates(s);
  const hyps = b.hyps.map((h) => { let l = 0; for (let i = 0; i < ids.length; i++) if (hit ? i === took : i !== took) l += likelihood(s.tells!, ids, h.masks, i, r); return { masks: h.masks, w: h.w * l }; });
  const z = hyps.reduce((a, h) => a + h.w, 0);
  return z > 0 ? { hyps: hyps.map((h) => ({ masks: h.masks, w: h.w / z })) } : { hyps: b.hyps.map((h) => ({ masks: h.masks, w: 1 / b.hyps.length })) };
}

/** She may have swapped a mask: loosen what we think we know. */
export function loosen(b: Belief, p: number): Belief { const u = 1 / b.hyps.length; return { hyps: b.hyps.map((h) => ({ masks: h.masks, w: (1 - p) * h.w + p * u })) }; }

/** Chance that each part is a mask right now. */
export function maskOdds(b: Belief): Record<Part, number> {
  const o: Record<Part, number> = { mouth: 0, eyes: 0, antennae: 0, wings: 0 };
  for (const h of b.hyps) for (const p of h.masks) o[p] += h.w;
  return o;
}
