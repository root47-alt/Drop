/** How she comes in, and how it ends. Two ways lead past it: a run with just cards, and a switch in the options. */
import type { Run } from '../rules/model.ts';
import type { Settings } from '../savefile.ts';

export const wantsScenes = ({ justCards }: Pick<Run, 'justCards'>, { scenes }: Settings): boolean =>
  !justCards && scenes;
