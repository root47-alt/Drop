import { isRisky, spare, type HandState } from './duel.ts';
import { LIVE, type Change, type Part, type Voice } from './talk.ts';

/** What a careful player can work out from what has been shown. Drives the field notes, the optional hints and the balance bots. */
export interface Belief { h: { acting: Part[]; w: number }[] }
const key = (a: readonly Part[]) => LIVE.filter((p) => a.includes(p)).join();
export function subsets(n: number): Part[][] { const out: Part[][] = []; const go = (i: number, a: Part[]) => { if (a.length === n) { out.push(a); return; } for (let j = i; j < LIVE.length; j++) go(j + 1, [...a, LIVE[j]]); }; go(0, []); return out; }
const norm = (h: Belief['h']): Belief => { const z = h.reduce((s, x) => s + x.w, 0); return { h: z > 0 ? h.map((x) => ({ ...x, w: x.w / z })) : h.map((x) => ({ ...x, w: 1 / h.length })) }; };

/** n = how many live parts are acting (she shows one paper mask on the lights for each). Hidden parts never act. */
export const newBelief = (n: number, hidden: readonly Part[] = [], honest: readonly Part[] = []): Belief => norm(subsets(n).filter((a) => !a.some((p) => hidden.includes(p) || honest.includes(p))).map((acting) => ({ acting, w: 1 })));

/** Chance of these voices if `acting` are acting and the Blackout is card `odd`. */
function like(voices: readonly Voice[], s: HandState, acting: readonly Part[], odd: number): number {
  const k = s.lumi.length; let l = 1;
  for (const v of voices) {
    if (v.part === 'mouth') { l *= s.cfg.mouth === 'paint' ? 1 / k : v.card === odd ? 0 : 1 / (k - 1); continue; }
    if (acting.includes(v.part)) l *= v.card === null || v.card === odd ? 0 : 1 / (k - 1); else l *= v.card === null ? s.cfg.quiet : v.card === odd ? 1 - s.cfg.quiet : 0;
    if (v.late && !acting.includes(v.part)) return 0;
  }
  return l;
}
/** Probability that each of her cards (in hand order) is the Blackout. */
export function blackoutOdds(b: Belief, s: HandState): number[] {
  if (!s.voices || !isRisky(s)) return s.lumi.map(() => 0);
  if (s.fed) return s.lumi.map((c) => (s.voices!.some((v) => v.card === c.id) ? 1 : 0));
  const p = s.lumi.map((c) => b.h.reduce((a, x) => a + x.w * like(s.voices!, s, x.acting, c.id), 0)); const z = p.reduce((a, x) => a + x, 0); return z > 0 ? p.map((x) => x / z) : p.map(() => 1 / p.length);
}
/** Update after seeing the face of card `id` in state s, taken or looked at. `safe`: cards already known to be harmless in this draw. */
export function observe(b: Belief, s: HandState, id: number, safe: readonly number[] = []): Belief {
  if (!s.voices || !isRisky(s) || s.fed) return b; const hit = s.lumi.find((c) => c.id === id)!.sym === 'blackout';
  return norm(b.h.map((x) => ({ acting: x.acting, w: x.w * s.lumi.reduce((a, c) => a + ((c.id === id) === hit && !safe.includes(c.id) ? like(s.voices!, s, x.acting, c.id) : 0), 0) })));
}
/** She has been caught, so she has moved the lie: exactly one of the parts that are left acts now. `now` = the hand after the catch. */
export function shifted(b: Belief, now: Pick<HandState, 'cfg' | 'caught'>): Belief {
  const open = spare(now), m = new Map<string, { acting: Part[]; w: number }>(); const add = (a: Part[], w: number) => { const e = m.get(key(a)); if (e) e.w += w; else m.set(key(a), { acting: a, w }); };
  for (const x of b.h) { const still = x.acting.filter((p) => open.includes(p)), to = still.length ? still : open; if (!to.length) add([], x.w); else for (const p of to) add([p], x.w / to.length); }
  return norm([...m.values()]);
}
/** After the hand the paper shows exactly who was acting. */
export const revealed = (acting: readonly Part[]): Belief => ({ h: [{ acting: LIVE.filter((p) => acting.includes(p)), w: 1 }] });
/** She changed one thing, and we only know what kind of change it was. `closed`: parts that cannot act, because they are covered or honest. */
export function rehearsed(b: Belief, change: Change, want: number, closed: readonly Part[] = []): Belief {
  if (change === 'same') return b; const m = new Map<string, { acting: Part[]; w: number }>(); const add = (a: Part[], w: number) => { const k = key(a); const e = m.get(k); if (e) e.w += w; else m.set(k, { acting: LIVE.filter((p) => a.includes(p)), w }); };
  for (const x of b.h) { const real = LIVE.filter((p) => !x.acting.includes(p));
    if (change === 'swap') for (const o of x.acting) for (const i of real) add([...x.acting.filter((p) => p !== o), i], x.w / (x.acting.length * real.length));
    else { const n = subsets(want).filter((a) => (change === 'less' ? a.every((p) => x.acting.includes(p)) : x.acting.every((p) => a.includes(p)))); for (const a of n) add(a, x.w / n.length); } }
  const all = [...m.values()], h = all.filter((x) => !x.acting.some((p) => closed.includes(p))); return norm(h.length ? h : all);
}
export type Fact = 'real' | 'acting' | '?';
/** Only what is certain. */
export function facts(b: Belief): Record<Part, Fact> {
  const f = {} as Record<Part, Fact>; f.mouth = 'acting'; const live = b.h.filter((x) => x.w > 1e-9);
  for (const p of LIVE) f[p] = live.every((x) => x.acting.includes(p)) ? 'acting' : live.every((x) => !x.acting.includes(p)) ? 'real' : '?'; return f;
}
