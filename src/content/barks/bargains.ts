/** You hold the Blackout, and you make her an offer: some dust, or a lamp. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, LAUGHING, STRICT, HURT, STARTLED, SOFT, AMAZED } from './faces.ts';

/** A part of her has taken your dust and points at a word. She has seen it. */
export const bribe: Barks = {
  cool: [
    { say: t('Hey! That one works for MOMMY.', '¡Oye! Esa trabaja para MAMI.'), pose: STRICT },
    {
      say: t('Dust, under the TABLE? Mommy saw that.', '¿Polvo por debajo de la MESA? Mami lo vio.'),
      pose: STRICT,
    },
    { say: t("We don't take dust from STRANGERS!", '¡No se acepta polvo de EXTRAÑOS!'), pose: STARTLED },
  ],
  giggly: [
    {
      say: t("You PAID for that? I'd have told you for free.", '¿PAGASTE por eso? Yo te lo decía gratis.'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    { say: t("Shh. They're doing BUSINESS.", 'Shhh. Están haciendo NEGOCIOS.'), pose: AMAZED },
    { write: t("it's my own dust. i recognized it.", 'es mi propio polvo. lo reconocí.'), pose: SOFT },
  ],
};

/** You gave her the kissed lamp to hear the truth about the two words. */
export const giftForAWord: Barks = {
  always: [
    {
      say: t('A whole lamp for one WORD? Take TWO.', '¿Una lámpara entera por una PALABRA? Llévate DOS.'),
      pose: LAUGHING,
    },
    {
      say: t("Now I have to HELP you. That's cheating.", 'Ahora te tengo que AYUDAR. Eso es trampa.'),
      pose: HURT,
    },
    { say: t('Deal! ...Where do I SIGN?', '¡Hecho! ...¿Dónde FIRMO?'), pose: BEAMING },
    { write: t('all right. no tricks. look closely.', 'bueno. sin trucos. fíjate bien.'), pose: SOFT },
    {
      write: t("you didn't have to. i'm keeping it, though.", 'no hacía falta. pero me la quedo.'),
      pose: SOFT,
    },
  ],
};

/** She has taken it back once in this round, and now you hold the Blackout again. */
export const askedAgain: Barks = {
  cool: [
    {
      say: t("Again? Mommy's ears are still RINGING.", '¿Otra vez? A Mami todavía le ZUMBAN los oídos.'),
      pose: STRICT,
    },
    { say: t("That's what you get for FEEDING it.", 'Eso pasa por darle de COMER.'), pose: SMUG },
    { say: t('This card LIKES you, sweetie.', 'Esta carta te tiene CARIÑO, mi cielo.'), pose: BEAMING },
    { say: t('How many of these do you WANT?', '¿Cuántas de estas QUIERES?'), pose: STRICT },
  ],
  giggly: [
    { say: t('We did this one already!~ I LIKED it.', '¡Esta ya la hicimos!~ Me GUSTÓ.'), pose: LAUGHING },
  ],
  dizzy: [
    {
      say: t(
        'Is this still the last time, or the NEXT one?',
        '¿Esta sigue siendo la de antes o ya es la OTRA?',
      ),
      pose: AMAZED,
    },
    {
      write: t(
        "i left the question out. i thought you'd be back.",
        'dejé la pregunta afuera. pensé que ibas a volver.',
      ),
      pose: SOFT,
    },
  ],
};
