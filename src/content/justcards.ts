/** "Just cards": a run without scenes, without an ending and without a last night. What it says stands on white paper, so it is true. */
import type { T } from '../engine/i18n.ts';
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

  /** Below the stamp, when the seventh night is won: everywhere else that is the end, and here she goes straight on. */
  itCounts: t('That counts. And tomorrow she comes back.', 'Eso cuenta. Y mañana ella vuelve.'),

  /** On the card of a night from which on the lights are enough for something bigger (rules/ranks.ts). Its name follows. */
  tonight: t('From tonight on you light up', 'Desde esta noche iluminas'),
  /** On the bill. Then a stamp says what: see rules/ranks.ts. */
  litUp: t('You lit up', 'Iluminaste'),
  farthest: t('Farthest night', 'Noche más lejana'),
  next: t('From night {n} on your light reaches:', 'Desde la noche {n} tu luz llega hasta:'),
  nothingBigger: t('There is nothing bigger.', 'No hay nada más grande.'),

  /** The first time that you choose it. */
  say: t('No stories? And Mommy had such good GOSSIP.~', '¿Sin historias? Y Mami traía un buen CHISME.~'),
};

/**
 * How she says hello to somebody who wants nothing but the cards. Her other greetings are about her day, and without the
 * lines on the card of the night nobody would understand them.
 */
export const GREETINGS: readonly T[] = [
  t('Same table, same chair, NEW lies.~', 'La misma mesa, la misma silla, mentiras NUEVAS.~'),
  t(
    'Not a word tonight, sweetie.~ Mommy PROMISED. Starting now.',
    'Hoy ni una palabra, mi cielo.~ Mami lo PROMETIÓ. Desde ya.',
  ),
  t(
    "One of these bites, sweetie.~ Mommy won't say WHICH.",
    'Una de estas muerde, mi cielo.~ Mami no dice CUÁL.',
  ),
  t("Deal, point, win.~ That's the whole PLAN.", 'Repartir, señalar, ganar.~ Ese es todo el PLAN.'),
  t('Mommy shuffled all day.~ Ask her WRISTS.', 'Mami barajó todo el día.~ Pregúntales a sus MUÑECAS.'),
  t('Brighter tonight? Mommy ate her CARROTS.', '¿Más luz hoy? Mami se comió sus ZANAHORIAS.'),
  t('Mommy counted your lamps. One of them WINKED.~', 'Mami contó tus lámparas. Una le GUIÑÓ.~'),
  t(
    'No rush. Mommy has ALL night.~ You have till dawn.',
    'Sin prisa. Mami tiene TODA la noche.~ Tú, hasta que amanezca.',
  ),
  t('Fresh lies today! Still WARM.~', '¡Hoy hay mentiras frescas! Recién HECHAS.~'),
  t(
    "Mommy feels lucky.~ That's usually a BAD sign.",
    'Mami anda con suerte.~ Eso casi siempre es MALA señal.',
  ),
  t(
    'If you win this one, Mommy wants a REMATCH. In advance.',
    'Si ganas esta, Mami quiere la REVANCHA. Por adelantado.',
  ),
  t(
    'Sit up straight, sweetie.~ The cards can SEE you.',
    'Endereza la espalda, mi cielo.~ Las cartas te VEN.',
  ),
  t('Mommy practiced her poker face.~ Which one WAS it?', 'Mami ensayó la cara de póker.~ ¿Cuál ERA?'),
  t('Did it just get brighter? Or are you SMILING?~', '¿Hay más luz? ¿O es que estás SONRIENDO?~'),
  t("One more night. That's what Mommy said YESTERDAY.~", 'Una noche más. Eso dijo Mami AYER.~'),
  t("Mommy isn't here to talk. Mommy is here to CHEAT.~", 'Mami no vino a platicar. Vino a hacer TRAMPA.~'),
  t('Lights on, cards out, chin UP.~', 'Luces, cartas y la frente en ALTO.~'),
  t(
    'You again! GOOD. I was winning against the CHAIR.',
    '¡Otra vez tú! QUÉ BIEN. Le iba ganando a la SILLA.',
  ),
];
