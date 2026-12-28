/** She is cornered when whatever she tells you is a lie, and her tags and the notebook say so. She knows it, and it shows (moments/cornered.ts). */
import { speakingParts } from '../rules/claims.ts';
import type { Part, Run } from '../rules/model.ts';

/** Every row of the notebook is pink, or at least every tag that hangs on her cards. A single one is no reason to worry. */
export function isCornered(run: Run): boolean {
  const { claims, slips, magic } = run.table;
  // In the dark she tells you nothing. And with her present or her sugar water she cannot lie, whatever is left.
  if (run.phase !== 'card' || !claims.length || magic.honest || magic.sweet) return false;
  const canOnlyLie = (part: Part): boolean => slips[part].truths === 0;
  const pointing = claims.map(({ part }) => part);
  return speakingParts(run).every(canOnlyLie) || (pointing.length > 1 && pointing.every(canOnlyLie));
}
