/** You hold the Blackout and say a word to her. It works, or it does not. */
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

/** You said the word that makes her take the Blackout back. */
export const rightWord: Barks = {
  cool: [
    {
      say: t('My hand is not a HOTEL!', '¡Mi mano no es un HOTEL!'),
      pose: STRICT,
    },
    {
      say: t('That was the word? I thought you COUGHED.', '¿Esa era la palabra? Pensé que era TOS.'),
      pose: STARTLED,
    },
    {
      say: t("Fine. Give it here. ...Now it's COLD.", 'Bueno. Dámela. ...Ya se puso FRÍA.'),
      pose: HURT,
    },
    {
      say: t("You can't just SAY things at me!", '¡No puedes andar DICIÉNDOME cosas!'),
      pose: STARTLED,
    },
    {
      say: t(
        'Who gave you that word? It was in my DRAWER.',
        '¿Quién te dio esa palabra? Estaba en mi CAJÓN.',
      ),
      pose: STRICT,
    },
    {
      say: t("Fine! But I'm not CARRYING it home.", '¡Bueno! Pero yo no la CARGO hasta la casa.'),
      pose: HURT,
    },
  ],
  giggly: [
    {
      say: t("You said it so nicely. I'd have taken TWO.", 'Lo dijiste tan bonito. Me llevaba DOS.'),
      pose: SHY,
    },
  ],
  dizzy: [
    {
      say: t('Oh! A card! For ME?', '¡Ay! ¡Una carta! ¿Para MÍ?'),
      pose: AMAZED,
    },
    {
      write: t('i like it when you say that.', 'me gusta cuando dices eso.'),
      pose: SOFT,
    },
  ],
};

export const wrongWord: Barks = {
  cool: [
    {
      say: t('The magic word? That was a VEGETABLE.', '¿La palabra mágica? Eso era una VERDURA.'),
      pose: LAUGHING,
    },
    {
      say: t('Louder, sweetie.~ And DIFFERENT.', 'Más fuerte, mi cielo.~ Y DISTINTO.'),
      pose: SMUG,
    },
    {
      say: t("That word's been out of order since MAY.", 'Esa palabra está descompuesta desde MAYO.'),
      pose: BLANK,
    },
    {
      say: t('Close.~ In another LANGUAGE.', 'Casi.~ En otro IDIOMA.'),
      pose: SMUG,
    },
    {
      say: t(
        "That wasn't a word. That was a SNEEZE. Bless you.~",
        'Esa no era palabra. Era un ESTORNUDO. Salud.~',
      ),
      pose: BEAMING,
    },
    {
      say: t(
        "Mommy's hands are FULL, sweetie. You keep it.",
        'Mami tiene las manos OCUPADAS, mi cielo. Quédatela.',
      ),
      pose: SMUG,
    },
    {
      say: t('Wrong word, sweetie. Mommy loves you ANYWAY.~', 'Esa no era, mi cielo. Mami te quiere IGUAL.~'),
      pose: BEAMING,
    },
  ],
  giggly: [
    {
      say: t("Say it in my other ear. This one's ASLEEP.", 'Dímelo en la otra oreja. Esta ya se DURMIÓ.'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      say: t(
        "What a pretty word.~ Mommy's putting it in her POCKET.",
        'Qué palabra tan linda.~ Mami se la guarda en el BOLSILLO.',
      ),
      pose: CONTENT,
    },
  ],
};

/** You have no word left. */
export const noWord: Barks = {
  cool: [
    {
      say: t("Nothing to say? That's MANNERS, sweetie.~", '¿Nada que decir? Eso es EDUCACIÓN, mi cielo.~'),
      pose: SMUG,
    },
    {
      say: t(
        "You've used up your word, lampy. They don't grow BACK.",
        'Ya gastaste tu palabra, lamparita. No RETOÑAN.',
      ),
      pose: STRICT,
    },
    {
      say: t('Use your words, sweetie. ...Oh. You DID.', 'Usa tus palabras, mi cielo. ...Ah. Ya las USASTE.'),
      pose: SMUG,
    },
  ],
  giggly: [
    {
      say: t('Shhh.~ Let it be dark a MINUTE.', 'Shhh.~ Un MINUTITO a oscuras.'),
      pose: FAR_AWAY,
    },
  ],
  dizzy: [
    {
      write: t(
        "i'd lend you a word. most of mine aren't true, though.",
        'te prestaría una palabra. pero casi ninguna de las mías es verdad.',
      ),
      pose: SOFT,
    },
  ],
};
