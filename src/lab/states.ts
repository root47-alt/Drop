import { endings, achievements, truths } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { newRun, sleepless, type Drawn, type Run } from '../game/run.ts';
import { TEACH } from '../ui/strings.ts';

/** Prepared saves for looking at screens: ?state=run | mid | done | all | none | endless | low | still. `still` has only slept through the first night, `mid` is a first week on its fourth night, `done` one finished week. Only in the development server, nothing is written to the disk. */
const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;
function at(night: number, hand: number, on: number): Run { const r = newRun(5); r.night = night; r.hand = hand; r.bulbs = Array.from({ length: Math.max(on, 6) }, (_, i) => ({ kind: (['warm', 'warm', 'rose', 'warm', 'mint', 'warm', 'violet', 'gold'] as const)[i], on: i < on })); r.flags['met'] = true; r.seen.hands = 4; return r; }
/** A few mouths somebody could have drawn, in the units of the master drawing, as wide as the lipstick is. */
export const MOUTHS: Drawn[] = [
  [[[526, 450, 3], [542, 463, 4.2], [566, 470, 4.6], [590, 462, 4.2], [607, 446, 1.6]], [[576, 468, 3], [580, 477, 3.4], [586, 465, 1.6]]], [[[532, 460, 3], [545, 471, 4.4], [558, 461, 4.2], [566, 455, 3.4], [574, 463, 4.2], [588, 471, 4.4], [602, 458, 1.6]]], [[[552, 462, 3], [560, 452, 4], [572, 452, 4.2], [580, 462, 4.2], [574, 474, 4.2], [560, 474, 4], [551, 463, 1.6]]],
  [[[522, 454, 3], [566, 457, 4.4], [610, 452, 1.6]], [[538, 457, 3], [544, 469, 4], [552, 458, 1.6]], [[582, 458, 3], [590, 469, 4], [596, 456, 1.6]]], [[[534, 478, 3], [548, 465, 4.2], [566, 460, 4.6], [584, 465, 4.2], [597, 477, 1.6]]],
  [[[522, 446, 3], [544, 452, 4.2], [566, 450, 4.4], [590, 452, 4.2], [612, 443, 3], [598, 464, 4.4], [568, 480, 4.6], [540, 468, 4.4], [523, 447, 1.6]], [[546, 453, 3], [549, 461, 3], [553, 452, 1.6]], [[582, 452, 3], [586, 461, 3], [590, 452, 1.6]]], [[[530, 458, 3], [540, 468, 4], [549, 452, 4], [558, 470, 4], [567, 452, 4], [576, 470, 4], [585, 452, 4], [594, 467, 4], [604, 455, 1.6]]],
];
export function prepare(g: Game, k: string): void {
  const d = g.data; d.run = null; d.taught.push('start'); if (k === 'none') return; if (k === 'run' || k === 'all') d.run = at(3, 1, 5); if (k === 'endless') { d.run = sleepless(4); d.run.night = 6; d.run.hand = 1; d.run.seen.hands = 9; } if (k === 'low') d.run = at(6, 1, 1); if (k === 'mid') { d.run = at(4, 1, 4); d.nights = [0, 1, 2, 3, 4].map((i) => at(i, 0, i + 1)); d.endings = ['goodnight']; d.done = achievements.slice(0, 4).map((a) => a.id); d.truths = truths.slice(0, 2).map((t) => t.id); d.mouths = copy(MOUTHS.slice(0, 1)); Object.assign(d.n, { hands: 11, won: 7, lost: 3, nobody: 1 }); } if (k === 'still') { d.run = newRun(5); d.run.flags.still = true; d.nights = [newRun(5)]; d.endings = ['goodnight']; }
  if (k === 'done' || k === 'all' || k === 'endless') {
    d.taught.push(...Object.keys(TEACH).map((x) => `t.${x}`), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `saw.${i}`)); // whoever has had a whole week has had every lesson
    const some = k === 'all' ? endings.length : 5; d.endings = endings.slice(0, some).map((e) => e.id) as EndingId[]; d.done = achievements.slice(0, k === 'all' ? achievements.length : 9).map((a) => a.id); d.truths = truths.slice(0, k === 'all' ? truths.length : 6).map((t) => t.id); d.mouths = copy(k === 'all' ? [...MOUTHS, ...MOUTHS, MOUTHS[0]] : MOUTHS); d.nights = Array.from({ length: 8 }, (_, i) => at(i, 0, Math.max(1, Math.min(6, i + 2)))); d.best = 7; d.weeks = 2; Object.assign(d.n, { hands: 63, won: 41, lost: 19, nobody: 3, dark: 2, cord: 17 });
  }
}
