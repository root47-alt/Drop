/** Exploration: how often do different kinds of players win a hand? node tools/sim_tells.ts [hands] */
import { Rng } from '../src/game/rng.ts';
import { rollTells, honestTells, PARTS, LIVE_PARTS, type Part, type Tells, type TellRules, type TellCard } from '../src/game/tells.ts';

type Hyp = { masks: Part[]; w: number };
interface Cfg { sync: number; pairs: number; live: number; leak: number; act: number; fake: number; swap: number; herRead: number; bluff0: number; bluffUp: number; hands: number; q: number }
const subsets = (n: number, pool: readonly Part[]): Part[][] => { const out: Part[][] = []; const go = (i: number, a: Part[]) => { if (a.length === n) { out.push(a); return; } for (let j = i; j < pool.length; j++) go(j + 1, [...a, pool[j]]); }; go(0, []); return out; };

/** Likelihood of the visible pattern if `masks` are masks and the Blackout is card i. */
function like(cards: TellCard[], t: Tells, masks: Part[], i: number, r: TellRules, b: number, seen: Record<Part, boolean | null>): number {
  const k = cards.length; let refl = 1;
  for (const p of PARTS) {
    if (masks.includes(p)) continue;
    const ups = cards.map((c) => t[c.id][p].mood === 1);
    for (let j = 0; j < k; j++) if (ups[j] && j !== i) return 0; // a reflex never lies
    refl *= ups[i] ? r.leak : 1 - r.leak;
    if (seen[p] !== null && ups.some(Boolean)) refl *= seen[p] ? 1 - Q : Q; // timing evidence: seen = looked late
  }
  // masks: mouth leads, others copy it with probability sync or choose on their own
  const tp = (j: number) => (j === i ? b : (1 - b) / (k - 1));
  let act = 0;
  const target = (p: Part) => cards.findIndex((c) => t[c.id][p].mood === 1);
  const ev = (p: Part, any: boolean) => (seen[p] !== null && any ? (seen[p] ? Q : 1 - Q) : 1);
  for (let lead = 0; lead < k; lead++) {
    let v = tp(lead);
    for (const p of masks) {
      const g = target(p); const any = g >= 0;
      if (p === 'mouth') { v *= any ? (g === lead ? r.act : 0) : 1 - r.act; continue; }
      v *= any ? r.act * ((g === lead ? r.sync : 0) + (1 - r.sync) * tp(g)) : 1 - r.act;
      v *= ev(p, any);
    }
    act += v;
  }
  return refl * act;
}
let Q = 0.5;

type Bot = 'random' | 'avoidLoud' | 'ignoreMouth' | 'logicNoSecret' | 'logicSecret' | 'logicSecretTiming' | 'mouthInvert';
const BOTS: Bot[] = ['random', 'avoidLoud', 'ignoreMouth', 'mouthInvert', 'logicNoSecret', 'logicSecret', 'logicSecretTiming'];

