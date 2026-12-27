/** Does she repeat herself? Plays whole weeks with the real rules, notes every moment that she has a line for, and draws the lines the way the game does. node tools/sim_lines.ts [weeks]
 *  Prints how often a line came twice in a night (a second try after LIGHTS OUT is the same night), twice in a week, and how often a list was used up, so that she only made the face.
 *  And the prizes, for three tastes: how many of them found no question or no dare that is new this week. */
import type { Bark, Barks } from '../src/content/types.ts';
import { listName, nextLine } from '../src/game/lines.ts';
import { questions, sillies } from '../src/game/ask.ts';
import { newBelief } from '../src/game/infer.ts';
import { Rng } from '../src/game/rng.ts';
import * as R from '../src/game/run.ts';
import { playHand, type Bot, type Happens } from './bots.ts';

const content = async (f: string): Promise<Record<string, unknown>> => (await import(`../src/content/${f}.ts`)) as Record<string, unknown>;
const barks: Barks[] = []; for (let n = 0; n < 8; n++) barks.push(((await content(`night${n}`))[`night${n}`] as { barks?: Barks }).barks ?? {});
const candle = (await content('night5')).candle as Barks, tells = (await content('night5')).tells as Bark[], quiet = (await content('night6')).quiet as Barks, faces = (await content('faces')).faces as Bark[], reads = (await content('faces')).reads as Record<string, Bark[]>;

const N = Number(process.argv[2] ?? 200), pct = (a: number, b: number): string => `${b ? ((100 * a) / b).toFixed(1) : '0.0'}%`;
for (const bot of ['casual', 'reason', 'blind'] as Bot[]) {
  let twiceNight = 0, twiceTry = 0, twiceWeek = 0, said = 0; const first = Array.from({ length: 7 }, () => ({ n: 0, mute: 0 })), second = Array.from({ length: 7 }, () => ({ n: 0, mute: 0 })), short: Record<string, number> = {};
  const bags: Record<string, number[]> = {}; // one player, many weeks: the bags go on
  const tastes = [{ name: 'a bit of everything', likes: ['truth', 'dare', 'dust'] }, { name: 'only questions', likes: ['truth'] }, { name: 'only dares', likes: ['dare'] }].map((x) => ({ ...x, asked: [] as string[], dared: [] as string[], n: 0, out: [0, 0, 0, 0, 0, 0, 0] })), pick = new Rng(99);
  for (let w = 0; w < N; w++) {
    const rng = new Rng(w * 7919 + 5), run = R.newRun(w + 1, w % 4 > 0), week = new Map<string, number>(); run.night = 1; for (const x of tastes) { x.asked = []; x.dared = []; }
    for (let n = 1; n <= 6; n++) {
      run.night = n; run.told = []; let open: R.Run | null = null; const tonight = new Map<string, number>();
      for (let attempt = 0; attempt < 8; attempt++) {
        if (open) Object.assign(run, R.tryAgain(open, JSON.parse(JSON.stringify(run)))); else { run.rules = []; R.startNight(run); run.met = true; open = JSON.parse(JSON.stringify(run)); } if (n >= 3) R.addRule(run, rng.pick(R.offerRules(run))); let dark = false;
        const say = (list: string, l: readonly Bark[] | undefined): void => {
          if (!l?.length) return; const at = attempt ? second[n] : first[n]; at.n++; const i = nextLine(bags, (run.told ??= []), list, l.length, () => rng.next()); if (i < 0) { at.mute++; short[`${list}${attempt ? ' (again)' : ''}`] = (short[`${list}${attempt ? ' (again)' : ''}`] ?? 0) + 1; return; }
          const k = `${list}#${i}`; said++; const was = tonight.get(k); if (was !== undefined) { twiceNight++; if (was !== attempt) twiceTry++; } tonight.set(k, attempt); if (week.has(k) && was === undefined) twiceWeek++; week.set(k, n);
        };
        for (run.hand = attempt && n === 5 ? 1 : 0; run.hand < R.handsIn(run); run.hand++) {
          const h = R.prepareHand(run, R.doubleOffered(run) && rng.chance(0.4)), special = h.plan.special, own = special === 'candle' ? candle : barks[n]; let mute = special === 'quiet'; const list = (k: string): string => listName(n, special === 'candle' ? 'c' : mute ? 'q' : '', k), line = (k: keyof Barks): void => say(list(k), (mute ? quiet : own)[k]);
          line('deal'); if (rng.chance(0.3)) line('thrice'); let draws = 0;
          const on = (x: Happens): void => {
            if (special === 'smile' && draws >= 1) mute = true; if (x === 'youDodged' || x === 'called' || x === 'bare' || x === 'youTook') draws++;
            if (x === 'tells') say('candle.tells', tells); else if (x === 'bare') say('faces', faces); else if (/^(hold|let)(Take|Leave)$/.test(x)) { if (!mute) say(`reads.${x}`, reads[x]); } else if (x !== 'youDodged' || draws === 1 || rng.chance(0.75)) line(x as keyof Barks);
          };
          const p = playHand(bot, h.cfg, newBelief(h.cfg.acting.length, h.cfg.hidden, h.cfg.honest), run.reader, R.lights(run), rng, run.tricks, special === 'candle', n >= 4, on); run.reader = p.reader; run.dust += p.called; for (let k = 0; k < p.fed; k++) R.putOut(run, R.nextOut(run, 1)[0]);
          const o = R.settleHand(run, p.s, h.burning, p.wool); line(o.won ? 'won' : 'lost'); if (o.dark) { dark = true; break; } for (let k = 0; k < o.rewards; k++) {
            R.reward(run, rng.pick(['truth', 'dare', 'dust']));
            for (const x of tastes) { const q = { ...run, asked: x.asked, dared: x.dared }, like = pick.pick(x.likes); x.n++; if (like === 'dust') continue; const two: { id: string }[] = like === 'truth' ? questions(q, []) : sillies(q, []); if (!two.length) x.out[n]++; else (like === 'truth' ? x.asked : x.dared).push(pick.pick(two).id); }
          }
        }
        if (!dark) break;
      }
      run.told = []; R.topUp(run, n + 1);
    }
  }
  console.log(`\n${bot}: ${N} weeks, ${(said / N).toFixed(0)} lines a week | twice in a night ${twiceNight}, of these after LIGHTS OUT ${twiceTry} | again on another night of the week ${(twiceWeek / N).toFixed(2)} a week`);
  for (const [name, t] of [['first try', first], ['again    ', second]] as const) console.log(`  ${name} only the face: ${t.map((x, n) => (n ? `night ${n} ${pct(x.mute, x.n)}` : '')).join('  ')}`);
  console.log(`  used up most often: ${Object.entries(short).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${(v / N).toFixed(2)}`).join(', ')}`);
  for (const x of tastes) console.log(`  prizes, ${x.name}: ${(x.n / N).toFixed(1)} a week, nothing new left for ${(x.out.reduce((a, b) => a + b, 0) / N).toFixed(2)} of them (${x.out.map((v, n) => (n ? `night ${n} ${(v / N).toFixed(2)}` : '')).filter(Boolean).join(', ')})`);
}
