/** Whole-week simulation. node tools/sim_run.ts [runs] */
import { Rng } from '../src/game/rng.ts';
import { canFeed, deal, defaultHand, feed, give, isRisky, plan, prize, stake, take, type HandCfg, type HandState } from '../src/game/duel.ts';
import { LIVE_PARTS, PARTS, type Part } from '../src/game/tells.ts';
import { blackoutOdds, loosen, newBelief, observe, type Belief } from '../src/game/infer.ts';
import { beliefs, newReader, type Cue, type ReaderState } from '../src/game/reader.ts';

type Who = 'casual' | 'attentive' | 'logic' | 'random';
interface Night { name: string; pairs: number[]; m: number; cfg: Partial<HandCfg>; swap: number; youHold?: number[] }
export const NIGHTS: Night[] = [
  { name: 'N1', pairs: [3, 5], m: 0, swap: 0, cfg: { leak: 0.9, act: 0.6, doubleBluff: 0.15, golds: 0, readSkill: 0.4 } },
  { name: 'N2', pairs: [5, 5, 5], m: 1, swap: 0.3, cfg: { leak: 0.8, readSkill: 0.6 } },
  { name: 'N3', pairs: [5, 5, 5], m: 1, swap: 0.5, cfg: { leak: 0.68, readSkill: 0.8 } },
  { name: 'N4', pairs: [5, 5, 5, 5], m: 2, swap: 0.5, cfg: { leak: 0.8, readSkill: 1.2 }, youHold: [0] },
  { name: 'N5', pairs: [5, 5, 5], m: 0, swap: 0, cfg: { leak: 0.55, readSkill: 0.2 } },
  { name: 'N6', pairs: [5, 5, 5], m: 1, swap: 0.3, cfg: { leak: 0.5, mouthless: true, readSkill: 0.8 } },
  { name: 'N7', pairs: [7], m: 2, swap: 0, cfg: { leak: 0.72, golds: 0, readSkill: 1.2 } },
];
const START = Number(process.env.START ?? 4), GAIN = Number(process.env.GAIN ?? 1.4), CAP = 8;

function pickCard(who: Who, s: HandState, b: Belief, rng: Rng): { id: number; risk: number } {
  const least = (v: number[]) => { const m = Math.min(...v); return rng.pick(v.map((x, i) => [x, i]).filter((x) => x[0] <= m + 1e-9).map((x) => x[1])); };
  if (!isRisky(s) || who === 'random') return { id: rng.pick(s.lumi).id, risk: 1 / s.lumi.length };
  if (who === 'logic') { const o = blackoutOdds(b, s); const i = least(o); return { id: s.lumi[i].id, risk: o[i] }; }
  const v = s.lumi.map((c) => PARTS.filter((p) => (who === 'casual' || p !== 'mouth') && s.tells![c.id][p].mood === 1).length);
  const i = least(v); return { id: s.lumi[i].id, risk: s.lumi.length === 2 ? (v[0] === v[1] ? 0.5 : 0.35) : 0.05 };
}
function cuesFor(who: Who, s: HandState, r: ReaderState, rng: Rng): Cue[] {
  const n = s.you.length; const odd = s.you.findIndex((c) => c.sym === 'blackout');
  if (odd < 0) return s.you.map((c, x) => ({ id: c.id, x: n < 2 ? 0.5 : x / (n - 1), raised: false, gaze: 0, clutch: false }));
  const mk = (place: number, gaze: number, raised: number): Cue[] => { const order = s.you.map((_, i) => i).filter((i) => i !== odd); order.splice(place, 0, odd); return order.map((ci, x) => ({ id: s.you[ci].id, x: n < 2 ? 0.5 : x / (n - 1), raised: x === raised, gaze: x === gaze ? 0.7 : 0, clutch: false })); };
  if (who === 'casual') { const place = rng.chance(0.6) ? 0 : rng.int(n); return mk(place, rng.chance(0.55) ? place : rng.int(n), -1); }
  if (who === 'logic') { // tries a few honest-looking setups and uses the one she would misread most, but only half sure of her habits
    let best = mk(rng.int(n), -1, -1), bv = Infinity; for (let i = 0; i < 6; i++) { const place = rng.int(n); const c = mk(place, rng.int(n + 1) - 1, rng.int(n + 1) - 1); const v = beliefs(r, c)[place] + rng.range(0, 0.35); if (v < bv) { bv = v; best = c; } } return best; }
  return mk(rng.int(n), rng.int(n), -1);
}

