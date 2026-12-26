/** Plays whole weeks with four kinds of players. node tools/sim_week.ts [runs]
 *  random: picks blind. casual: avoids the cards she perks up at, likes to lift the Blackout as bait. notes: remembers what was proven, forgets a little. logic: perfect reasoning. */
import { Rng } from '../src/game/rng.ts';
import { canFeed, deal, defaultHand, feed, give, isRisky, plan, stake, take, type HandCfg, type HandState } from '../src/game/duel.ts';
import { actingFor, LIVE, rehearse, type Part } from '../src/game/talk.ts';
import { blackoutOdds, newBelief, observe, rehearsed, revealed, type Belief } from '../src/game/infer.ts';
import { beliefs, newReader, type Cue, type ReaderState } from '../src/game/reader.ts';

type Who = 'random' | 'casual' | 'notes' | 'logic';
interface HandPlan { pairs: number; you?: boolean; cfg?: Partial<HandCfg>; act?: number; stake?: number }
interface NightPlan { name: string; min: number; mouth: HandCfg['mouth']; skill: number; hands: HandPlan[] }
export const WEEK: NightPlan[] = [
  { name: 'N1 only light on', min: 3, mouth: 'act', skill: 1, hands: [{ pairs: 3 }, { pairs: 3 }, { pairs: 4 }] },
  { name: 'N2 practice    ', min: 4, mouth: 'act', skill: 1, hands: [{ pairs: 3 }, { pairs: 4 }, { pairs: 5, stake: 2 }] },
  { name: 'N3 house rules ', min: 5, mouth: 'act', skill: 1, hands: [{ pairs: 5 }, { pairs: 5, stake: 2 }, { pairs: 5, stake: 3 }] },
  { name: 'N4 watching you', min: 6, mouth: 'paint', skill: 1.4, hands: [{ pairs: 5, you: true }, { pairs: 5, stake: 2 }, { pairs: 5, stake: 3 }] },
  { name: 'N5 power cut   ', min: 5, mouth: 'paint', skill: 0.4, hands: [{ pairs: 5, act: 0, stake: 2, cfg: { mouth: 'none', quiet: 0.35 } }, { pairs: 5, act: 2, stake: 3 }] },
  { name: 'N6 no mouth    ', min: 6, mouth: 'paint', skill: 1, hands: [{ pairs: 5, act: 3, stake: 2 }, { pairs: 5, stake: 3 }, { pairs: 5, act: 0, stake: 3, cfg: { mouth: 'none', quiet: 0.4, voices: 1 } }] },
  { name: 'N7 last hand   ', min: 6, mouth: 'paint', skill: 1.4, hands: [{ pairs: 7, stake: 3 }] },
];
const GAIN = Number(process.env.GAIN ?? 1), CAP = 8, RETRY = Number(process.env.RETRY ?? 1), STAKE = Number(process.env.STAKE ?? 0);
const least = (v: number[], rng: Rng) => { const m = Math.min(...v); return rng.pick(v.map((x, i) => [x, i]).filter((x) => x[0] <= m + 1e-9).map((x) => x[1])); };

