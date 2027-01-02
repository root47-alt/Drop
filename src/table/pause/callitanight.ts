/**
 * "Call it a night" stands in the menu of the pause, but it is an answer to what the table is asking.
 * So the table leaves its open question here, and the pause may answer it.
 */
import { PAUSE_MENU } from '../../content/pausemenu.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Choice, Run } from '../../rules/model.ts';
import { termsOf } from '../../rules/tariffs.ts';
import { ask } from '../../ui/parts.ts';

type Answer = (choice: Choice) => void;

let openQuestion: Answer | null = null;

/** The table waits for a choice. `null`: it does not wait any more. */
export function leaveOpen(question: Answer | null): void {
  openQuestion = question;
}

/** Without a spare fuse the run would be over, and that has a line of its own in the menu. */
export const canCallItANight = ({ phase, fuses }: Run): boolean =>
  phase === 'card' && fuses > 0 && openQuestion !== null;

export const callItANight = (): void => openQuestion?.({ do: 'call it a night' });

/** She wins it, and you hear first what that costs. */
export function askToCallItANight(g: Game, run: Run): Promise<boolean> {
  const { endThisNight, endIt, playOn } = PAUSE_MENU;
  const sub = g.tr(whatItCosts(run));
  return ask(g, g.tr(endThisNight), g.tr(endIt), g.tr(playOn), { danger: true, sub });
}

function whatItCosts(run: Run): T {
  if (!run.fuses) return PAUSE_MENU.costsTheRun;
  return PAUSE_MENU.costs[Math.min(2, lampsSheCanTake(run)) as 0 | 1 | 2];
}

const lampsSheCanTake = ({ sockets, tariff }: Run): number =>
  Math.min(termsOf(tariff).lampsSheTakes, sockets.filter((lamp) => lamp && !lamp.underGlass).length);
