/** A list on the sheet of the pause: what this run could still bring. */
import type { Game } from '../../game.ts';
import { goalsOf } from '../../rules/goals.ts';
import type { Run } from '../../rules/model.ts';
import { goalList } from '../frame/goallist.ts';

/** What is done stays on it until the run is over. */
export const toDoList = (g: Game, run: Run): HTMLElement | null => goalList(g, goalsOf(g.data.profile, run));
