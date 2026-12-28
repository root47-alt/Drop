/** The page about the run of the day: what is special about it, and what its tariff means, in at most three lines. */
import { t } from './t.ts';

export const DAILY = {
  heading: t("Tonight's string", 'Las luces de hoy'),
  forEverybody: t(
    'Everybody starts with the same string and the same cards today.',
    'Hoy todos empiezan con las mismas luces y las mismas cartas.',
  ),
  firstTry: t('Only your first try counts.', 'Solo cuenta tu primer intento.'),
  fullMoon: t('Full moon! The hardest tariff there is.', '¡Luna llena! La tarifa más difícil que hay.'),

  /** On the switch, once the first try is over. */
  forFun: t('Just for fun', 'Por diversión'),
  /** On the switch, while the run of today is still on. */
  goOn: t('Play on', 'Seguir'),
  stillRunning: t('Your first try is still on: night {n}.', 'Tu primer intento sigue en curso: noche {n}.'),
  /** Before the first try is ended by hand: in the pause, and by another run. */
  thisOneCounts: t('This is the try that counts today.', 'Este es el intento que cuenta hoy.'),
  newRunEndsIt: t(
    'A new run ends it, and this is the try that counts today.',
    'Una partida nueva la termina, y este es el intento que cuenta hoy.',
  ),
  yourTry: t('Your first try', 'Tu primer intento'),
  won: t('Won!', '¡Ganada!'),
  night: t('Night {n}', 'Noche {n}'),
  atOnce: t('{watts} at once', '{watts} de una vez'),
  aNewOne: t('A new one comes at midnight.', 'A medianoche llega otra.'),
  inARow: t('{n} days in a row', '{n} días seguidos'),

  /** What she says when the page opens. */
  sheSays: t(
    'Everybody gets the same cards. Mommy only looks at YOURS.~',
    'Todos reciben las mismas cartas. Mami solo mira las TUYAS.~',
  ),
};

/** What two tariffs bring together. Every other line about them comes from TARIFFS. */
export const TARIFFS_TOGETHER = {
  twoRulesOnTheLast: t(
    'House rules from the second night on, two on the last.',
    'Reglas de la casa desde la segunda noche, dos en la última.',
  ),
  noFreeCard: t(
    'No card is free, and if she stays awake, she takes two lamps.',
    'Ninguna carta es gratis, y si sigue despierta, se lleva dos lámparas.',
  ),
  noFuse: t(
    'No card is free, and you have no spare fuse.',
    'Ninguna carta es gratis y no tienes fusible de repuesto.',
  ),
};
