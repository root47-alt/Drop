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
    { say: t('Fine. It goes back in the FRIDGE.', 'Bueno. De vuelta al REFRIGERADOR.'), pose: HURT },
    {
      say: t("How did you know THAT one? It's my favorite.", '¿Cómo supiste ESA? Es mi favorita.'),
      pose: STARTLED,
    },
    { say: t('Returns? Without a RECEIPT?', '¿Devoluciones? ¿Sin TICKET?'), pose: STARTLED },
    {
      say: t(
        "I was sure you'd say the other one. So was the CARD.",
        'Yo juraba que dirías la otra. La CARTA también.',
      ),
      pose: SHY,
    },
    {
      say: t(
        "Fine, I'll take it. But it sleeps on the COUCH.",
        'Bueno, me la llevo. Pero duerme en el SILLÓN.',
      ),
      pose: HURT,
    },
  ],
  giggly: [
    {
      say: t("You said it so nicely. I'd have taken TWO.", 'Lo dijiste tan bonito. Me llevaba DOS.'),
      pose: SHY,
    },
    {
      say: t('You win. I get the CARD. ...Wait.', 'Ganas tú. Yo me quedo la CARTA. ...Espera.'),
      pose: LAUGHING,
    },
    {
      say: t(
        'That word tickles! Say it to the LAMP, too.',
        '¡Esa palabra hace cosquillas! Dísela a la LÁMPARA.',
      ),
      pose: LAUGHING,
    },
    { say: t("You're right! Did you read my LIPS?", '¡Le atinaste! ¿Me leíste los LABIOS?'), pose: STARTLED },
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
    {
      say: t('Come home, little card.~ All is FORGIVEN.', 'Ven a casa, cartita.~ Ya te PERDONÉ.'),
      pose: CONTENT,
    },
    { write: t("i'd have said the same one.", 'yo habría dicho la misma.'), pose: SOFT },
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
    { say: t('So close, sweetie. It was one of TWO.', 'Casi, mi cielo. Era una de DOS.'), pose: SMUG },
    {
      say: t("Mommy didn't hear that. Mommy heard GOODBYE.~", 'Mami no oyó eso. Mami oyó ADIÓS.~'),
      pose: BEAMING,
    },
    {
      say: t("And that's why we READ before we shout.", 'Por eso primero se LEE y luego se grita.'),
      pose: STRICT,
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

/** She has taken it back once in this round. The second time she knew better. */
export const itWorkedOnce: Barks = {
  cool: [
    {
      say: t('It worked ONCE, sweetie. Mommy took notes.', 'Funcionó UNA vez, mi cielo. Mami tomó nota.'),
      pose: SMUG,
    },
    {
      say: t('Mommy made a mistake once. That was IT.', 'Mami se equivocó una vez. Fue ESA.'),
      pose: SMUG,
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
