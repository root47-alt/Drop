/** Which run belongs to this day, and what this player has made of it. */
import type { Game } from '../../game.ts';
import { dailyOf, dayOf, type Daily } from '../../rules/daily.ts';
import type { Run } from '../../rules/model.ts';
import type { DayResult, Profile } from '../../rules/profile.ts';

export interface Today extends Daily {
  /** It is on the table and not over yet. */
  running: Run | null;
  /** What the first try was worth, as soon as it is over. */
  result: DayResult | null;
}

/** What the game remembers about the run on the table. */
interface Books {
  table: Run | null;
  profile: Pick<Profile, 'running'>;
}

/** ?day=2026-12-24 is another day, for trying things out. */
export function todayOf(g: Game): Today {
  const day = (import.meta.env.DEV && g.q.get('day')) || dayOf(new Date());
  return { ...dailyOf(day), ...standingOf(day, g.data.table, g.data.profile) };
}

/** A run that is won or lost is over, also while its bill still waits. */
export function standingOf(
  day: string,
  run: Run | null,
  { running, days }: Pick<Profile, 'running' | 'days'>,
): Pick<Today, 'running' | 'result'> {
  const isOver = run?.phase === 'won' || run?.phase === 'lost';
  const isOnTheTable = running?.plan.day === day && !isOver;
  return { running: isOnTheTable ? run : null, result: days[day] ?? null };
}

/** The first try is on the table, and a card was taken: whoever ends it now has had it. */
export function isTheTryThatCounts({ table, profile: { running } }: Books): boolean {
  return !!table?.stats.cards && !!running?.plan.day && !running.isPractice && !running.counted;
}
