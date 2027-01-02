/** What she says when light goes to her head. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, LAUGHING, STRICT, HURT, STARTLED, BLANK, SOFT, AMAZED, CONTENT } from './faces.ts';

/** Hardly any light. She has had more of it from a soup. */
export const littleLight: Barks = {
  cool: [
    {
      say: t(
        'Who opened the window? Mommy felt a DRAFT.',
        '¿Quién abrió la ventana? Mami sintió una CORRIENTE.',
      ),
      pose: SMUG,
    },
    {
      say: t('Mommy has seen more light in a SOUP.', 'Mami ha visto más luz en una SOPA.'),
      pose: BLANK,
    },
    {
      say: t("That was a snack. Where's the LIGHT?", 'Esa fue la probadita. ¿Y la LUZ?'),
      pose: HURT,
    },
    {
      say: t('A whole WATT? All for MOMMY?', '¿Un WATT entero? ¿Todo para MAMI?'),
      pose: SMUG,
    },
    {
      say: t("Dizzy? That didn't even move Mommy's HAIR.", '¿Mareada? Con eso Mami ni se DESPEINA.'),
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
      say: t('That was cute. Was it a light or a FRECKLE?', 'Qué linda. ¿Era una luz o una PECA?'),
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
      say: t('My face is WARM. Where do I turn it OFF?', 'Tengo la cara TIBIA. ¿Dónde se APAGA?'),
      pose: STARTLED,
    },
    {
      say: t("I'm fine. I'm just sitting very FAST.", 'Estoy bien. Solo estoy sentada muy RÁPIDO.'),
      pose: BLANK,
    },
    {
      say: t('That went straight to my ANTENNAE.', 'Esa se me fue directo a las ANTENAS.'),
      pose: AMAZED,
    },
    {
      say: t(
        "Mommy's fine. The CHAIR is worried, though.",
        'Mami está bien. La que se preocupa es la SILLA.',
      ),
      pose: STARTLED,
    },
    { say: t('Is this what LUNCH feels like?', '¿Así se siente un ALMUERZO?'), pose: STARTLED },
  ],
  giggly: [
    {
      say: t('Everything has a MUSTACHE now.', 'Ahora todo trae BIGOTE.'),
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
      say: t('So bright! Even my ears are SQUINTING.', 'Con tanta luz entrecerré hasta los OÍDOS.'),
      pose: AMAZED,
    },
    {
      say: t("You're so nice. So is the CHAIR. So is the TABLE.", 'Qué linda gente. Tú. La SILLA. La MESA.'),
      pose: CONTENT,
    },
  ],
};

/** More than half of what she can take, in one go. After that she is dizzy, however clear she was before. */
export const muchLight: Barks = {
  always: [
    { say: t('Never talk with your HEAD full.', 'Con la CABEZA llena no se habla.'), pose: AMAZED },
    {
      say: t("That wasn't a bite. That was a BUFFET.", 'Eso no fue un bocado. Fue un BUFFET.'),
      pose: AMAZED,
    },
    {
      say: t('Did anybody get the number of that LIGHT?', '¿Alguien le vio las PLACAS a esa luz?'),
      pose: AMAZED,
    },
    {
      say: t("Hello, CEILING.~ I've heard so much about you.", 'Hola, TECHO.~ Me han hablado mucho de ti.'),
      pose: CONTENT,
    },
    {
      say: t("I'm fine! I'm fine! Where are my FEET?", '¡Estoy bien! ¡Estoy bien! ¿Y mis PIES?'),
      pose: AMAZED,
    },
    { say: t('Who wound me UP?', '¿Quién me dio CUERDA?'), pose: AMAZED },
    { say: t("I know everything now. ...It's GONE.", 'Ahora lo sé todo. ...Ya se me FUE.'), pose: AMAZED },
    {
      say: t('Count my fingers for me. I got NINETEEN.', 'Cuéntame los dedos. A mí me salen DIECINUEVE.'),
      pose: AMAZED,
    },
    {
      say: t('I can see my thoughts. One of them is TOAST.', 'Veo mis pensamientos. Uno es pan TOSTADO.'),
      pose: AMAZED,
    },
    {
      say: t('This is my stop. ...No. This is my CHAIR.', 'Aquí me bajo. ...No. Esta es mi SILLA.'),
      pose: CONTENT,
    },
    { write: t('still here. hold the table for me.', 'aquí sigo. sujétame la mesa.'), pose: SOFT },
    { say: t("Don't move the room. I'm USING it.", 'No muevan el cuarto. Lo estoy USANDO.'), pose: AMAZED },
  ],
};
