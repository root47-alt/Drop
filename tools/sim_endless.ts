/** Insomnia with scripted players: how many nights do they last? node tools/sim_endless.ts [runs] */
import { newBelief, rehearsed, revealed } from '../src/game/infer.ts';
import * as R from '../src/game/run.ts';
import { Rng } from '../src/game/rng.ts';
import { playHand, type Bot } from './bots.ts';

const N = Number(process.argv[2] ?? 400);
for (const bot of ['blind', 'casual', 'reason', 'notes', 'greedy'] as Bot[]) {
  const last: number[] = [], at: Record<number, { l: number; d: number; t: number; won: number; hands: number; n: number }> = {};
  for (let i = 0; i < N; i++) {
    const rng = new Rng(i * 7919 + 5), run = R.sleepless(i + 1); let n = 1, dead = false;
    for (; n <= 40 && !dead; n++) {
      run.night = n; if (R.ruleDue(run)) R.addRule(run, rng.pick(R.offerRules(run))); R.startNight(run); const a = (at[n] ??= { l: 0, d: 0, t: 0, won: 0, hands: 0, n: 0 }); a.l += R.lights(run); a.d += run.dust; a.t += run.tricks.length; a.n++;
      let b = newBelief(run.acting.length), first = true, paid = false;
      for (run.hand = 0; run.hand < R.handsIn(run); run.hand++) {
        const old = run.acting; const dbl = R.doubleOffered(run) && (bot === 'blind' ? rng.chance(0.3) : bot === 'casual' ? rng.chance(0.4) && R.lights(run) > 5 : R.lights(run) > R.planOf(run).base * 2 + 2); const h = R.prepareHand(run, dbl), c = h.cfg;
        b = first || c.hidden.length || h.burning.length || !h.change ? newBelief(c.acting.length, c.hidden, c.honest) : rehearsed(revealed(old), h.change, c.acting.length); first = false;
        const p = playHand(bot, c, b, run.reader, R.lights(run), rng, run.tricks); run.reader = p.reader; { const m = paid || c.mouth !== 'act' ? 0 : Math.min(1, p.mouth); if (m) paid = true; run.dust += p.called + m + 2 * p.bows; } for (let k = 0; k < p.fed; k++) R.putOut(run, R.nextOut(run, 1)[0]); run.tricks = run.tricks.filter((x) => !p.used.includes(x));
        const o = R.settleHand(run, p.s, h.burning, p.wool); a.hands++; if (o.won) a.won++; if (o.dark) { dead = true; break; }
        for (let k = 0; k < o.rewards; k++) R.reward(run, bot === 'blind' ? rng.pick(run.wings > 0 ? ['truth', 'dare', 'dust'] : ['truth', 'dare']) : run.wings > 1 && run.dust < 4 ? 'dust' : 'dare');
      }
      if (dead) break; for (let k = 0; k < 6; k++) { const w = R.shop(run)[bot === 'casual' || bot === 'blind' || R.lights(run) < 6 ? 0 : rng.int(4)]; if (R.canBuy(run, w) === 'ok') R.buy(run, w); } R.nextNight(run);
    }
    last.push(n);
  }
  last.sort((a, b) => a - b); const q = (k: number) => last[Math.floor(k * (N - 1))]; console.log(`\n${bot}: dark on night ${q(0.1)} / ${q(0.5)} / ${q(0.9)} (10%, middle, 90%), reaches 5: ${Math.round((100 * last.filter((x) => x >= 5).length) / N)}%, 12: ${Math.round((100 * last.filter((x) => x >= 12).length) / N)}%`);
  console.log('  ' + [1, 3, 5, 7, 9, 12, 16, 20].filter((n) => at[n]).map((n) => `n${n}: ${(at[n].l / at[n].n).toFixed(1)} lights ${(at[n].d / at[n].n).toFixed(1)} dust ${Math.round((100 * at[n].won) / at[n].hands)}% won`).join(' | '));
}
