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

/** The same in one number, for the little paper at the lamp. Nothing stands at one that never changes, or has not collected anything yet. */
export function counterOf(lamp: Pick<Lamp, 'id' | 'grown'> | null): string {
  const label = lamp && lampKind(lamp.id).label;
  if (!label || !lamp.grown) return '';
  return label === 'pairs' ? `${lamp.grown}` : `+${split(lamp.grown, label).join(' ')}`;
}
