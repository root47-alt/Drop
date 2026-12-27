/** What has become of a lamp since you hung it up: what it has collected, or for how many rounds it still burns. */
import { TABLE } from '../content/table.ts';
import { tr } from '../engine/i18n.ts';
import { lampKind } from '../rules/lamps.ts';
import type { Lamp } from '../rules/model.ts';

/** One line for the paper of a lamp. Empty for lamps that never change. */
export function growthOf({ id, grown, underGlass }: Pick<Lamp, 'id' | 'grown' | 'underGlass'>): string {
  const { label, burnsFor } = lampKind(id);
  if (burnsFor) return underGlass ? '' : tr(TABLE.roundsLeft, { n: grown });
  if (label === 'pairs') return grown ? tr(TABLE.stopAfter, { n: grown }) : '';
  return label && grown > 0 ? tr(TABLE.grown, { n: `${grown} ${label}` }) : '';
}
