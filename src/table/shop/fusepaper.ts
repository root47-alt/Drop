/** What the paper of the spare fuse says on the counter. */
import { COUNTER } from '../../content/counter.ts';
import type { T } from '../../engine/i18n.ts';
import type { Run } from '../../rules/model.ts';
import { termsOf } from '../../rules/tariffs.ts';

/** Whoever has bought one before knows what it is good for, and wonders why this one is dearer. */
export function aboutTheFuse({ stats, again, tariff }: Run): T {
  if (stats.fusesBought) return COUNTER.dearerFuse;
  return again ? COUNTER.burnedOut : COUNTER.fuse[termsOf(tariff).lampsSheTakes];
}
