/** The pause at the card table, and the way to end a night that cannot be won any more. */
import { t } from './t.ts';

export const PAUSE_MENU = {
  title: t('Pause', 'Pausa'),
  /** Under it, and one can hear that it is true. */
  holdingHerBreath: t('She is holding her breath.', 'Ella aguanta la respiración.'),
  backToTitle: t('Back to title', 'Volver al inicio'),
  callItANight: t('Let her win tonight', 'Hoy que gane ella'),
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
  /** The same without one. */
  costsTheRun: t(
    'You have no spare fuse, so this run is over then.',
    'No te queda ningún fusible: ahí se acaba la partida.',
  ),
};
