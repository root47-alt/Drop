import { dares, silentDares } from '../content/dares.ts';
import { truths } from '../content/truths.ts';
import type { Dare, Truth } from '../content/types.ts';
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
/** `ever`: what you have heard in any week. What you have not heard yet comes first. Empty when everything that can be asked tonight has been answered this week: no answer comes twice. */
export function questions(r: Run, ever: readonly string[], n = 2): Truth[] {
  const night = r.endless ? 7 : r.night, open = truths.filter((t) => t.from <= night), pool = open.filter((t) => !r.asked.includes(t.id)), is = (id: string): Truth | undefined => pool.find((t) => t.id === id);
  const rest = [...pool].sort((a, b) => Number(ever.includes(a.id)) - Number(ever.includes(b.id)) || b.from - a.from), fresh = (l: (Truth | undefined)[]): Truth[] => { const x = l.filter((t): t is Truth => !!t); return [...x.filter((t) => !ever.includes(t.id)), ...x.filter((t) => ever.includes(t.id))]; };
  const now = r.endless ? [] : fresh((NOW[r.night] ?? []).filter(([, hand]) => hand <= r.hand).map(([id]) => is(id))), must = r.endless ? [] : fresh(MUST.map(is)).filter((t) => !ever.includes(t.id)), out: Truth[] = [];
  for (const t of [now[0], must.find((x) => x !== now[0]), ...now, ...rest]) if (t && out.length < n && !out.includes(t)) out.push(t); return out;
}
/** Reward "Dare": which two lie on the table, the newest first, and never one that she has already done this week. Without her mouth (night 6, once the smile is off) only those that need no word. */
export function sillies(r: Run, ever: readonly string[], n = 2): Dare[] {
  const mute = !r.endless && r.night === 6 && r.hand >= 1, open = dares.filter((d) => d.from <= (r.endless ? 7 : r.night) && !r.dared.includes(d.id) && (!mute || silentDares.includes(d.id)));
  return open.sort((a, b) => Number(ever.includes(a.id)) - Number(ever.includes(b.id)) || b.from - a.from).slice(0, n);
}
/** Insomnia has no last night: when everything has been asked, or done, it starts again. */
export function refill(r: Run): void { if (!r.endless) return; if (!questions(r, []).length) r.asked = []; if (!sillies(r, []).length) r.dared = []; }
