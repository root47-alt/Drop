import { endings, achievements, truths } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { newRun, sleepless, type Drawn, type Run } from '../game/run.ts';

/** Prepared saves for looking at screens: ?state=run | done | all | none. Only in the development server, nothing is written to the disk. */
const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;
function at(night: number, hand: number, on: number): Run { const r = newRun(5); r.night = night; r.hand = hand; r.bulbs = Array.from({ length: Math.max(on, 6) }, (_, i) => ({ kind: (['warm', 'warm', 'rose', 'warm', 'mint', 'warm', 'violet', 'gold'] as const)[i], on: i < on })); r.flags['met'] = true; r.seen.hands = 4; return r; }
/** A few mouths somebody could have drawn, in the units of the master drawing. */
export const MOUTHS: Drawn[] = [
  [[[520, 470, 6], [540, 486, 9], [566, 492, 10], [592, 484, 9], [610, 466, 6]]], [[[528, 486, 7], [545, 470, 9], [560, 484, 9], [576, 470, 9], [592, 484, 9], [606, 470, 6]]], [[[540, 478, 9], [566, 462, 10], [592, 478, 10], [566, 498, 10], [541, 480, 8]]],
  [[[520, 474, 7], [566, 474, 12], [612, 472, 7]], [[530, 476, 5], [534, 500, 6], [548, 478, 5]], [[584, 478, 5], [598, 500, 6], [604, 475, 5]]], [[[530, 492, 7], [548, 474, 10], [566, 468, 11], [586, 474, 10], [604, 492, 7]]],
];
export function prepare(g: Game, k: string): void {
  const d = g.data; d.run = null; d.taught.push('start'); if (k === 'none') return; if (k === 'run' || k === 'all') d.run = at(3, 1, 5); if (k === 'endless') { d.run = sleepless(4); d.run.night = 6; d.run.hand = 1; d.run.seen.hands = 9; } if (k === 'low') d.run = at(6, 1, 1);
  if (k === 'done' || k === 'all' || k === 'endless') {
    const some = k === 'all' ? endings.length : 5; d.endings = endings.slice(0, some).map((e) => e.id) as EndingId[]; d.done = achievements.slice(0, k === 'all' ? 26 : 9).map((a) => a.id); d.truths = truths.slice(0, k === 'all' ? 16 : 6).map((t) => t.id); d.mouths = copy(k === 'all' ? [...MOUTHS, ...MOUTHS, ...MOUTHS] : MOUTHS); d.nights = Array.from({ length: k === 'all' ? 8 : 5 }, (_, i) => at(i, 0, Math.max(1, Math.min(6, i + 2)))); d.best = 7; d.weeks = 2; Object.assign(d.n, { hands: 63, won: 41, lost: 19, nobody: 3, dark: 2, cord: 17 });
  }
}
