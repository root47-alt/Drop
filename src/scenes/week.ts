import { LAST_NIGHT } from '../content/demo.ts';
import { nights } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import { DEMO, hold } from '../demo.ts';
import type { Game, SaveData } from '../game.ts';
import { early, newRun, nextNight, roomForMore, tryAgain, type Run } from '../game/run.ts';
import { S } from '../ui/strings.ts';
import { E } from '../ui/strings_ending.ts';
import { M } from '../ui/strings_menu.ts';
import { credits, news } from './credits.ts';
import { demoEnd } from './demo.ts';
import { ending } from './ending.ts';
import { evening } from './evening.ts';
import { lightsOut, runNight } from './night.ts';
import { title } from './title.ts';

const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;
/** Night 7 was reached once. Before that an ending ends nothing, and there is nothing to look back at: no credits, no wall, no new ways to play. */
export const far = (d: Pick<SaveData, 'nights'>): boolean => !!d.nights[nights.length - 1];

/** Seven nights and the days between them, from wherever the run stands now. With `eve` it goes on in the evening after that night. */
export async function week(g: Game, hand = 0, eve = false): Promise<void> {
  for (;;) {
    const r = g.run!; if (!eve) {
      const x = await runNight(g, hand); hand = 0; if (x.end) return finish(g, x.end);
      if (x.dark) { if (await noLight(g)) continue; return; }
      if (r.night === 0) { nextNight(r); g.checkpoint(); continue; }
      if (DEMO && r.night >= LAST_NIGHT) return demoEnd(g);
      if (r.night >= nights.length - 1) return finish(g, 'goodnight');
    }
    eve = false; r.flags.eve = true; g.checkpoint(); /* whoever puts the phone down now finds this evening again, and not last night's goodbye */ const before = copy(r), e = (await evening(g)) ?? (DEMO ? hold(r) : early(r)); if (e) return finish(g, e, before); nextNight(r); delete r.flags.eve; g.checkpoint();
  }
}
/** The first visit once more, without its first scene: straight to the cards. Why you are awake is what you said last time. */
export function toCards(g: Game): void { const r = g.run!; r.met = true; g.data.open = copy(r); g.checkpoint(); g.flow((x) => week(x)); }
/** The running night as it was right after its opening scene, or at its very start if it never got that far. */
const tonight = (g: Game, r: Run): Run => { const at = g.data.open; return (at?.night === r.night && at.seed === r.seed && at.again === r.again ? at : g.data.nights[r.night]) ?? r; };

/**
 * The last light is gone. The first time this is an ending with a picture, later only a moment in the dark, because it can happen often. It ends no week:
 * the same night is waiting with one more light, whether you go on now or come back to it from the title.
 */
export async function noLight(g: Game): Promise<boolean> {
  const r = g.run!, sub = roomForMore(tonight(g, r), r) ? S.relightSub : S.relightDust; let way: string; if (g.data.endings.includes('lightsout')) way = await lightsOut(g, sub); else { g.tally('dark'); g.unlock('dark'); way = await ending(g, 'lightsout', { keep: true, ways: [{ id: 'again', t: S.relight, sub, go: true, dark: true }, { id: 'menu', t: M.toTitle }] }); }
  g.run = tryAgain(tonight(g, r), r); g.checkpoint(); if (way === 'again') return true; if (far(g.data) && g.first('news')) { g.store(); await news(g); } g.flow(title); return false;
}

/** She comes back through the door if you were honest with her. */
export const knocks = (e: EndingId, r: Pick<Run, 'trust' | 'noes'>): boolean => e === 'moonrise' && r.trust >= 4 && r.noes >= 2;
/**
 * The end of a week in the order the player sees it: the ending, its picture, the credits when they are due, and once a sheet that says what is new.
 * After MOONRISE the week is kept until the knock on the door, so that closing the game during the credits does not lose it.
 */
export async function finish(g: Game, e: EndingId, /** The week before the evening in which it was decided. */ before?: Run): Promise<void> {
  // The last hand of night 7 is decided at the lights and not on the sheet of paper, so it is counted here.
  if (g.run!.night === nights.length - 1) { g.tally('hands'); g.tally(e === 'winner' ? 'won' : 'lost'); } if (!far(g.data)) return detour(g, e, before); const r = g.run!, had = [...g.data.endings], back = knocks(e, r), over = (): void => { g.data.weeks++; g.store(); };
  const way = await ending(g, e, { keep: back, wall: !back, ...(e === 'winner' ? { ways: [{ id: 'on', t: E.cont, go: true, dark: true }, { id: 'replay', t: E.replay, sub: E.replaySub }] } : {}) });
  // She has asked what the script says next. The last night is still there, with other cards.
  if (way === 'replay') { const at = copy(tonight(g, r)); at.retry = 0; at.told = [...(r.told ?? [])]; at.rng = [...r.rng]; g.run = at; g.checkpoint(); g.flow((x) => week(x)); return; }
  if (!back) over(); const first = g.first('credits'); if (first) g.store(); if (first || (e === 'moonrise' && !had.includes(e))) await credits(g, e === 'moonrise' ? 'moon' : 'room');
  if (back) { await ending(g, 'knock'); over(); if (!had.includes('knock')) await credits(g, 'door'); }
  if (g.first('news')) { g.store(); await news(g); } g.flow(title);
}
/**
 * An ending before night 7 was ever reached, for example the joke of the first minute: pretending to sleep three times. It gets its picture and its line, and then the player stands where it could have gone another way.
 * The first night starts over at the window, an evening is still that evening, and only wings cannot be mended in an evening: for them it is the whole night again.
 */
async function detour(g: Game, e: EndingId, before?: Run): Promise<void> {
  const r = g.run!, first = r.night === 0, worn = e === 'threadbare' || !before; const way = await ending(g, e, { keep: true, wall: false, ways: first ? [{ id: 'on', t: E.window, go: true, dark: true }] : [{ id: 'on', t: worn ? E.night : E.evening, sub: worn ? E.nightSub : E.eveningSub, go: true, dark: true }, { id: 'menu', t: M.toTitle }] });
  if (first) { g.run = newRun(r.seed, r.again); g.run.why = r.why; g.run.flags.still = true; } else if (worn) { g.run = copy(tonight(g, r)); g.run.rng = [...r.rng]; delete g.run.flags.eve; } else g.run = before;
  g.checkpoint(); if (way === 'menu') g.flow(title); else g.flow((x) => week(x, first || worn ? 0 : x.run!.hand, !first && !worn));
}
