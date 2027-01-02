/** Her and your lamps: she kisses them, she puts them out, and sometimes she is given one. */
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
  FAR_AWAY,
  AMAZED,
  CONTENT,
} from './faces.ts';

/** She has kissed a lamp: it works twice, and goes out if you lose the round. */
export const kiss: Barks = {
  cool: [
    {
      say: t('Mwah.~ That one works for TWO now.', 'Mua.~ Esa ahora trabaja por DOS.'),
      pose: BEAMING,
    },
    {
      say: t(
        "A kiss from Mommy on your lamp. That's the WARRANTY.",
        'Beso de Mami en tu lámpara. Es la GARANTÍA.',
      ),
      pose: STRICT,
    },
    {
      say: t('Lipstick on the glass? Mommy SIGNED it.', '¿Labial en el vidrio? Mami la FIRMÓ.'),
      pose: SMUG,
    },
    {
      say: t("A kiss for the bulb.~ It's only a LOAN.", 'Un beso para el foco.~ Es un PRÉSTAMO.'),
      pose: SMUG,
    },
    {
      say: t("Look, it's BLUSHING. They all do.~", 'Mira, se puso ROJA. Todas se ponen.~'),
      pose: BEAMING,
    },
    { say: t('One kiss each. No PUSHING.~', 'Un beso a cada una. Sin EMPUJAR.~'), pose: STRICT },
    {
      say: t(
        "Mommy LOVES this one.~ Don't tell the OTHERS.",
        'Esta es la consentida de MAMI.~ No les digas a las OTRAS.',
      ),
      pose: SMUG,
    },
    {
      say: t("That one looked cold. Now it's MOMMY'S.~", 'Esa tenía frío. Ahora es de MAMI.~'),
      pose: BEAMING,
    },
    {
      say: t(
        "A goodnight kiss.~ She isn't SLEEPY either.",
        'Besito de buenas noches.~ Ella tampoco tiene SUEÑO.',
      ),
      pose: SMUG,
    },
  ],
  giggly: [
    {
      say: t('Mommy missed. That was the CORD.', 'Mami falló. Ese era el CABLE.'),
      pose: LAUGHING,
    },
    {
      say: t("Hold still, lamp! Mommy's AIMING!", '¡No te muevas, lámpara! ¡Mami está APUNTANDO!'),
      pose: STRICT,
    },
  ],
  dizzy: [
    {
      say: t('I kissed one. Or all of them. They MOVED.', 'Besé una. O todas. Se MOVIERON.'),
      pose: CONTENT,
    },
    {
      write: t(
        "i only kiss the ones i like. it isn't good for them.",
        'solo beso las que me gustan. no les hace bien.',
      ),
      pose: SOFT,
    },
  ],
};

/** You lost the round, and the kissed lamp has gone out. */
export const kissedOut: Barks = {
  always: [
    {
      say: t('It was going to blink ANYWAY.', 'Iba a parpadear de TODOS modos.'),
      pose: BLANK,
    },
    {
      say: t("Shh. It's only resting its GLASS.", 'Shhh. Solo está descansando el VIDRIO.'),
      pose: SMUG,
    },
    {
      say: t(
        'WHO turned that off? Do you think the dark is FREE?',
        '¿QUIÉN apagó eso? ¿Crees que la oscuridad es GRATIS?',
      ),
      pose: STRICT,
    },
    {
      write: t('sorry. it only needs a nap.', 'perdón. solo necesita una siesta.'),
      pose: SOFT,
    },
    {
      say: t(
        'Mommy kissed it goodnight. It took her SERIOUSLY.',
        'Mami le dio el beso de buenas noches. Se lo tomó en SERIO.',
      ),
      pose: SMUG,
    },
    {
      say: t(
        'It FAINTED. Mommy has that effect on lamps.',
        'Se DESMAYÓ. Mami les provoca eso a las lámparas.',
      ),
      pose: BEAMING,
    },
    {
      say: t(
        "That was Mommy's favorite. For a whole ten MINUTES.",
        'Era la favorita de Mami. Desde hace diez MINUTOS.',
      ),
      pose: HURT,
    },
  ],
};

/** You have unscrewed a lamp and given it to her. For this card she tells the truth with everything she has. */
export const gift: Barks = {
  always: [
    {
      write: t(
        'for me? ...all right. you get the truth for this one.',
        '¿para mí? ...bueno. por esta te toca la verdad.',
      ),
      pose: SOFT,
    },
    {
      write: t(
        'nobody gives me lights. i usually take them.',
        'nadie me regala luces. casi siempre me las llevo.',
      ),
      pose: SOFT,
    },
    {
      write: t("it's still warm. thank you.", 'todavía está tibia. gracias.'),
      pose: FAR_AWAY,
    },
    {
      write: t(
        "i'll put it in the tree. so i know which one is mine.",
        'la voy a poner en el árbol. para saber cuál es el mío.',
      ),
      pose: SOFT,
    },
    {
      say: t(
        "For MOMMY? You shouldn't have.~ Give it HERE.",
        '¿Para MAMI? No te hubieras molestado.~ Trae ACÁ.',
      ),
      pose: BEAMING,
    },
    {
      say: t(
        'Fine. ONE honest minute. Nobody write this down.',
        'Bueno. UN minuto honesto. Que nadie lo anote.',
      ),
      pose: SHY,
    },
    {
      say: t('Mommy kissed it first. It was hers ANYWAY.~', 'Mami la besó primero. Ya era SUYA.~'),
      pose: SMUG,
    },
  ],
};

/** One of your lamps has her kiss under glass. She sees it when she sits down. */
export const underGlass: Barks = {
  cool: [
    {
      say: t(
        'You FRAMED it? ...Mommy has dust in her eye.',
        '¿Lo ENMARCASTE? ...A Mami se le metió una BASURITA en el ojo.',
      ),
      pose: AMAZED,
    },
    {
      say: t('A kiss under glass. Mommy is a MUSEUM.~', 'Un beso bajo vidrio. Mami es un MUSEO.~'),
      pose: BEAMING,
    },
  ],
  giggly: [
    {
      say: t(
        "That's my mouth! Under GLASS!~ So where's my NOSE?",
        '¡Esa es mi boca! ¡Bajo VIDRIO!~ ¿Y mi NARIZ?',
      ),
      pose: STARTLED,
    },
  ],
  dizzy: [
    { write: t('nobody ever kept one of those before.', 'nadie había guardado uno de esos.'), pose: SOFT },
  ],
};
