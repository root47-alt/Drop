/** Scripted players. They see only what a person sees: icons, masks, and what the paper has proven. Used by the balance tools and the robot. */
import { canFeed, give, isRisky, plan, take, trusting, deal, type HandCfg, type HandState } from '../src/game/duel.ts';
import { price } from '../src/game/run.ts';
import { photo, sugar, takeback, usable, type TrickCtx } from '../src/game/tricks.ts';
import { feed } from '../src/game/duel.ts';
import { blackoutOdds, newBelief, observe, shifted, type Belief } from '../src/game/infer.ts';
import { beliefs, type Cue, type ReaderState } from '../src/game/reader.ts';
import type { TrickId } from '../src/content/types.ts';
import type { Rng } from '../src/game/rng.ts';

export type Bot = 'blind' | 'avoid' | 'follow' | 'casual' | 'reason' | 'notes' | 'logic' | 'greedy';
export const BOTS: Bot[] = ['blind', 'avoid', 'follow', 'casual', 'reason', 'notes', 'logic', 'greedy'];
const fresh = (s: HandState): Belief => newBelief(s.cfg.acting.length, s.cfg.hidden, [...s.cfg.honest, ...s.caught]);
const least = (v: number[], rng: Rng) => { const m = Math.min(...v); return rng.pick(v.map((_, i) => i).filter((i) => v[i] <= m + 1e-9)); };
export function choose(bot: Bot, s: HandState, b: Belief, rng: Rng, seen: Map<number, boolean> = new Map()): { id: number; risk: number } {
  if (!isRisky(s) || !s.voices || bot === 'blind') return { id: rng.pick(s.lumi).id, risk: 1 / s.lumi.length };
  if (s.cfg.lucky) { const o = blackoutOdds(bot === 'notes' || bot === 'logic' ? b : fresh(s), s); const i = least(o.map((x) => -x + (bot === 'logic' ? 0 : rng.range(0, 0.4))), rng); return { id: s.lumi[i].id, risk: 0 }; }
  const known = [...seen].find(([id, odd]) => odd && s.lumi.some((c) => c.id === id)); if (known && s.lumi.length > 1) { const id = rng.pick(s.lumi.filter((c) => c.id !== known[0])).id; return { id, risk: 0 }; }
  const safe = s.lumi.find((c) => seen.get(c.id) === false); if (safe) return { id: safe.id, risk: 0 };
  if (bot === 'greedy') { // Knows everything a careful player can know and takes a risk when dust is worth it.
    const odds = blackoutOdds(b, s), cost = price(s) * 2 * 0.45; const v = s.lumi.map((c, i) => { let gain = 0; if (odds[i] < 1) { const w = b.h.map((h) => ({ h, w: h.w * likely(s, h.acting, c.id) })), z = w.reduce((a, x) => a + x.w, 0); if (z > 0) for (const x of w) gain += (x.w / z) * s.voices!.filter((y) => y.part !== 'mouth' && y.card === c.id && x.h.acting.includes(y.part)).length; if (c.bow) gain += 2; } return -((1 - odds[i]) * gain - odds[i] * cost); }); const i = least(v, rng); return { id: s.lumi[i].id, risk: odds[i] };
  }
  const count = (all: boolean) => s.lumi.map((c) => s.voices!.filter((v) => v.card === c.id && (all || v.part !== 'mouth')).length); let v: number[];
  if (bot === 'avoid') v = count(true); else if (bot === 'follow') v = count(true).map((x) => -x);
  else if (bot === 'casual') { const mostly = s.fed || s.cfg.acting.length < 2; v = count(false).map((x) => (mostly ? x : -x) + rng.range(0, 0.9)); }
  else { const o = blackoutOdds(bot === 'reason' ? fresh(s) : b, s); v = bot === 'notes' ? o.map((x) => x + rng.range(0, 0.4)) : o; const i = least(v, rng); return { id: s.lumi[i].id, risk: o[i] }; }
  const i = least(v, rng); return { id: s.lumi[i].id, risk: s.lumi.length === 2 ? 0.4 : 0.15 };
}
/** Chance that these parts act, given that card `id` turned out to be harmless: is some place left for the Blackout? */
function likely(s: HandState, acting: readonly string[], id: number): number { let n = 0; for (const c of s.lumi) { if (c.id === id) continue; if (s.voices!.every((v) => (v.part === 'mouth' ? s.cfg.mouth === 'paint' || v.card !== c.id : v.card === null || (acting.includes(v.part) ? v.card !== c.id : v.card === c.id)))) n++; } return n; }
export function cues(bot: Bot, s: HandState, r: ReaderState, rng: Rng): Cue[] {
  const n = s.you.length, odd = s.you.findIndex((c) => c.sym === 'blackout'); const plain = (o: number[], lift: number): Cue[] => o.map((ci, x) => ({ id: s.you[ci].id, x: n < 2 ? 0.5 : x / (n - 1), lifted: x === lift, grip: 0 }));
  if (odd < 0 || bot === 'blind') return plain(rng.shuffle(s.you.map((_, i) => i)), -1);
  const mk = (place: number, lift: number) => { const o = s.you.map((_, i) => i).filter((i) => i !== odd); o.splice(place, 0, odd); return plain(o, lift); };
  if (bot !== 'notes' && bot !== 'logic' && bot !== 'greedy') { const p = rng.chance(0.5) ? 0 : rng.int(n); return mk(p, rng.chance(0.55) ? p : -1); }
  let best = mk(rng.int(n), -1), bv = Infinity; for (let i = 0; i < 8; i++) { const p = rng.int(n), c = mk(p, rng.chance(0.6) ? p : rng.int(n + 1) - 1), v = beliefs(r, c)[p] + rng.range(0, bot === 'logic' || bot === 'greedy' ? 0.15 : 0.5); if (v < bv) { bv = v; best = c; } } return best;
}
export interface Played { s: HandState; reader: ReaderState; b: Belief; fed: number; /** Lies of her body that you took: 1 dust each. */ called: number; /** The mouth, which pays once a night. */ mouth: number; bows: number; wool: boolean; used: TrickId[]; draws: number }
/** Plays one hand. `lit` = lights left to give away. Tricks are used the moment they help. */
export function playHand(bot: Bot, cfg: HandCfg, b: Belief, reader: ReaderState, lit: number, rng: Rng, tricks: TrickId[] = [], candle = false): Played {
  let s = deal(cfg, rng.int(2 ** 31)), fed = 0, called = 0, mouth = 0, bows = 0, wool = false, draws = 0, letter = false; const left = [...tricks], used: TrickId[] = []; let seen = new Map<number, boolean>(), before: HandState | null = null;
  const ctx = (): TrickCtx => ({ before, wool, letter, lifted: null }); const use = (id: TrickId) => { const i = left.indexOf(id); if (i < 0 || bot === 'blind' || usable(s, id, ctx()) !== 'ok') return false; left.splice(i, 1); used.push(id); return true; };
  while (!s.over) {
    if (s.turn === 'you') {
      const risky = isRisky(s); seen = new Map([...seen].filter(([id]) => s.lumi.some((c) => c.id === id)));
      if (risky) { if (s.cfg.acting.length && use('sugar')) { const x = sugar(s); s = x.state; b = fresh(s); } if (choose(bot, s, b, rng, seen).risk > 0.3) { if (use('flashlight')) { const c = rng.pick(s.lumi.filter((x) => !seen.has(x.id))); seen.set(c.id, c.sym === 'blackout'); } else if (use('photo')) s = photo(s); } if (price(s) >= 2) if (use('sweater')) wool = true; }
      let c = choose(bot, s, b, rng, seen); if (risky && bot !== 'blind' && canFeed(s, lit - fed) && c.risk * price(s) > 0.8 && lit - fed > price(s)) { s = feed(s); fed++; c = choose('logic', s, b, rng, seen); }
      if (risky) { b = observe(b, s, c.id); draws++; } const prev = s; const t = take(s, c.id); const live = t.called.filter((p) => p !== 'mouth').length; called += live; if (t.called.includes('mouth')) mouth++; if (t.bow) bows++; s = t.state; if (live) b = shifted(b, s); before = t.blackout && !t.pair ? prev : null;
      if (before && use('takeback')) { s = takeback(before); seen = new Map(); before = null; }
    } else if (candle) { const id = rng.pick(s.you).id; const odd = s.you.find((c) => c.id === id)!.sym === 'blackout'; const x = trusting(s, id, isRisky(s) && !odd); s = give(x.state, x.id, reader).state; }
    else {
      const q = cues(bot, s, reader, rng); if (isRisky(s) && use('letter')) { const odd = s.you.find((c) => c.sym === 'blackout')!; s = give(s, odd.id, reader).state; before = null; continue; }
      const p = plan(s, reader, q); const g = give(p.state, p.id, reader, q); s = g.state; reader = g.reader; before = null;
    }
  }
  return { s, reader, b, fed, called, mouth, bows, wool, used, draws };
}
