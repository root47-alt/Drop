/** What the lower paper of the result page says about whatever is not new: your ending, and the ways to go on. */
import { BILL } from '../../content/bill.ts';
import { ANOTHER_STRING } from '../../content/demo.ts';
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { ENDING, RESULT, START } from '../../content/frame.ts';
import { JUST_CARDS } from '../../content/justcards.ts';
import { CAN_BE_WON, ENDINGS_HERE } from '../../edition.ts';
import type { Game } from '../../game.ts';
import { endingKind, type EndingId } from '../../rules/endings.ts';
import { whatIsNext } from '../start/slip.ts';
import type { Label } from './whatnext.ts';

export function aboutEnding(g: Game, id: EndingId): Label {
  const { name, closer } = ENDING_WORDS[id];
  const { endings, earned } = g.data.profile;
  const count = g.tr(ENDING.count, { n: endings.length, m: ENDINGS_HERE.length });
  const more = earned.length ? [g.tr(ENDING.developing, { n: earned.length })] : [];
  return {
    kind: [count, ...more].join(', '),
    name: g.tr(name),
    text: g.tr(closer),
    earned: g.tr(endingKind(id).hint),
  };
}

/** About the card with your farthest night: what you light up if you come even farther. */
export function aboutTheRecord(g: Game): Label {
  const { bestNight } = g.data.profile;
  return {
    kind: g.tr(JUST_CARDS.name),
    name: `${g.tr(JUST_CARDS.farthest)}: ${bestNight}`,
    text: whatIsNext(g, bestNight),
  };
}

export function aboutStayingUp(g: Game): Label {
  const isMissing = (id: EndingId): boolean =>
    endingKind(id).after === 'stayed up' && !g.data.profile.endings.includes(id);
  const text = [BILL.endless, ...(ENDINGS_HERE.some(isMissing) ? [BILL.endlessEnding] : [])];
  return {
    kind: g.tr(RESULT.notTired),
    name: g.tr(RESULT.stayUp),
    text: text.map((line) => g.tr(line)).join(' '),
  };
}

export const aboutAnotherString = (g: Game): Label => ({
  kind: g.tr(START.heading),
  name: g.tr(RESULT.anotherString),
  text: g.tr(CAN_BE_WON ? BILL.chooseAnew : ANOTHER_STRING),
});
