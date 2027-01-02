/** The run that is still on when somebody wants to start another one. A line says so all the time, and the switch asks: that one, or a new one? */
import { DAILY } from '../../content/daily.ts';
import { TITLE } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game, Scene } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { decide } from '../../ui/parts.ts';
import { isTheTryThatCounts } from '../daily/today.ts';
import { resumeRun } from '../flow.ts';
import { onPaper } from '../frame/onpaper.ts';
import { nightOf } from '../shop/ahead.ts';

/** Nothing has happened in a run without a card, so nobody has to be asked about it. */
function oldRun({ data: { table } }: Game): Run | null {
  const isOver = table?.phase === 'won' || table?.phase === 'lost';
  return table?.stats.cards && !isOver ? table : null;
}

const whereItIs = (g: Game, run: Run): string => g.tr(TITLE.stillRunning, { n: nightOf(run) });

/** It hangs right over the switch that would end it. */
export function noteAboutOldRun(g: Game): HTMLElement | string {
  const run = oldRun(g);
  if (!run) return '';
  const whatItIs = isTheTryThatCounts(g.data) ? DAILY.thisOneCounts : TITLE.newEndsOld;
  const note = h('p.st-oldrun', null, h('b', null, whereItIs(g, run)), ' ', g.tr(whatItIs));
  return onPaper(note, { seed: 31, line: 4, drop: 8 });
}

/** What the switch begins. Nobody throws a running run away by accident: it can go on instead. Null: neither of them yet. */
export async function newOrOld(g: Game, newRun: Scene): Promise<Scene | null> {
  const run = oldRun(g);
  if (!run) return newRun;
  const whatEndsIt = isTheTryThatCounts(g.data) ? DAILY.newRunEndsIt : TITLE.newEndsOld;
  const wantsNew = await decide(g, whereItIs(g, run), g.tr(TITLE.newRun), g.tr(TITLE.backToOld), {
    sub: g.tr(whatEndsIt),
    loss: true,
  });
  if (wantsNew === null) return null;
  return wantsNew ? newRun : resumeRun(run);
}
