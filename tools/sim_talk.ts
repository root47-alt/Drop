/** Exploration of "two parts argue": on each risky draw only two parts speak. node tools/sim_talk.ts [hands] */
import { Rng } from '../src/game/rng.ts';
type P = 0 | 1 | 2 | 3; // mouth, eyes, antennae, wings
const LIVE: P[] = [1, 2, 3];
interface Cfg { pairs: number; m: number; mouth: 'harmless' | 'paint'; bluff: number; swap: number; hands: number; quietReal: number; clutchRead: number }
type Bot = 'random' | 'quiet' | 'trustEyes' | 'mouthInvert' | 'softNotes' | 'perfect';
const BOTS: Bot[] = ['random', 'quiet', 'trustEyes', 'mouthInvert', 'softNotes', 'perfect'];
const combos = (m: number): P[][] => (m === 0 ? [[]] : m === 1 ? LIVE.map((p) => [p]) : m === 2 ? [[1, 2], [1, 3], [2, 3]] : [[1, 2, 3]]) as P[][];
const PAIRS: [P, P][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

function run(bot: Bot, c: Cfg, rng: Rng) {
  let act: P[] = rng.pick(combos(c.m)); const pool = combos(c.m); let h = pool.map((a) => ({ a, w: 1 / pool.length }));
  const r = { win: 0, hands: 0, fin: 0, finOk: 0, early: 0, earlyOk: 0, lost: 0, called: 0, back: 0 };
  let last: [P, P] | null = null;
  for (let k0 = 0; k0 < c.hands; k0++) {
    let n = c.pairs, holder: 'l' | 'y' = 'l', stake = 1, came = 0; r.hands++; const spoke: { p: P; onOdd: boolean }[] = [];
    for (;;) {
      if (holder === 'l') {
        const k = n + 1, odd = rng.int(k); const opts = PAIRS.filter((x) => !last || x[0] !== last[0] || x[1] !== last[1]); const sp = rng.pick(opts); last = sp;
        const isAct = (p: P) => p === 0 || act.includes(p);
        const point = (p: P): number => { if (!isAct(p)) return rng.chance(c.quietReal) ? -1 : odd; if (p === 0 && c.mouth === 'paint') return rng.int(k); if (rng.chance(c.bluff)) return odd; const j = rng.int(k - 1); return j >= odd ? j + 1 : j; };
        const at = sp.map(point); let pick = 0;
        const like = (a: P[], i: number) => { let l = 1; sp.forEach((p, s) => { const real = p !== 0 && !a.includes(p); const g = at[s]; if (real) l *= g < 0 ? c.quietReal : g === i ? 1 - c.quietReal : 0; else if (g < 0) l = 0; else if (p === 0 && c.mouth === 'paint') l *= 1 / k; else l *= g === i ? c.bluff : (1 - c.bluff) / (k - 1); }); return l; };
        const quiet = Array.from({ length: k }, (_, i) => i).filter((i) => !at.includes(i));
        if (bot === 'random') pick = rng.int(k);
        else if (bot === 'quiet') pick = quiet.length ? rng.pick(quiet) : rng.int(k);
        else if (bot === 'trustEyes') { const e = sp.indexOf(1); const bad = e >= 0 ? at[e] : -1; const o = Array.from({ length: k }, (_, i) => i).filter((i) => i !== bad); const q = quiet.filter((i) => i !== bad); pick = rng.pick(q.length ? q : o); }
        else if (bot === 'mouthInvert') { const e = sp.indexOf(0); pick = e >= 0 ? at[e] : quiet.length ? rng.pick(quiet) : rng.int(k); }
        else {
          const post = Array.from({ length: k }, (_, i) => h.reduce((s, x) => s + x.w * like(x.a, i), 0)); const z = post.reduce((a, b) => a + b, 0) || 1; const q = post.map((x) => x / z);
          // softNotes forgets: reads the odds with noise, like someone who half remembers
          const v = q.map((x) => x + (bot === 'softNotes' ? rng.range(0, 0.45) : 0)); const mn = Math.min(...v); pick = rng.pick(v.map((x, i) => i).filter((i) => v[i] <= mn + 1e-9));
        }
        const hit = pick === odd; if (bot === 'perfect' || bot === 'softNotes') { h.forEach((x) => { let l = 0; for (let i = 0; i < k; i++) if (hit ? i === pick : i !== pick) l += like(x.a, i); if (k === 2) l = like(x.a, odd); x.w *= l; }); const z = h.reduce((s, x) => s + x.w, 0); if (z > 0) h.forEach((x) => (x.w /= z)); else h.forEach((x) => (x.w = 1 / h.length)); }
        sp.forEach((p, s) => { if (at[s] >= 0) spoke.push({ p, onOdd: at[s] === odd }); if (!hit && at[s] === pick) r.called++; });
        if (k === 2) { r.fin++; if (!hit) r.finOk++; } else { r.early++; if (!hit) r.earlyOk++; }
        if (hit) { holder = 'y'; came++; r.back++; if (came > 1) stake++; continue; }
        n--; if (n <= 0) { r.win++; break; } n--; if (n <= 0) { r.win++; break; }
      } else {
        const k = n + 1; const p = k === 2 ? 1 - c.clutchRead : 1 / k; if (rng.chance(p)) { holder = 'l'; continue; }
        n--; if (n <= 0) { r.lost += stake; break; } n--; if (n <= 0) { r.lost += stake; break; }
      }
    }
    // after the hand everything that spoke is revealed
    if (bot === 'perfect' || bot === 'softNotes') { h.forEach((x) => { for (const s of spoke) if (s.p !== 0) { const a = x.a.includes(s.p); if (!a && !s.onOdd) x.w = 0; if (a && s.onOdd) x.w *= Math.max(c.bluff, 1e-6); } }); const z = h.reduce((s, x) => s + x.w, 0); if (z > 0) h.forEach((x) => (x.w /= z)); else h.forEach((x) => (x.w = 1 / h.length)); }
    if (c.m > 0 && c.m < 3) { const sw = rng.chance(c.swap); if (sw) { const real = LIVE.filter((p) => !act.includes(p)); const out = rng.pick(act), inn = rng.pick(real); act = [...act.filter((p) => p !== out), inn].sort() as P[]; }
      // the game announces whether something changed, never what
      if (sw) { const nh = h.map((x) => ({ a: x.a, w: 0 })); for (const x of h) for (const o of x.a) for (const i of LIVE.filter((p) => !x.a.includes(p))) { const b = [...x.a.filter((p) => p !== o), i].sort().join(); const t = nh.find((y) => y.a.join() === b)!; t.w += x.w / (x.a.length * (3 - x.a.length)); } h = nh; } }
  }
  return r;
}
const N = Number(process.argv[2] ?? 3000); const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0);
console.log('hand win / early safe / final right / lights lost per hand'); console.log(''.padEnd(44) + BOTS.map((b) => b.padStart(19)).join(''));
const rows: [string, Partial<Cfg>][] = process.argv[3] === "swap" ? [[1,"harmless"],[1,"paint"],[2,"harmless"],[2,"paint"],[0,"paint"]].flatMap(([m, mouth]) => [3, 5].map((pairs) => [`m=${m} ${mouth} swap=1 P${pairs}`, { m, mouth, pairs, swap: 1 } as Partial<Cfg>] as [string, Partial<Cfg>])) : [];
if (!process.argv[3]) for (const m of [0, 1, 2]) for (const mouth of ['harmless', 'paint'] as const) for (const bluff of [0, 0.2]) { if (m === 0 && (bluff > 0)) continue; rows.push([`m=${m} mouth=${mouth} bluff=${bluff} swap=.6 P5`, { m, mouth, bluff }]); }
if (!process.argv[3]) rows.push(['m=2 paint bluff=.2 swap=1 P5', { m: 2, mouth: 'paint', bluff: 0.2, swap: 1 }], ['m=2 paint bluff=0 swap=1 P5', { m: 2, mouth: 'paint', bluff: 0, swap: 1 }], ['m=1 paint bluff=0 P3', { m: 1, mouth: 'paint', pairs: 3 }], ['m=2 paint bluff=.1 P7', { m: 2, mouth: 'paint', bluff: 0.1, pairs: 7 }], ['m=3 harmless bluff=0', { m: 3, mouth: 'harmless', bluff: 0 }], ['m=2 paint bluff=0 quiet .2', { m: 2, mouth: 'paint', bluff: 0, quietReal: 0.2 }]);
for (const [name, o] of rows) { const c: Cfg = { pairs: 5, m: 1, mouth: 'paint', bluff: 0, swap: 0.6, hands: 4, quietReal: 0, clutchRead: 0.5, ...o }; console.log(name.padEnd(44) + BOTS.map((b) => { const rng = new Rng(7); const s = { win: 0, hands: 0, fin: 0, finOk: 0, early: 0, earlyOk: 0, lost: 0, called: 0, back: 0 }; for (let i = 0; i < N; i++) { const r = run(b, c, rng); for (const k of Object.keys(s) as (keyof typeof s)[]) s[k] += r[k]; } return `${pct(s.win, s.hands)}/${pct(s.earlyOk, s.early)}/${pct(s.finOk, s.fin)}/${(s.lost / s.hands).toFixed(2)}`.padStart(19); }).join('')); }
