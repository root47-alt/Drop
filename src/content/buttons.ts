/** Words that stand on more than one page: on buttons, below switches and on the caps of keys. */
import { t } from './t.ts';

export const BUTTONS = {
  /** In the corner of the picture: the pause, and the way out of a scene. */
  menu: t('Menu', 'Menú'),
  skip: t('Skip', 'Saltar'),
  options: t('Options', 'Opciones'),
  back: t('Back', 'Volver'),
  /** On the last page of something that explains. */
  gotIt: t('Got it!', '¡Ya entendí!'),
};

/** Below a switch. */
export const SWITCH = {
  on: t('on', 'sí'),
  off: t('off', 'no'),
};

/** The names of keys that have a name. */
export const KEYS = {
  enter: t('Enter', 'Enter'),
  space: t('Space', 'Espacio'),
  backspace: t('Backspace', 'Retroceso'),
};
