/** What she says when a run is over: she has won, or she has slept through her own defeat. */
import type { Bark } from './types.ts';
import { t } from './t.ts';
import { BEAMING, BLANK, HURT, LAUGHING, SHY, SMUG, SOFT, STARTLED } from './barks/faces.ts';

/** The lights are out. She stands in the dark with your lamps, and could not be happier. */
export const SHE_WON: readonly Bark[] = [
  {
    say: t(
      'Mommy won the whole week. Mommy would like a CAKE.',
      'Mami ganó la semana entera. Mami quiere un PASTEL.',
    ),
    pose: BEAMING,
  },
  {
    say: t(
      'You played beautifully, sweetie.~ Mommy played BETTER.',
      'Jugaste precioso, mi cielo.~ Mami jugó MEJOR.',
    ),
    pose: SMUG,
  },
  {
    say: t("Chin up, lampy. It's only DARK.", 'Arriba esa cara, lamparita. Solo está OSCURO.'),
    pose: BEAMING,
  },
  {
    say: t('Mommy left you one light. The one in the FRIDGE.', 'Mami te dejó una luz. La del REFRIGERADOR.'),
    pose: SMUG,
  },
  {
    say: t(
      "Again? NOW? ...Mommy thought you'd never ask.~",
      '¿Otra vez? ¿YA? ...Mami pensó que nunca se lo ibas a pedir.~',
    ),
    pose: STARTLED,
  },
  {
    say: t("Mommy isn't gloating. This is her WALKING face.", 'Mami no presume. Es su cara de CAMINAR.'),
    pose: SMUG,
  },
  {
    say: t(
      'Your lamps live with Mommy now.~ They have a VIEW.',
      'Tus lámparas ahora viven con Mami.~ Tienen VISTA.',
    ),
    pose: BEAMING,
  },
  {
    say: t(
      'Practice, sweetie. Mommy practices on FRIDGES.',
      'Practica, mi cielo. Mami practica con REFRIGERADORES.',
    ),
    pose: LAUGHING,
  },
  {
    write: t(
      'the window stays open a little. just saying.',
      'la ventana se queda entreabierta. nada más digo.',
    ),
    pose: SOFT,
  },
  {
    say: t(
      'You can keep the DARK, sweetie.~ Mommy has plenty.',
      'Quédate con lo OSCURO, mi cielo.~ A Mami le sobra.',
    ),
    pose: SMUG,
  },
  {
    write: t("it's dark now. sleep. i'll get the curtain.", 'ya está oscuro. duerme. yo cierro la cortina.'),
    pose: SOFT,
  },
  {
    write: t(
      'you lost. it was a good game, though. i only write true things.',
      'perdiste. pero fue una buena partida. yo solo escribo cosas ciertas.',
    ),
    pose: SOFT,
  },
  {
    write: t(
      "i'll be at the window tomorrow. you know how it goes.",
      'mañana voy a estar en la ventana. ya sabes cómo es.',
    ),
    pose: SOFT,
  },
];

/** She has won, and it was close: her head was more than three quarters full. */
export const SHE_JUST_WON: readonly Bark[] = [
  {
    say: t('Mommy saw two of you.~ BOTH lost.', 'Mami te veía doble.~ Y ganó DOS veces.'),
    pose: LAUGHING,
  },
  {
    say: t(
      'Mommy was never in danger. Ask her KNEES.',
      'Mami nunca estuvo en peligro. Pregúntale a sus RODILLAS.',
    ),
    pose: SHY,
  },
  {
    write: t(
      "it was close. i'm holding on to the table. don't tell my mouth.",
      'estuvo cerca. me estoy agarrando de la mesa. no le digas a mi boca.',
    ),
    pose: SOFT,
  },
];

/** She wakes up, and you have won. */
export const SHE_WAKES_UP: readonly Bark[] = [
  {
    say: t("I wasn't asleep. I was checking the TABLE.", 'No dormía. Revisaba la MESA.'),
    pose: STARTLED,
  },
  {
    say: t('Who put a CARD on my cheek?', '¿Quién me puso una CARTA en el cachete?'),
    pose: HURT,
  },
  {
    say: t("Did I win? ...Don't tell me. Tell the LAMP.", '¿Gané? ...No me digas. Dile a la LÁMPARA.'),
    pose: SHY,
  },
  {
    say: t("What did I say? I didn't say anything. What did I SAY?", '¿Qué dije? No dije nada. ¿Qué DIJE?'),
    pose: STARTLED,
  },
  {
    say: t('That table is terrible. Same time TONIGHT?', 'Esa mesa es pésima. ¿Hoy a la misma HORA?'),
    pose: HURT,
  },
  {
    write: t("best sleep i've had since the tree.", 'no dormía así desde el árbol.'),
    pose: SOFT,
  },
  {
    write: t(
      'you turned the lamp away from my eyes. i noticed.',
      'giraste la lámpara para que no me diera en los ojos. me di cuenta.',
    ),
    pose: SOFT,
  },
];

/** She wakes up, and you have won with this tariff. The first tariff stands first. */
export const WON_WITH_TARIFF: readonly Bark[] = [
  {
    say: t(
      "That was beginner's light. Everybody gets ONE.",
      'Fue luz de principiante. A todos les toca UNA.',
    ),
    pose: HURT,
  },
  {
    say: t(
      "Who wrote those house rules? They're all about ME!",
      '¿Quién escribió esas reglas? ¡Todas son sobre MÍ!',
    ),
    pose: STARTLED,
  },
  {
    say: t(
      'One round less! I had PLANS for that round.',
      '¡Una ronda menos! Yo tenía PLANES para esa ronda.',
    ),
    pose: HURT,
  },
  {
    say: t(
      'Look how much dust I SAVED this week! ...Wait. I LOST?',
      '¡Mira cuánto polvo me AHORRÉ esta semana! ...Espera. ¿PERDÍ?',
    ),
    pose: STARTLED,
  },
  {
    say: t(
      'I brought a BAG for your lamps. I needed a PILLOW.',
      'Traje una BOLSA para tus lámparas. Me hacía falta una ALMOHADA.',
    ),
    pose: STARTLED,
  },
  {
    say: t(
      "Not even the first card was free. And who's on the TABLE? Me.",
      'Ni la primera carta era gratis. ¿Y quién acabó en la MESA? Yo.',
    ),
    pose: SHY,
  },
  {
    say: t('I made more room in my head. You FURNISHED it.', 'Hice más espacio en mi cabeza. Lo AMUEBLASTE.'),
    pose: BLANK,
  },
  {
    say: t(
      'I told all four of me to keep QUIET. One of us is a SNITCH.',
      'Les dije a las cuatro: SILENCIO. Una me salió CHISMOSA.',
    ),
    pose: STARTLED,
  },
];
