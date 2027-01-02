/** What has become of a lamp since you hung it up: what it has collected, or for how many rounds it still burns. */
import { TABLE } from '../content/table.ts';
import { plural, tr } from '../engine/i18n.ts';
import { lampKind } from '../rules/lamps.ts';
import type { Lamp, Run } from '../rules/model.ts';
import { split } from './numbers.ts';

/** One line for the paper of a lamp. Empty for lamps that never change. */
export function growthOf({ id, grown, underGlass }: Pick<Lamp, 'id' | 'grown' | 'underGlass'>): string {
  const { label, burnsFor } = lampKind(id);
  const { one, many } = TABLE.roundsLeft;
  if (burnsFor) return underGlass ? '' : plural(grown, tr(one), tr(many));
  if (id === 'timer') return grown ? tr(TABLE.stopAfter, { n: grown }) : '';
  return label && grown > 0 ? tr(TABLE.grown, { n: `${grown} ${label}` }) : '';
}

/** The same on the paper at Watt's. Nobody plays there, so an egg timer has nothing to show. */
export const growthAtWatts = (lamp: Parameters<typeof growthOf>[0]): string =>
  lamp.id === 'timer' ? '' : growthOf(lamp);

/**
 * The same in one number, for the little paper at the lamp. Some lamps count what you do: "2/3" means one more.
 * They only do that while you play. Nothing stands at a lamp that never changes, or has not collected anything yet.
 */
export function counterOf(lamp: Lamp | null, run: Run): string {
  if (!lamp) return '';
  const { label, tally } = lampKind(lamp.id);
  const isPlaying = run.phase === 'card' || run.phase === 'word';
  if (tally) return isPlaying && !lamp.dark ? tally(run, lamp) : '';
  return label && lamp.grown ? `+${split(lamp.grown, label).join(' ')}` : '';
}

/** Has a lamp got all that it has been waiting for? Then it is going to do something: "4/4", or "x3". */
export function isFull(counter: string): boolean {
  const [have, need] = counter.split('/');
  return have === need || counter.startsWith('x');
}
