/**
 * Everything she says at the card table, by moment and by how dizzy she is.
 *
 * `say` with Capitals is her painted mouth: it brags, and it may lie.
 * `write` in lowercase is her own hand: it is always true.
 * The more light is in her head, the more her sentences come apart, and the friendlier and more honest she gets.
 * No line may give away what a card is before you have taken it.
 *
 * To add a line, add an entry in one of the files below. At most 60 characters (Spanish 70), better 35.
 */
import type { Bark } from './types.ts';
import * as bargains from './barks/bargains.ts';
import * as blackout from './barks/blackout.ts';
import * as caught from './barks/caught.ts';
import * as dealing from './barks/dealing.ts';
import * as goodnight from './barks/goodnight.ts';
import * as jackpot from './barks/jackpot.ts';
import * as kisses from './barks/kisses.ts';
import { firstFlare } from './barks/lamps.ts';
import * as lastwords from './barks/lastwords.ts';
import * as light from './barks/light.ts';
import * as many from './barks/many.ts';
import * as nerve from './barks/nerve.ts';
import * as playing from './barks/playing.ts';
import * as record from './barks/record.ts';
import * as taking from './barks/taking.ts';
import * as talking from './barks/talking.ts';
import * as told from './barks/told.ts';
import { tricks } from './barks/tricks.ts';

/** How dizzy she is, as far as her sentences are concerned. */
export type Dizziness = 'cool' | 'giggly' | 'dizzy';

/** The lines for one moment. `always` fits in every state. */
export type Barks = Partial<Record<Dizziness | 'always', readonly Bark[]>>;

export const BARKS = {
  ...dealing,
  ...taking,
  ...told,
  ...caught,
  ...many,
  ...blackout,
  ...talking,
  ...bargains,
  ...light,
  ...jackpot,
  ...nerve,
  ...lastwords,
  ...record,
  ...goodnight,
  ...kisses,
  ...playing,
  tricks,
  firstFlare,
};
