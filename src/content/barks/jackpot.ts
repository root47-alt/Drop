/** You have taken every picture out of her hands. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { LAUGHING, STRICT, HURT, SHY, STARTLED, BLANK, SOFT, AMAZED, CONTENT } from './faces.ts';

/** You have taken every picture out of her hands. */
export const jackpot: Barks = {
  cool: [
    {
      say: t('All of them? Leave me a SOUVENIR.', '¿Todas? Déjame un RECUERDO.'),
      pose: STARTLED,
    },
    {
      say: t('My hands are empty. I look like a VISITOR.', 'Tengo las manos vacías. Parezco VISITA.'),
      pose: HURT,
    },
    {
      say: t(
        'Those were all my cards. What do I hold now, your HAND?',
        'Eran todas mis cartas. ¿Y ahora qué agarro? ¿Tu MANO?',
      ),
      pose: STARTLED,
    },
    { say: t("There's one card left. Nobody WANTS it.", 'Queda una carta. Nadie la QUIERE.'), pose: HURT },
    {
      say: t('You cleaned me out. Do the WINDOWS next.', 'Me dejaste limpia. Ahora siguen los VIDRIOS.'),
      pose: STRICT,
    },
    { say: t('Every single one? I had PLANS for those.', '¿Todas? Yo tenía PLANES para esas.'), pose: SHY },
    { say: t('Somebody finished the whole CAKE.', 'Alguien se acabó todo el PASTEL.'), pose: BLANK },
    {
      say: t('Take the TABLE, too. Why stop now?', 'Llévate también la MESA. ¿Para qué parar?'),
      pose: STRICT,
    },
    { say: t("I've been ROBBED. Very politely.", 'Me ROBARON. Con mucha educación.'), pose: BLANK },
  ],
  giggly: [
    {
      say: t('You emptied me like a FRIDGE.', 'Me vaciaste como REFRIGERADOR.'),
      pose: LAUGHING,
    },
    { say: t('Where did everybody GO?', '¿A dónde se fueron TODAS?'), pose: AMAZED },
    {
      say: t(
        'All I have left are my MANNERS. ...Not even those.',
        'Ya solo me quedan los MODALES. ...Ni esos.',
      ),
      pose: LAUGHING,
    },
    { say: t("Look! Now it's all TABLE!", '¡Mira! ¡Ahora todo es MESA!'), pose: AMAZED },
  ],
  dizzy: [
    {
      say: t('All gone!~ Do it AGAIN!', '¡Ya no hay!~ ¡OTRA vez!'),
      pose: CONTENT,
    },
    {
      write: t("you took them all. it's lighter now.", 'te las llevaste todas. ahora pesa menos.'),
      pose: SOFT,
    },
    { say: t("Did we win? Who's the OTHER one?", '¿Ganamos? ¿Quién es la OTRA?'), pose: CONTENT },
    {
      say: t('Everything twice! Are there two of YOU, too?', '¡Todo doble! ¿De ti también hay DOS?'),
      pose: AMAZED,
    },
    {
      say: t('So this is what EMPTY feels like. Roomy.', 'Así que así se siente estar VACÍA. Qué amplio.'),
      pose: AMAZED,
    },
    {
      write: t(
        'you took everything i had. i still had fun.',
        'te llevaste todo lo que tenía. y aun así me divertí.',
      ),
      pose: SOFT,
    },
  ],
};
