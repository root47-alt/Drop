/** What she says when you use a trick on her. One line for each of them. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import type { TrickId } from '../../rules/tricks.ts';
import { AMAZED, BLANK, HURT, SHY, STARTLED, STRICT } from './faces.ts';

export const tricks: Record<TrickId, Barks> = {
  flashlight: {
    always: [
      {
        say: t("Don't shine it at my cards. Shine it at ME.", 'No alumbres mis cartas. Alúmbrame a MÍ.'),
        pose: HURT,
      },
    ],
  },
  photo: {
    always: [
      { say: t('Wait, wait! Was I BLINKING?', '¡Espera! ¿Salí con los ojos CERRADOS?'), pose: STARTLED },
    ],
  },
  magnifier: {
    always: [{ say: t("Not so close. I've got PORES.", 'No tan cerca. Tengo POROS.'), pose: SHY }],
  },
  sugar: {
    always: [{ say: t("That's a bribe. ...Is there MORE?", 'Eso es un soborno. ...¿Hay MÁS?'), pose: BLANK }],
  },
  plugs: {
    always: [
      {
        say: t('Pardon? PARDON? Mommy just SAID it.', '¿Perdón? ¿PERDÓN? Si Mami lo acaba de DECIR.'),
        pose: STRICT,
      },
    ],
  },
  gloves: {
    always: [{ say: t('Rubber gloves. How... PRACTICAL.', 'Guantes de goma. Qué... PRÁCTICO.'), pose: HURT }],
  },
  letter: {
    always: [
      {
        say: t('You wrote this? For me? By HAND?', '¿Tú escribiste esto? ¿Para mí? ¿A MANO?'),
        pose: { eyes: 'fluster', mouth: 'wobble', ant: 'up', blush: 1 },
      },
    ],
  },
  lipstick: {
    always: [
      {
        say: t(
          "That's MY lipstick. ...Fine. It suits the lamp.",
          'Ese labial es MÍO. ...Bueno. A la lámpara le queda.',
        ),
        pose: HURT,
      },
    ],
  },
  cord: {
    always: [
      {
        say: t('A longer cord? So it can reach ME?', '¿Un cable más largo? ¿Para que llegue hasta MÍ?'),
        pose: AMAZED,
      },
    ],
  },
  box: {
    always: [
      { say: t('But I just turned those OFF!', '¡Pero si esas las acabo de APAGAR!'), pose: STARTLED },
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
    ],
  },
  alarm: {
    always: [
      {
        say: t("I'm up! I'm up! ...What did I MISS?", '¡Ya voy! ¡Ya voy! ...¿De qué me PERDÍ?'),
        pose: STARTLED,
      },
    ],
  },
};
