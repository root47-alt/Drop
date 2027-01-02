/** What has become of a lamp since you hung it up: what it has collected, or for how many rounds it still burns. */
import { TABLE } from '../content/table.ts';
import { plural, tr } from '../engine/i18n.ts';
import { lampKind } from '../rules/lamps.ts';
import type { Lamp } from '../rules/model.ts';
import { split } from './numbers.ts';

/** One line for the paper of a lamp. Empty for lamps that never change. */
export function growthOf({ id, grown, underGlass }: Pick<Lamp, 'id' | 'grown' | 'underGlass'>): string {
  const { label, burnsFor } = lampKind(id);
  const { one, many } = TABLE.roundsLeft;
  if (burnsFor) return underGlass ? '' : plural(grown, tr(one), tr(many));
  if (label === 'pairs') return grown ? tr(TABLE.stopAfter, { n: grown }) : '';
  return label && grown > 0 ? tr(TABLE.grown, { n: `${grown} ${label}` }) : '';
}

/** The same on the paper at Watt's. Nobody plays there, so an egg timer has nothing to show. */
export const growthAtWatts = (lamp: Parameters<typeof growthOf>[0]): string =>
  lampKind(lamp.id).label === 'pairs' ? '' : growthOf(lamp);

/**
 * The same in one number, for the little paper at the lamp. Nothing stands at one that never changes, or has not collected
 * anything yet. An egg timer counts your `pairs`: "2/3" means one more. Without a round (null) it shows nothing.
 */
export function counterOf(lamp: Pick<Lamp, 'id' | 'grown'> | null, pairs: number | null): string {
  const label = lamp && lampKind(lamp.id).label;
  if (!label || !lamp.grown) return '';
  if (label === 'pairs') return pairs === null ? '' : `${pairs}/${lamp.grown}`;
  return `+${split(lamp.grown, label).join(' ')}`;
}
