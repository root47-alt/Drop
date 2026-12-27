/** What the big paper of the result page says about things that are not new: your ending, and staying up. */
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { ENDING, RESULT } from '../../content/frame.ts';
import type { Game } from '../../game.ts';
import { ENDING_IDS, type EndingId } from '../../rules/endings.ts';
import type { Label } from './novelties.ts';

export function aboutEnding(g: Game, id: EndingId): Label {
  const { name, closer } = ENDING_WORDS[id];
  const seen = g.data.profile.endings.length;
  return {
    kind: g.tr(ENDING.count, { n: seen, m: ENDING_IDS.length }),
    name: g.tr(name),
    text: g.tr(closer),
  };
}

export const aboutStayingUp = (g: Game): Label => ({
  kind: g.tr(RESULT.notTired),
  name: g.tr(RESULT.stayUp),
  text: g.tr(RESULT.stayUpWhy),
});
