/** The list of the six open goals. It hangs on the start page, in the pause and in the collection. */
import { t } from './t.ts';

export const GOALS = {
  toDo: t('To do', 'Pendientes'),
  /** The same list under a bill. What you have done in the run that is over no longer counts for a goal that has just moved up. */
  forTheNextRun: t('For your next run', 'Para tu próxima partida'),
  why: t('Each brings something new.', 'Cada uno trae algo nuevo.'),
  count: t('{have} of {need}', '{have} de {need}'),
};
