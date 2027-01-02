/** What she says when you use a trick on her. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import type { TrickId } from '../../rules/tricks.ts';
import { SMUG, BEAMING, STRICT, HURT, SHY, STARTLED, BLANK, SOFT, AMAZED, CONTENT } from './faces.ts';

export const tricks: Record<TrickId, Barks> = {
  flashlight: {
    always: [
      {
        say: t("Don't shine it at my cards. Shine it at ME.", 'No alumbres mis cartas. Alúmbrame a MÍ.'),
        pose: HURT,
      },
      {
        say: t("Is that for me? ...Oh. It's for the CARD.", '¿Es para mí? ...Ah. Es para la CARTA.'),
        pose: HURT,
      },
      {
        write: t('i looked at the light. i have no idea what you saw.', 'yo miré la luz. no sé qué viste.'),
        pose: SOFT,
      },
    ],
  },
  photo: {
    always: [
      { say: t('Wait, wait! Was I BLINKING?', '¡Espera! ¿Salí con los ojos CERRADOS?'), pose: STARTLED },
      {
        say: t(
          "Mommy's good side is the left. And the RIGHT.~",
          'El lado bueno de Mami es el izquierdo. Y el DERECHO.~',
        ),
        pose: BEAMING,
      },
    ],
  },
  magnifier: {
    always: [
      { say: t("Not so close. I've got PORES.", 'No tan cerca. Tengo POROS.'), pose: SHY },
      {
        say: t(
          'Are those your eyelashes? They look like BROOMS.',
          '¿Esas son tus pestañas? Parecen ESCOBAS.',
        ),
        pose: STARTLED,
      },
    ],
  },
  sugar: {
    always: [
      {
        say: t("Mommy can't be bribed. ...Is there MORE?", 'A Mami no la soborna nadie. ...¿Hay MÁS?'),
        pose: BLANK,
      },
      {
        say: t(
          "Wonderful. Now there's a SPY in the family.",
          'Qué bonito. Ya tengo una ESPÍA en la familia.',
        ),
        pose: CONTENT,
      },
    ],
  },
  plugs: {
    always: [
      {
        say: t('Pardon? PARDON? Mommy just SAID it.', '¿Perdón? ¿PERDÓN? Si Mami lo acaba de DECIR.'),
        pose: STRICT,
      },
      {
        say: t('Not listening? Mommy also does MIME.', '¿No me oyes? Mami también hace MÍMICA.'),
        pose: SMUG,
      },
    ],
  },
  gloves: {
    always: [
      {
        say: t(
          "Those gloves squeak. I can't hear my own LIES.",
          'Esos guantes rechinan. No oigo ni mis MENTIRAS.',
        ),
        pose: HURT,
      },
      {
        say: t(
          'Are we doing the dishes? Good. Mommy will SUPERVISE.',
          '¿Vamos a lavar los platos? Qué bien. Mami SUPERVISA.',
        ),
        pose: SMUG,
      },
    ],
  },
  letter: {
    always: [
      {
        say: t('You wrote this? For me? By HAND?', '¿Tú escribiste esto? ¿Para mí? ¿A MANO?'),
        pose: { eyes: 'fluster', mouth: 'wobble', ant: 'up', blush: 1 },
      },
      {
        say: t(
          'This word is all BLURRY. Did you cry, or was it SOUP?',
          'Esta palabra está BORROSA. ¿Lloraste o fue SOPA?',
        ),
        pose: SHY,
      },
      {
        write: t(
          "i'm going to read it again at home. twice.",
          'en mi casa la voy a leer otra vez. dos veces.',
        ),
        pose: SOFT,
      },
    ],
  },
  lipstick: {
    always: [
      {
        say: t(
          "Is that Mommy's LIPSTICK? ...Fine. It suits the lamp.",
          '¿Ese es el LABIAL de Mami? ...Bueno. A la lámpara le queda.',
        ),
        pose: HURT,
      },
      { say: t('Stay inside the LINES, sweetie.', 'No te salgas de la RAYA, mi cielo.'), pose: STRICT },
    ],
  },
  cord: {
    always: [
      {
        say: t(
          'Another cord? Mommy is going to TRIP over that.',
          '¿Otro cable? Un día de estos Mami se TROPIEZA.',
        ),
        pose: AMAZED,
      },
      {
        say: t(
          "How many plugs is that? Don't tell the NEIGHBOR.",
          '¿Cuántas cosas conectaste ahí? No le digas al VECINO.',
        ),
        pose: SHY,
      },
    ],
  },
  box: {
    always: [
      { say: t('But I just turned those OFF!', '¡Pero si esas las acabo de APAGAR!'), pose: STARTLED },
      {
        say: t('Do you think light bulbs grow on TREES?', '¿Crees que los focos crecen en los ÁRBOLES?'),
        pose: STRICT,
      },
    ],
  },
  coffee: {
    always: [
      {
        say: t(
          'Coffee? At three in the morning? ...Two SUGARS.',
          '¿Café? ¿A las tres de la mañana? ...Dos de AZÚCAR.',
        ),
        pose: BLANK,
      },
      {
        say: t(
          'One more round? Mommy was already at the WINDOW.',
          '¿Otra ronda? Si Mami ya iba por la VENTANA.',
        ),
        pose: HURT,
      },
    ],
  },
  alarm: {
    always: [
      {
        say: t("I'm up! I'm up! ...What did I MISS?", '¡Ya voy! ¡Ya voy! ...¿De qué me PERDÍ?'),
        pose: STARTLED,
      },
      { say: t("Didn't you just TAKE these?", '¿Esas no te las acababas de LLEVAR?'), pose: BLANK },
    ],
  },
};