export function hand(who: Who, cfg: HandCfg, seed: number, calls: number, b: Belief, reader: ReaderState, lit: number, rng: Rng) {
  let s = deal(cfg, seed, calls); let fed = 0; let draws = 0, called = 0, finals = 0, finalsOk = 0, hers = 0, hersOk = 0, gold = 0;
  while (!s.over) {
    if (s.turn === 'you') {
      const risky = isRisky(s); let c = pickCard(who, s, b, rng);
      if (risky && who !== 'random' && canFeed(s, lit - fed) && c.risk * stake(s) > (who === 'casual' ? 0.95 : 0.8) && lit - fed > stake(s)) { s = feed(s); fed++; const o = blackoutOdds(b, s); c = { id: s.lumi[o.indexOf(Math.min(...o))].id, risk: 0 }; }
      const before = s; const k = s.lumi.length; const r = take(s, c.id); if (risky) { draws++; if (who === 'logic') b = observe(b, before, c.id); if (k === 2) { finals++; if (!r.blackout) finalsOk++; } }
      called += r.called.length ? 1 : 0; gold += r.gold ? 1 : 0; s = r.state;
    } else { const risky = isRisky(s); const cues = cuesFor(who, s, reader, rng); const p = plan(s, reader, cues); const k = s.you.length; const g = give(p.state, p.id, reader, cues); if (risky && k === 2) { hers++; if (g.blackout) hersOk++; } s = g.state; reader = g.reader; }
  }
  return { s, b, reader, fed, draws, called, finals, finalsOk, hers, hersOk, gold };
}

if (process.argv[1]?.endsWith('sim_run.ts')) {
  const N = Number(process.argv[2] ?? 1500); const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) + '%' : '-');
  for (const who of ['random', 'casual', 'attentive', 'logic'] as Who[]) {
    const T = NIGHTS.map(() => ({ hands: 0, wins: 0, dead: 0, tries: 0, lost: 0, fed: 0, called: 0, finals: 0, finalsOk: 0, hers: 0, hersOk: 0, gold: 0, start: 0, draws: 0 })); let clean = 0;
    for (let run = 0; run < N; run++) {
      const rng = new Rng(run * 7919 + 13); let lit = START; let died = false; let reader = newReader();
      NIGHTS.forEach((n, ni) => {
        const t = T[ni]; const startLit = lit; t.start += lit;
        for (let attempt = 0; attempt < 8; attempt++) {
          t.tries++; lit = startLit + (attempt ? 1 : 0); // a retry comes with one spare bulb
          let m = n.m + (lit >= 7 && n.m > 0 ? 1 : 0) - (lit <= 2 && n.m > 0 ? 1 : 0); m = Math.max(0, Math.min(3, m));
          let masks: Part[] = rng.sample(LIVE_PARTS, m); let b = newBelief(m); let calls = 0; let alive = true;
          for (let h = 0; h < n.pairs.length; h++) {
            const youHold = n.youHold?.includes(h); const cfg: HandCfg = { ...defaultHand, ...n.cfg, pairs: n.pairs[h], masks, odd: youHold ? { you: 1, lumi: 0 } : { you: 0, lumi: 1 }, first: youHold ? 'lumi' : 'you' };
            const r = hand(who, cfg, rng.int(2 ** 31), calls, b, reader, lit, rng); b = r.b; reader = r.reader; calls = r.s.calls;
            t.hands++; t.fed += r.fed; t.called += r.called; t.finals += r.finals; t.finalsOk += r.finalsOk; t.hers += r.hers; t.hersOk += r.hersOk; t.gold += r.gold; t.draws += r.draws; lit -= r.fed;
            if (r.s.over!.winner === 'you') t.wins++; else { const l = stake(r.s); t.lost += l; lit -= l; }
            if (lit <= 0) { alive = false; break; }
            if (m > 0 && m < 3 && rng.chance(n.swap)) { const out = rng.pick(masks); masks = [...masks.filter((p) => p !== out), rng.pick(LIVE_PARTS.filter((p) => !masks.includes(p)))]; }
            b = loosen(b, n.swap * 0.6);
          }
          if (alive) break; t.dead++; died = true; lit = startLit;
        }
        lit = Math.min(CAP, Math.max(1, lit) + (rng.chance(GAIN % 1) ? Math.ceil(GAIN) : Math.floor(GAIN)));
      });
      if (!died) clean++;
    }
    console.log(`\n${who}: finishes the week without a single Lights Out in ${pct(clean, N)} of runs`);
    NIGHTS.forEach((n, i) => { const t = T[i]; console.log(`  ${n.name} start ${(t.start / N).toFixed(1)} bulbs | hands won ${pct(t.wins, t.hands).padStart(4)} | lights out per try ${pct(t.dead, t.tries).padStart(4)} | lost/try ${(t.lost / t.tries).toFixed(2)} fed/try ${(t.fed / t.tries).toFixed(2)} | final draw ${pct(t.finalsOk, t.finals).padStart(4)} | she takes it ${pct(t.hersOk, t.hers).padStart(4)} | calls/hand ${(t.called / t.hands).toFixed(2)} | your draws/hand ${(t.draws / t.hands).toFixed(1)}`); });
  }
}
