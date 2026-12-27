/** The painted tricks: small things, cut out with a pale edge so that the black ones can be seen in a dark pocket. */
import type { TrickId } from '../rules/tricks.ts';

/** Address of a trick's picture. */
export const trickUrl = (id: TrickId): string => new URL(`art/tricks/${id}.webp`, document.baseURI).href;
