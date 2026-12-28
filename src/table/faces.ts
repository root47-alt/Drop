/** Her faces at the table: one for every step from cool to nearly asleep, and some for special moments. Mood puts them on. */
import type { Pose } from '../content/types.ts';
import type { Part } from '../rules/model.ts';

/** `from` is the part of what she can take. */
export interface Stage {
  from: number;
  dizzy: number;
  blush: number;
  pose: Pose;
}

/** From cool to hardly holding the cards. */
export const STAGES: readonly Stage[] = [
  {
    from: 0,
    dizzy: 0,
    blush: 0,
    pose: { eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm', body: 'sit' },
  },
  {
    from: 0.1,
    dizzy: 0.1,
    blush: 0.5,
    pose: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm', body: 'sit' },
  },
  {
    from: 0.3,
    dizzy: 0.4,
    blush: 0.8,
    pose: { eyes: 'half', mouth: 'grin', ant: 'calm', wings: 'open', body: 'sit' },
  },
  {
    from: 0.6,
    dizzy: 0.8,
    blush: 1,
    pose: { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', body: 'sit' },
  },
  {
    from: 0.85,
    dizzy: 1,
    blush: 1,
    pose: { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', body: 'lean' },
  },
];

/** How dizzy so much light makes her, from 0 (cool) to 4 (hardly holding the cards). */
export const levelOf = (head: number, limit: number): number =>
  STAGES.findLastIndex(({ from }) => head / limit >= from);

/** She is cornered (nerves.ts) and does not know what to do with her mouth. */
export const NERVOUS: Pose = { mouth: 'wobble' };

/** Down on the table. */
export const ASLEEP: Pose = { eyes: 'closed', mouth: 'smile', ant: 'droop', wings: 'droop', body: 'flop' };

/** How a part of her looks while a house rule keeps it silent. */
export const SILENT: Record<Part, Pose> = {
  eyes: { eyes: 'closed' },
  antennae: { ant: 'flat' },
  wings: { wings: 'fold' },
  mouth: {},
};
