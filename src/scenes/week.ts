import { nights } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { early, nextNight, roomForMore, tryAgain, type Run } from '../game/run.ts';
import { S } from '../ui/strings.ts';
import { E } from '../ui/strings_ending.ts';
import { credits, news } from './credits.ts';
import { ending } from './ending.ts';
import { evening } from './evening.ts';
import { lightsOut, runNight } from './night.ts';
import { title } from './title.ts';

/** Seven nights and the days between them, from wherever the run stands now. */
export async function week(g: Game, hand = 0): Promise<void> {
  for (;;) {
    const r = g.run!; const x = await runNight(g, hand); hand = 0; if (x.end) return finish(g, x.end);
    if (x.dark) { if (await noLight(g)) continue; return; }
    if (r.night === 0) { nextNight(r); g.checkpoint(); continue; }
    if (r.night >= nights.length - 1) return finish(g, 'goodnight');
    const e = await evening(g); if (e) return finish(g, e); const odd = early(r); if (odd) return finish(g, odd); nextNight(r); g.checkpoint();
  }
}
/** The running night as it was right after its opening scene, or at its very start if it never got that far. */
const tonight = (g: Game, r: Run): Run => { const at = g.data.open; return (at?.night === r.night && at.seed === r.seed && at.again === r.again ? at : g.data.nights[r.night]) ?? r; };

/**
 * The last light is gone. The first time this is an ending with a picture, later only a moment in the dark, because it can happen often. It ends no week:
 * the same night is waiting with one more light, whether you go on now or come back to it from the title.
 */
export async function noLight(g: Game): Promise<boolean> {
  const r = g.run!, sub = roomForMore(tonight(g, r), r) ? S.relightSub : S.relightDust; let way: string; if (g.data.endings.includes('lightsout')) way = await lightsOut(g, sub); else { g.tally('dark'); g.unlock('dark'); way = await ending(g, 'lightsout', { keep: true, ways: [{ id: 'again', t: S.relight, sub, go: true, dark: true }, { id: 'menu', t: S.menu }] }); }
  g.run = tryAgain(tonight(g, r), r); g.checkpoint(); if (way === 'again') return true; if (g.first('news')) { g.store(); await news(g); } g.flow(title); return false;
}

/** She comes back through the door if you were honest with her. */
export const knocks = (e: EndingId, r: Pick<Run, 'trust' | 'noes'>): boolean => e === 'moonrise' && r.trust >= 4 && r.noes >= 2;
/**
 * The end of a week in the order the player sees it: the ending, its picture, the credits when they are due, and once a sheet that says what is new.
 * After MOONRISE the week is kept until the knock on the door, so that closing the game during the credits does not lose it.
 */
export async function finish(g: Game, e: EndingId): Promise<void> {
  const r = g.run!, had = [...g.data.endings], back = knocks(e, r), over = (): void => { g.data.weeks++; g.store(); };
  const way = await ending(g, e, { keep: back, wall: !back, ...(e === 'winner' ? { ways: [{ id: 'on', t: E.cont, go: true, dark: true }, { id: 'replay', t: E.replay, sub: E.replaySub }] } : {}) });
  // She has asked what the script says next. The last night is still there, with other cards.
  if (way === 'replay') { const at = JSON.parse(JSON.stringify(tonight(g, r))) as Run; at.retry = 0; at.told = [...(r.told ?? [])]; at.rng = [...r.rng]; g.run = at; g.checkpoint(); g.flow((x) => week(x)); return; }
  if (!back) over(); const first = g.first('credits'); if (first) g.store(); if (first || (e === 'moonrise' && !had.includes(e))) await credits(g, e === 'moonrise' ? 'moon' : 'room');
  if (back) { await ending(g, 'knock'); over(); if (!had.includes('knock')) await credits(g, 'door'); }
  if (g.first('news')) { g.store(); await news(g); } g.flow(title);
}