function night(bot: Bot, c: Cfg, rng: Rng) {
  let masks: Part[] = ['mouth', ...rng.sample(LIVE_PARTS, c.live)];
  const pool = bot === 'logicNoSecret' ? subsets(c.live + 1, PARTS) : subsets(c.live, LIVE_PARTS).map((s) => ['mouth', ...s] as Part[]);
  let hyp: Hyp[] = pool.map((m) => ({ masks: m, w: 1 / pool.length }));
  let calls = 0; const res = { wins: 0, hands: 0, final: 0, finalOk: 0, early: 0, earlyOk: 0, flips: 0, stakeLost: 0, called: 0, sure: 0, dec: 0 };
  for (let h = 0; h < c.hands; h++) {
    let n = c.pairs; let holder: 'lumi' | 'you' = 'lumi'; let stake = 1; res.hands++;
    // n = cards on the clean side; the holder has n + 1
    for (let guard = 0; guard < 60; guard++) {
      if (holder === 'lumi') {
        const k = n + 1; const cards: TellCard[] = Array.from({ length: k }, (_, i) => ({ id: i, blackout: false, gold: false })); cards[rng.int(k)].blackout = true;
        const b = Math.min(0.5, c.bluff0 + c.bluffUp * calls);
        const r: TellRules = { masks, leak: c.leak, act: c.act, doubleBluff: b, fakeTreasure: 0, maskDelay: 200, sync: c.sync };
        const t = rollTells(cards, r, rng);
        const ups = cards.map((x) => PARTS.filter((p) => t[x.id][p].mood === 1));
        let pick = 0; let sure = false;
        const seen: Record<Part, boolean | null> = { mouth: null, eyes: null, antennae: null, wings: null };
        if (bot === 'logicSecretTiming') { Q = c.q; for (const p of LIVE_PARTS) seen[p] = rng.chance(c.q) ? masks.includes(p) : !masks.includes(p); }
        let post: number[] | null = null;
        if (bot === 'random') pick = rng.int(k);
        else if (bot === 'avoidLoud' || bot === 'ignoreMouth') { const s = ups.map((u) => u.filter((p) => bot === 'avoidLoud' || p !== 'mouth').length); const m = Math.min(...s); pick = rng.pick(s.map((v, i) => [v, i]).filter((x) => x[0] === m).map((x) => x[1])); }
        else if (bot === 'mouthInvert') { const m = ups.findIndex((u) => u.includes('mouth')); if (m >= 0) pick = m; else { const s = ups.map((u) => u.length); const mm = Math.min(...s); pick = rng.pick(s.map((v, i) => [v, i]).filter((x) => x[0] === mm).map((x) => x[1])); } }
        else {
          post = new Array(k).fill(0);
          for (const H of hyp) for (let i = 0; i < k; i++) post[i] += H.w * like(cards, t, H.masks, i, r, b, seen);
          const z = post.reduce((a, x) => a + x, 0) || 1; post = post.map((x) => x / z);
          const m = Math.min(...post); pick = rng.pick(post.map((v, i) => [v, i]).filter((x) => x[0] <= m + 1e-9).map((x) => x[1])); sure = m < 0.02;
        }
        const hit = cards[pick].blackout; const oddI = cards.findIndex((x) => x.blackout);
        if (post) { // learn: which hypotheses explain what we saw, given what we now know
          let z = 0; for (const H of hyp) { let l = 0; if (hit) l = like(cards, t, H.masks, pick, r, b, seen); else for (let i = 0; i < k; i++) if (i !== pick) l += like(cards, t, H.masks, i, r, b, seen); if (k === 2) l = like(cards, t, H.masks, oddI, r, b, seen); H.w *= l; z += H.w; }
          if (z > 0) for (const H of hyp) H.w /= z; else hyp = pool.map((m) => ({ masks: m, w: 1 / pool.length }));
        }
        res.dec++; if (sure) res.sure++;
        if (k === 2) { res.final++; if (!hit) res.finalOk++; } else { res.early++; if (!hit) res.earlyOk++; }
        if (!hit && ups[pick].length) { calls++; res.called++; } else if (!hit && calls > 0 && rng.chance(0.5)) calls--;
        if (hit) { holder = 'you'; stake++; res.flips++; continue; }
        n -= 1; if (n === 0) { res.wins++; break; } n -= 1; if (n <= 0) { res.wins++; break; }
      } else {
        const k = n + 1; const pHit = k === 2 ? 1 - c.herRead : 1 / k;
        if (rng.chance(pHit)) { holder = 'lumi'; stake++; res.flips++; continue; }
        n -= 1; if (n === 0) { res.stakeLost += stake; break; } n -= 1; if (n <= 0) { res.stakeLost += stake; break; }
      }
    }
    if (rng.chance(c.swap) && c.live > 0 && c.live < 3) { // she changes one mask
      const live: Part[] = masks.filter((p) => p !== "mouth"); const out = rng.pick(live); const inn = rng.pick(LIVE_PARTS.filter((p) => !live.includes(p)));
      masks = ['mouth', ...live.filter((p) => p !== out), inn];
      if (bot.startsWith('logic')) { const u = 1 / hyp.length; for (const H of hyp) H.w = 0.35 * H.w + 0.65 * u; }
    } else if (bot.startsWith('logic')) { const u = 1 / hyp.length; for (const H of hyp) H.w = (1 - c.swap * 0.6) * H.w + c.swap * 0.6 * u; }
  }
  return res;
}

const N = Number(process.argv[2] ?? 1500);
const pct = (a: number, b: number) => (b ? ((100 * a) / b).toFixed(0) : '-').padStart(3) + '%';
const only = (process.argv[3] ?? '').split(',').filter(Boolean);
const grid: [string, Partial<Cfg>][] = [];
for (const live of [1, 2]) for (const sync of [0, 0.5]) for (const leak of [0.75, 0.6]) for (const swap of [0.5, 1]) grid.push([`m=${live} sync=${sync} leak=${leak} swap=${swap}`, { live, sync, leak, swap }]);
console.log('hand win %'.padEnd(36) + BOTS.map((b) => b.slice(0, 11).padStart(12)).join(''));
for (const [name, over] of grid) {
  if (only.length && !only.some((o) => name.includes(o))) continue;
  const c: Cfg = { sync: 0, pairs: 5, live: 1, leak: 0.75, act: 0.8, fake: 0, swap: 0.5, herRead: 0.52, bluff0: 0.25, bluffUp: 0.08, hands: 4, q: 0.72, ...over };
  const row = BOTS.map((bot) => { const rng = new Rng(99); let w = 0, h = 0, f = 0, fo = 0; for (let i = 0; i < N; i++) { const r = night(bot, c, rng); w += r.wins; h += r.hands; f += r.final; fo += r.finalOk; } return `${pct(w, h).trim()}/${pct(fo, f).trim()}`.padStart(12); });
  console.log(name.padEnd(36) + row.join(''));
}
