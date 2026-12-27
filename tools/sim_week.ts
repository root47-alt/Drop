/** Plays whole weeks with the real rules, evenings and shop included. node tools/sim_week.ts [runs] [again]
 *  Prints how often each kind of player reaches zero lights, and what their week feels like. */
import { newBelief, rehearsed, revealed } from '../src/game/infer.ts';
import * as R from '../src/game/run.ts';
import { Rng } from '../src/game/rng.ts';
import { playHand, type Bot } from './bots.ts';

const N = Number(process.argv[2] ?? 800), again = process.argv[3] === 'again'; const pct = (a: number, b: number) => `${b ? Math.round((100 * a) / b) : 0}%`.padStart(5);
for (const bot of ['blind', 'casual', 'reason', 'notes', 'greedy'] as Bot[]) {
  const T = R.WEEK.map(() => ({ start: 0, tries: 0, dark: 0, hands: 0, won: 0, lost: 0, fed: 0, dust: 0, tricks: 0, used: 0, dbl: 0, dblWon: 0 })); let clean = 0, darks = 0; const ends: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const rng = new Rng(i * 7919 + 5), run = R.newRun(i + 1, again); let died = 0, over = false; run.why = 'sleep';
    for (let n = 1; n <= 6 && !over; n++) {
      const t = T[n]; run.night = n; let open: R.Run | null = null;
      for (let attempt = 0; attempt < 12; attempt++) {
        if (open) Object.assign(run, R.tryAgain(open, JSON.parse(JSON.stringify(run)))); else { run.rules = []; R.startNight(run); run.met = true; open = JSON.parse(JSON.stringify(run)); } // the same second try as in the game
        if (n >= 3) R.addRule(run, rng.pick(R.offerRules(run))); t.tries++; if (!attempt) { t.start += R.lights(run); t.dust += run.dust; t.tricks += run.tricks.length; }
        let b = newBelief(run.acting.length), dead = false, first = true, paid = false;
        for (run.hand = 0; run.hand < R.handsIn(run); run.hand++) {
          const old = run.acting; const dbl = R.doubleOffered(run) && (bot === 'blind' ? rng.chance(0.3) : bot === 'casual' ? rng.chance(0.4) && R.lights(run) > 4 : R.lights(run) > R.planOf(run).base + 2); const h = R.prepareHand(run, dbl); const c = h.cfg;
          b = first || c.hidden.length || h.burning.length || !h.change ? newBelief(c.acting.length, c.hidden, c.honest) : rehearsed(revealed(old), h.change, c.acting.length); first = false;
          const p = playHand(bot, c, b, run.reader, R.lights(run), rng, run.tricks, h.plan.special === 'candle', n >= 4); run.reader = p.reader; { const m = paid || c.mouth !== 'act' ? 0 : Math.min(1, p.mouth); if (m) paid = true; run.dust += p.called + m + 2 * p.bows; } for (let k = 0; k < p.fed; k++) R.putOut(run, R.nextOut(run, 1)[0]); t.fed += p.fed; run.tricks = run.tricks.filter((x) => !p.used.includes(x)); t.used += p.used.length;
          const o = R.settleHand(run, p.s, h.burning, p.wool); t.hands++; if (o.won) t.won++; if (dbl) { t.dbl++; if (o.won) t.dblWon++; } t.lost += o.out.length; if (o.dark) { dead = true; break; }
          for (let k = 0; k < o.rewards; k++) R.reward(run, bot === 'blind' ? rng.pick(['truth', 'dare', 'dust']) : run.wings > 2 && run.dust < 2 ? 'dust' : rng.chance(0.5) ? 'truth' : 'dare');
          R.apply(run, { att: rng.pick([1, 0, 0, -1]) }); // story choices
        }
        if (!dead) break; t.dark++; died++;
      }
      R.topUp(run, n + 1); R.apply(run, { att: rng.pick([1, 1, 0, -1]) }); R.spendEvening(run, bot === 'blind' ? rng.pick(['write', 'visit', 'fix']) : R.lights(run) < 6 || run.stayed >= 2 ? 'fix' : rng.pick(['write', 'visit']));
      if (n >= 2) for (let k = 0; k < 4; k++) { const w = R.shop(run)[bot === 'casual' || bot === 'blind' || R.lights(run) < 6 ? 0 : rng.int(4)]; if (R.canBuy(run, w) === 'ok') R.buy(run, w); }
      const e = R.early(run); if (e) { ends[e] = (ends[e] ?? 0) + 1; over = true; }
    }
    darks += died; if (!died) clean++;
  }
  console.log(`\n${bot}: week without LIGHTS OUT ${pct(clean, N)}, LIGHTS OUT per week ${(darks / N).toFixed(2)}, early endings ${JSON.stringify(ends)}`);
  T.forEach((t, n) => { if (n && n < 7) console.log(`  night ${n}: lights at start ${(t.start / N).toFixed(1)}, dust ${(t.dust / N).toFixed(1)}, tricks ${(t.tricks / N).toFixed(1)} | hands won ${pct(t.won, t.hands)} | lights lost ${(t.lost / t.tries).toFixed(2)} given ${(t.fed / t.tries).toFixed(2)} | LIGHTS OUT per try ${pct(t.dark, t.tries)} | doubles ${(t.dbl / t.tries).toFixed(2)} won ${pct(t.dblWon, t.dbl)} | tricks used ${(t.used / t.tries).toFixed(2)}`); });
}
