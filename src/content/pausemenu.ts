/** Words of the pause that are new: ending a night that cannot be won any more. */
import { t } from './t.ts';

export const PAUSE_MENU = {
  callItANight: t('Call it a night', 'Hasta aquí por hoy'),
  endThisNight: t('End this night? She wins it.', '¿Terminar esta noche? La gana ella.'),
  endIt: t('End the night', 'Terminarla'),
  playOn: t('Play on', 'Seguir jugando'),
  /** What it costs, by the number of lamps that she takes home. */
  costs: {
    0: t('It costs your spare fuse.', 'Te cuesta el fusible de repuesto.'),
    1: t(
      'It costs your spare fuse, and she takes a lamp home.',
      'Te cuesta el fusible de repuesto, y ella se lleva una lámpara.',
    ),
    2: t(
      'It costs your spare fuse, and she takes two lamps home.',
      'Te cuesta el fusible de repuesto, y ella se lleva dos lámparas.',
    ),
  },
};
