/** "Just cards": a run without scenes, without an ending and without a last night. What it says stands on white paper, so it is true. */
import { t } from './t.ts';

export const JUST_CARDS = {
  /** The two tags above the strings. */
  week: t('Seven nights', 'Siete noches'),
  name: t('Just cards', 'Solo cartas'),
  what: t(
    'From night one on, but without scenes, endings and a last night. She comes back until she wins.',
    'Desde la noche uno, pero sin escenas, sin finales y sin última noche. Ella vuelve hasta que gane.',
  ),
  /** The other tag, when somebody comes back to it. */
  whatTheWeekIs: t(
    'Seven nights, and then you have won. How you play decides how it ends.',
    'Siete noches, y entonces ganaste. Como juegues, así termina.',
  ),
  opens: t('Opens when you win all seven nights.', 'Se abre cuando ganes las siete noches.'),
  /** After the first week that was won. */
  isOpen: t('New way to play', 'Nuevo modo de juego'),

  /** On the card of a night from which on the lights are enough for something bigger (rules/ranks.ts). Its name follows. */
  tonight: t('From tonight on you light up', 'Desde esta noche iluminas'),
  /** On the bill. Then a stamp says what: see rules/ranks.ts. */
  litUp: t('You lit up', 'Iluminaste'),
  farthest: t('Farthest night', 'Noche más lejana'),
  next: t('From night {n} on you light up:', 'Desde la noche {n} iluminas:'),
  nothingBigger: t('There is nothing bigger.', 'No hay nada más grande.'),

  /** The first time that you choose it. */
  say: t('No stories? And Mommy had such good GOSSIP.~', '¿Sin historias? Y Mami traía un buen CHISME.~'),
};
