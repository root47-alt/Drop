/** The list of the six open goals. It hangs on the start page, in the pause and in the collection. */
import { t } from './t.ts';

export const GOALS = {
  toDo: t('To do', 'Pendientes'),
  /** The same list under a bill. What you have done in the run that is over no longer counts for a goal that has just moved up. */
  forTheNextRun: t('For your next run', 'Para tu próxima partida'),
  why: t('Each brings something new.', 'Cada uno trae algo nuevo.'),
  count: t('{have} of {need}', '{have} de {need}'),
  /** Under the list: things that were done before they stood on it, see `EACH_RUN`. */
  oneOnItsWay: t(
    'One more thing is on its way. It comes after your next run.',
    'Hay una cosa más en camino. Llega después de tu próxima partida.',
  ),
  moreOnTheirWay: t(
    '{n} more things are on their way. One comes after every run.',
    'Hay {n} cosas más en camino. Llega una después de cada partida.',
  ),
  /** Above such a thing when it has come. */
  doneEarly: t('Done early!', '¡Antes de tiempo!'),
  /** What that means, on the paper about it. */
  beforeItsTurn: t(
    'You did it before it was on your list.',
    'Lo hiciste antes de que estuviera en tu lista.',
  ),
};
