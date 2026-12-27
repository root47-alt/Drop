/** The faces that go with her lines at the table. Whatever a face does not mention stays as dizzy as she is. */
import type { Pose } from '../types.ts';

/** She has won something, or thinks so. */
export const SMUG: Pose = { eyes: 'sly', mouth: 'smirk', ant: 'up' };
export const BEAMING: Pose = { eyes: 'happy', mouth: 'grin', ant: 'up' };
export const LAUGHING: Pose = { eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open' };
/** A mother who has started to count. */
export const STRICT: Pose = { eyes: 'cross', mouth: 'open', ant: 'up' };
export const HURT: Pose = { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' };
/** Caught. The wall over there is very interesting. */
export const SHY: Pose = { eyes: 'away', mouth: 'wobble', ant: 'flat' };
export const STARTLED: Pose = { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' };
/** Nothing to see here. */
export const BLANK: Pose = { eyes: 'wide', mouth: 'flat', ant: 'calm' };
/** For her honest notes. */
export const SOFT: Pose = { eyes: 'half', mouth: 'smile', ant: 'calm' };

// When she is dizzy, her mouth goes its own way. Only the rest of her can do something.
export const FAR_AWAY: Pose = { eyes: 'closed', ant: 'droop' };
export const AMAZED: Pose = { eyes: 'wide', ant: 'up' };
export const CONTENT: Pose = { eyes: 'happy', ant: 'droop' };
