import { truths } from '../content/index.ts';
import type { Truth } from '../content/types.ts';
import type { Run } from './run.ts';

/**
 * Reward "Truth": which two questions lie on the table.
 * The first one is about what has just happened. The second one is one of those that nobody should miss: the week tells its story in the answers.
 */
/** Night by night: the question a scene has just raised, and before which hand that scene comes. The latest scene first. */
const NOW: Partial<Record<number, [id: string, hand: number][]>> = {
  1: [['lighthouse', 0], ['drawing', 0]],
  2: [['clock', 1], ['day', 0]],
  3: [['toast', 3], ['before', 2], ['bat', 1], ['lying', 0]],
  4: [['lamp', 3], ['moon', 2], ['lying', 1]],
  5: [['fear', 2], ['moon', 1], ['mommy', 1]],
  6: [['lastmeal', 1], ['thirsty', 0], ['cards', 0]],
};
const MUST = ['lighthouse', 'lying', 'moon', 'lamp', 'mommy', 'waiting', 'mother'];
/** `ever`: what you have heard in any week. What you have not heard yet comes first. */
export function questions(r: Run, ever: readonly string[], n = 2): Truth[] {
  const night = r.endless ? 7 : r.night, open = truths.filter((t) => t.from <= night), left = open.filter((t) => !r.asked.includes(t.id)), pool = left.length ? left : open, is = (id: string): Truth | undefined => pool.find((t) => t.id === id);
  const rest = [...pool].sort((a, b) => Number(ever.includes(a.id)) - Number(ever.includes(b.id)) || b.from - a.from), fresh = (l: (Truth | undefined)[]): Truth[] => { const x = l.filter((t): t is Truth => !!t); return [...x.filter((t) => !ever.includes(t.id)), ...x.filter((t) => ever.includes(t.id))]; };
  const now = r.endless ? [] : fresh((NOW[r.night] ?? []).filter(([, hand]) => hand <= r.hand).map(([id]) => is(id))), must = r.endless ? [] : fresh(MUST.map(is)).filter((t) => !ever.includes(t.id)), out: Truth[] = [];
  for (const t of [now[0], must.find((x) => x !== now[0]), ...now, ...rest]) if (t && out.length < n && !out.includes(t)) out.push(t); return out;
}
/** Every question has been answered this week: they may come again. */
export const askedOut = (r: Run): boolean => truths.filter((t) => t.from <= (r.endless ? 7 : r.night)).every((t) => r.asked.includes(t.id));
