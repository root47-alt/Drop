/** Something that she could talk about. The lists with her lines are in src/content/barks.ts. */
import { BARKS, type Barks } from '../../content/barks.ts';

/** Big moments always get a line, others often, and the small ones now and then. */
export type Weight = 'always' | 'often' | 'sometimes';

export interface Moment {
  /** By this name she remembers what she has said. Without a name there is only one line, for this one occasion. */
  topic: string | null;
  lines: Barks;
  weight: Weight;
  /** She speaks right before the step with this number. After the last step: how many steps there are. */
  at: number;
  /** There is only one line for it, and told too often it gets old: afterwards she leaves it out in so many runs. */
  rest?: number;
}

export type ListName = Exclude<keyof typeof BARKS, 'tricks' | 'firstFlare'>;

/** A moment that has a list of its own. */
export const moment = (list: ListName, weight: Weight, at: number): Moment => ({
  topic: list,
  lines: BARKS[list],
  weight,
  at,
});
