/** What she says when light goes to her head. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import {
  SMUG,
  BEAMING,
  LAUGHING,
  STRICT,
  HURT,
  SHY,
  STARTLED,
  BLANK,
  SOFT,
  AMAZED,
  CONTENT,
} from './faces.ts';

/** Hardly any light. She has had more of it from a soup. */
export const littleLight: Barks = {
  cool: [
    {
      say: t('Did you do something? Mommy felt a DRAFT.', '¿Hiciste algo? Mami sintió una CORRIENTE.'),
      pose: SMUG,
    },
    {
      say: t('Mommy has seen more light in a SOUP.', 'Mami ha visto más luz en una SOPA.'),
      pose: BLANK,
    },
    {
      say: t("That was a snack. Where's the LIGHT?", 'Eso fue un bocadito. ¿Y la LUZ?'),
      pose: HURT,
    },
    {
      say: t('A whole WATT? All for MOMMY?', '¿Un WATT entero? ¿Todo para MAMI?'),
      pose: SMUG,
    },
    {
      say: t("Mommy isn't dizzy. Mommy's barely WARM.", 'Mami no está mareada. Está apenas TIBIA.'),
      pose: STRICT,
    },
    {
      say: t('That tickled. Now the other EAR.', 'Me dio cosquillas. Ahora la otra OREJA.'),
      pose: LAUGHING,
    },
    { say: t('That was a firefly with a COUGH.', 'Esa era una luciérnaga con TOS.'), pose: BLANK },
  ],
  giggly: [
    {
      say: t('Keep the CHANGE, sweetie.~', 'Quédate con el CAMBIO, mi cielo.~'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      say: t(
        "Just a little one won't... what were we DOING?",
        'Una chiquita no hace... ¿qué estábamos HACIENDO?',
      ),
      pose: AMAZED,
    },
  ],
};

export const goodLight: Barks = {
  cool: [
    {
      say: t("There's always room for DESSERT.~", 'Para el postre siempre hay LUGAR.~'),
      pose: BEAMING,
    },
    {
      say: t('Ooh. That one had STAIRS in it.', 'Uy. Esa traía ESCALERAS.'),
      pose: STARTLED,
    },
    {
      say: t('Who turned on my CHEEKS?', '¿Quién me prendió los CACHETES?'),
      pose: STARTLED,
    },
    {
      say: t("I'm fine. I'm just sitting very FAST.", 'Estoy bien. Solo estoy sentada muy RÁPIDO.'),
      pose: BLANK,
    },
    {
      say: t('That went straight to my KNEES.', 'Esa se me fue directo a las RODILLAS.'),
      pose: AMAZED,
    },
    {
      say: t("Mommy's fine. Who put a SECOND you there?", 'Mami está bien. ¿Quién te puso DOS veces?'),
      pose: STARTLED,
    },
    { say: t('Is this what LUNCH feels like?', '¿Así se siente un ALMUERZO?'), pose: STARTLED },
  ],
  giggly: [
    {
      say: t('Everything has a little HAT now.', 'Ahora todo trae SOMBRERITO.'),
      pose: LAUGHING,
    },
    {
      say: t('Is it getting bright in here, or is it ME?~', '¿Hay mucha luz aquí o soy YO?~'),
      pose: BEAMING,
    },
    {
      say: t(
        "Hehe. 'Watt.' ...Say it. It's a funny WORD.",
        'Jiji. "Watt." ...Dilo. Es una palabra CHISTOSA.',
      ),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      say: t('I can hear YELLOW.', 'Estoy oyendo el AMARILLO.'),
      pose: AMAZED,
    },
    {
      say: t("You're so nice. Both of you. And the TABLE.", 'Qué gente tan linda. Los dos. Y la MESA.'),
      pose: CONTENT,
    },
  ],
};

/** More than half of what she can take, in one go. */
export const muchLight: Barks = {
  cool: [
    {
      say: t('Never talk with your HEAD full.', 'Con la CABEZA llena no se habla.'),
      pose: STARTLED,
    },
    {
      say: t("Mommy didn't even CHEW that.", 'Mami ni siquiera lo MASTICÓ.'),
      pose: STARTLED,
    },
    {
      say: t('Did anybody get the number of that LIGHT?', '¿Alguien le vio las PLACAS a esa luz?'),
      pose: AMAZED,
    },
    {
      say: t("Hello, CEILING.~ I've heard so much about you.", 'Hola, TECHO.~ Me han hablado mucho de ti.'),
      pose: AMAZED,
    },
    {
      say: t("I'm fine! I'm fine! Where are my FEET?", '¡Estoy bien! ¡Estoy bien! ¿Y mis PIES?'),
      pose: STARTLED,
    },
    { say: t('Who wound me UP?', '¿Quién me dio CUERDA?'), pose: STARTLED },
  ],
  giggly: [
    {
      say: t("I know everything now. ...It's GONE.", 'Ahora lo sé todo. ...Ya se me FUE.'),
      pose: AMAZED,
    },
    {
      say: t('Count my fingers for me. I got NINETEEN.', 'Cuéntame los dedos. A mí me salen DIECINUEVE.'),
      pose: AMAZED,
    },
  ],
  dizzy: [
    {
      say: t('I can see my thoughts. One of them is TOAST.', 'Veo mis pensamientos. Uno es pan TOSTADO.'),
      pose: AMAZED,
    },
    {
      say: t('This is my stop. ...No. This is my CHAIR.', 'Aquí me bajo. ...No. Esta es mi SILLA.'),
      pose: CONTENT,
    },
    {
      write: t('still here. hold the table for me.', 'aquí sigo. sujétame la mesa.'),
      pose: SOFT,
    },
    { say: t("Don't move the room. I'm USING it.", 'No muevan el cuarto. Lo estoy USANDO.'), pose: AMAZED },
  ],
};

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
  ],
  giggly: [
    {
      say: t('You emptied me like a FRIDGE.', 'Me vaciaste como REFRIGERADOR.'),
      pose: LAUGHING,
    },
    { say: t('Where did everybody GO?', '¿A dónde se fueron TODAS?'), pose: AMAZED },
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
  ],
};
