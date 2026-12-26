/** How often does each kind of player win one hand? node tools/ladder.ts [hands] [filter]
 *  Rule of the house: nothing that can be bought or chosen may take a scripted player to 100 percent. */
import { defaultHand, type HandCfg } from '../src/game/duel.ts';
import { newBelief, rehearsed, revealed } from '../src/game/infer.ts';
import { newReader } from '../src/game/reader.ts';
import { Rng } from '../src/game/rng.ts';
import { LIVE, rehearse, type Part } from '../src/game/talk.ts';
import type { TrickId } from '../src/content/types.ts';
import { BOTS, playHand, type Bot } from './bots.ts';

const N = Number(process.argv[2] ?? 1200), only = process.argv[3] ?? '';
interface Case { name: string; m: number; cfg?: Partial<HandCfg>; tricks?: TrickId[]; calm?: Part[]; pairs?: number }
const C = (name: string, m: number, x: Partial<Case> = {}): Case => ({ name, m, ...x });
const cases: Case[] = [
  C('4-5 lights, nights 1-3', 1, { cfg: { mouth: 'act' } }), C('4-5 lights, painted', 1), C('6-8 lights, nights 1-3', 2, { cfg: { mouth: 'act' } }), C('6-8 lights, painted', 2), C('6-8 lights, 3 pairs', 2, { pairs: 3 }),
  ...(['flashlight', 'photo', 'sugar', 'takeback', 'letter'] as TrickId[]).map((t) => C(`trick ${t}`, 2, { tricks: [t] })), C('trick sugar at 4-5', 1, { tricks: ['sugar'] }),
  C('rose bulb at 6-8', 2, { calm: ['eyes'] }), C('rose bulb at 4-5', 1, { calm: ['eyes'] }), C('two coloured bulbs', 1, { calm: ['eyes', 'wings'] }),
  C('rule open book', 2, { cfg: { voices: 3 } }), C('4 pairs', 2, { pairs: 4, cfg: { first: 'lumi' } }), C('4 pairs at 4-5', 1, { pairs: 4, cfg: { first: 'lumi' } }), C('rule pretty bow', 2, { cfg: { bow: true } }), C('rule sleep mask', 1, { cfg: { hidden: ['eyes'], readSkill: 0 } }), C('rule big hat', 1, { cfg: { hidden: ['antennae'] } }), C('rule cold night', 1, { cfg: { hidden: ['wings'] } }),
  C('rule long game', 2, { pairs: 7 }), C('rule shy night', 2, { cfg: { quiet: 0.35 } }), C('rule lucky Blackout', 2, { cfg: { lucky: true } }), C('you start with it', 2, { cfg: { odd: { you: 1, lumi: 0 }, first: 'lumi' } }),
].filter((c) => c.name.includes(only));
console.log(''.padEnd(26) + BOTS.map((b) => b.padStart(8)).join('') + '   (percent of hands won, four hands in a row with notes kept)');
for (const c of cases) {
  let row = c.name.padEnd(26);
  for (const bot of BOTS) {
    const rng = new Rng(11); let w = 0, n = 0; const calm = c.calm ?? [], hidden = c.cfg?.hidden ?? [], pool = LIVE.filter((p) => !calm.includes(p) && !hidden.includes(p));
    while (n < N) { let acting = rng.sample(pool, Math.min(c.m, pool.length)), b = newBelief(acting.length, [...hidden, ...calm]), reader = newReader();
      for (let h = 0; h < 4; h++) { if (h) { b = revealed(acting); const r = rehearse(acting, acting.length, rng, [...hidden, ...calm]); b = rehearsed(b, r.change, acting.length); b = { h: b.h.filter((x) => !x.acting.some((p) => calm.includes(p) || hidden.includes(p))) }; const z = b.h.reduce((a, x) => a + x.w, 0); b.h.forEach((x) => (x.w /= z)); acting = r.acting; }
        const p = playHand(bot as Bot, { ...defaultHand, mouth: 'paint', ...c.cfg, pairs: c.pairs ?? 5, acting }, b, reader, 0, rng, c.tricks); reader = p.reader; n++; if (p.s.over!.winner === 'you') w++; } }
    row += `${Math.round((100 * w) / n)}`.padStart(8);
  }
  console.log(row);
}
