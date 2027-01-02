/**
 * The save that the shots begin with: somebody who has played for a long time, knows everything and owns everything. So
 * no lesson, no prize and no sign for something new gets between her and the camera, and the wall is always full. Only
 * what she says in her sleep is still unknown, because a small tag counts it.
 *
 * Without it nothing fits: in the first run of a new save the cards of the first night are easier ones.
 */
import { everythingOpen } from '../../../src/allnights.ts';
import { LESSONS } from '../../../src/content/lessons.ts';
import { VISITS } from '../../../src/content/visits.ts';
import type { SaveData } from '../../../src/savefile.ts';

const { profile, taught } = everythingOpen();

export const KNOWS_EVERYTHING: Partial<SaveData> = {
  v: 1,
  profile: { ...profile, mumbles: [] },
  taught: [
    ...taught,
    ...VISITS.map((_, night) => `visit.${night}`),
    ...Object.keys(LESSONS).map((id) => `lesson.${id}`),
    'faster', // "Click to go faster"
  ],
};