function pick(who: Who, s: HandState, b: Belief, rng: Rng): { id: number; risk: number } {
  if (!isRisky(s) || who === 'random' || !s.voices) return { id: rng.pick(s.lumi).id, risk: 0 };
  if (who === 'casual') { const v = s.lumi.map((c) => s.voices!.filter((x) => x.card === c.id && (x.part !== 'mouth' || rng.chance(0.4))).length); const i = least(v, rng); return { id: s.lumi[i].id, risk: s.lumi.length === 2 ? 0.45 : 0.1 }; }
  const o = blackoutOdds(b, s); const v = who === 'notes' ? o.map((x) => x + rng.range(0, 0.4)) : o; const i = least(v, rng); return { id: s.lumi[i].id, risk: o[i] };
}
function cues(who: Who, s: HandState, r: ReaderState, rng: Rng): Cue[] {
  const n = s.you.length, odd = s.you.findIndex((c) => c.sym === 'blackout'); const plain = (order: number[], lift: number): Cue[] => order.map((ci, x) => ({ id: s.you[ci].id, x: n < 2 ? 0.5 : x / (n - 1), lifted: x === lift, grip: 0 }));
  if (odd < 0 || who === 'random') return plain(rng.shuffle(s.you.map((_, i) => i)), -1);
  const mk = (place: number, lift: number) => { const o = s.you.map((_, i) => i).filter((i) => i !== odd); o.splice(place, 0, odd); return plain(o, lift); };
  if (who === 'casual') { const p = rng.chance(0.5) ? 0 : rng.int(n); return mk(p, rng.chance(0.55) ? p : -1); }
  let best = mk(rng.int(n), -1), bv = Infinity; const noise = who === 'logic' ? 0.15 : 0.5; for (let i = 0; i < 8; i++) { const p = rng.int(n); const c = mk(p, rng.chance(0.6) ? p : rng.int(n + 1) - 1); const v = beliefs(r, c)[p] + rng.range(0, noise); if (v < bv) { bv = v; best = c; } } return best;
}
function playHand(who: Who, cfg: HandCfg, b: Belief, reader: ReaderState, lit: number, rng: Rng) {
  let s = deal(cfg, rng.int(2 ** 31)); let fed = 0, called = 0, fin = 0, finOk = 0, her = 0, herOk = 0, draws = 0;
  while (!s.over) {
    if (s.turn === 'you') {
      const risky = isRisky(s); let c = pick(who, s, b, rng);
      if (risky && who !== 'random' && canFeed(s, lit - fed) && c.risk * stake(s) > 0.8 && lit - fed > stake(s)) { s = feed(s); fed++; const o = blackoutOdds(b, s); c = { id: s.lumi[least(o, rng)].id, risk: 0 }; }
      const k = s.lumi.length; if (risky) b = observe(b, s, c.id); const t = take(s, c.id); if (risky) { draws++; if (t.called.length) called++; if (k === 2) { fin++; if (!t.blackout) finOk++; } } s = t.state;
    } else { const risky = isRisky(s), k = s.you.length, q = cues(who, s, reader, rng); const p = plan(s, reader, q); const g = give(p.state, p.id, reader, q); if (risky && k === 2) { her++; if (g.blackout) herOk++; } s = g.state; reader = g.reader; }
  }
  return { s, reader, fed, called, fin, finOk, her, herOk, draws };
}
if (process.argv[1]?.endsWith('sim_week.ts')) {
  const N = Number(process.argv[2] ?? 1500); const pct = (a: number, b: number) => ((b ? Math.round((100 * a) / b) : 0) + '%').padStart(4);
  for (const who of ['random', 'casual', 'notes', 'logic'] as Who[]) {
    const T = WEEK.map(() => ({ tries: 0, dead: 0, hands: 0, wins: 0, lost: 0, fed: 0, called: 0, fin: 0, finOk: 0, her: 0, herOk: 0, start: 0, draws: 0 })); let clean = 0, deaths = 0;
    for (let run = 0; run < N; run++) {
      const rng = new Rng(run * 7919 + 5); let lit = 0, reader = newReader(), died = 0;
      WEEK.forEach((n, ni) => {
        const t = T[ni]; const start = Math.min(CAP, Math.max(lit, n.min)); t.start += start;
        for (let attempt = 0; attempt < 10; attempt++) {
          t.tries++; lit = Math.min(CAP, start + (attempt ? RETRY : 0)); let acting: Part[] = rng.sample(LIVE, actingFor(lit)); let b = newBelief(acting.length); let alive = true;
          n.hands.forEach((h, hi) => {
            if (!alive) return; const want = h.act ?? actingFor(lit);
            if (hi > 0) { b = revealed(acting); const r = rehearse(acting, want, rng); acting = r.acting; b = rehearsed(b, r.change, want); } else if (h.act !== undefined) { acting = rng.sample(LIVE, h.act); b = newBelief(h.act); }
            const cfg: HandCfg = { ...defaultHand, mouth: n.mouth, readSkill: n.skill, baseStake: Math.max(1, (h.stake ?? 1) + STAKE), ...h.cfg, pairs: h.pairs, acting, odd: h.you ? { you: 1, lumi: 0 } : { you: 0, lumi: 1 }, first: h.you ? 'lumi' : 'you' };
            const r = playHand(who, cfg, b, reader, lit, rng); reader = r.reader; t.hands++; t.fed += r.fed; t.called += r.called; t.fin += r.fin; t.finOk += r.finOk; t.her += r.her; t.herOk += r.herOk; t.draws += r.draws; lit -= r.fed;
            if (r.s.over!.winner === 'you') t.wins++; else { const l = stake(r.s); t.lost += Math.min(l, lit); lit -= l; } if (lit <= 0) alive = false;
          });
          if (alive) break; t.dead++; died++;
        }
        lit = Math.max(1, lit) + GAIN;
      });
      if (!died) clean++; deaths += died;
    }
    console.log(`\n${who}: whole week without Lights Out ${pct(clean, N)}, Lights Out per run ${(deaths / N).toFixed(2)}`);
    WEEK.forEach((n, i) => { const t = T[i]; console.log(`  ${n.name} lights at start ${(t.start / N).toFixed(1)} | hands won ${pct(t.wins, t.hands)} | Lights Out per try ${pct(t.dead, t.tries)} | lights lost ${(t.lost / t.tries).toFixed(2)} given ${(t.fed / t.tries).toFixed(2)} | last draw right ${pct(t.finOk, t.fin)} | she takes it back ${pct(t.herOk, t.her)} | called it/hand ${(t.called / t.hands).toFixed(2)} | draws/hand ${(t.draws / t.hands).toFixed(1)}`); });
  }
}
