/** The page about the run of the day: what is special about it, and what its tariff means, in at most three lines. */
import { t } from './t.ts';

export const DAILY = {
  heading: t("Tonight's string", 'Las luces de hoy'),
  forEverybody: t(
    'Everybody starts with the same string and the same cards today.',
    'Hoy todos empiezan con las mismas luces y las mismas cartas.',
  ),
  firstTry: t('Only your first try counts.', 'Solo cuenta tu primer intento.'),
  /** Beside the number of the tariff, in the same row: on such a day the paper is full. */
  fullMoon: t('Full moon! The hardest one.', '¡Luna llena! La más difícil.'),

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

/** What several tariffs bring together, as short as it can be said. Every other line about them comes from TARIFFS. */
export const TARIFFS_TOGETHER = {
  lessEveryNight: t(
    'One round less every night, and 1 dust less when you win it.',
    'Una ronda menos cada noche, y 1 de polvo menos si la ganas.',
  ),
  lessWonOrLost: t(
    'One round less every night. If you win it, 1 dust less. If not, she takes two lamps.',
    'Una ronda menos cada noche. Si la ganas, 1 de polvo menos. Si no, se lleva dos lámparas.',
  ),
  noFreeCard: t(
    'No free card, and one round less every night. If you win it, 1 dust less. If not, she takes two lamps.',
    'Sin carta gratis, y una ronda menos cada noche. Si la ganas, 1 de polvo menos. Si no, se lleva dos lámparas.',
  ),
  onePart: t(
    'Only one part points at a word. On the last night she can take 1.5 times as much.',
    'Solo una parte señala una palabra. La última noche aguanta 1.5 veces lo normal.',
  ),
};
