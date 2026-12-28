/** What the lower paper of the result page says about whatever is not new: your ending, and the ways to go on. */
import { BILL } from '../../content/bill.ts';
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { ENDING, RESULT, START } from '../../content/frame.ts';
import type { Game } from '../../game.ts';
import { ENDING_IDS, endingKind, type EndingId } from '../../rules/endings.ts';
import type { Label } from './whatnext.ts';

export function aboutEnding(g: Game, id: EndingId): Label {
  const { name, closer } = ENDING_WORDS[id];
  const seen = g.data.profile.endings.length;
  return {
    kind: g.tr(ENDING.count, { n: seen, m: ENDING_IDS.length }),
    name: g.tr(name),
    text: g.tr(closer),
    earned: g.tr(endingKind(id).hint),
  };
}

export const aboutStayingUp = (g: Game): Label => ({
  kind: g.tr(RESULT.notTired),
  name: g.tr(RESULT.stayUp),
  text: g.tr(BILL.endless),
});

export const aboutAnotherString = (g: Game): Label => ({
  kind: g.tr(START.heading),
  name: g.tr(RESULT.anotherString),
  text: g.tr(BILL.chooseAnew),
});
