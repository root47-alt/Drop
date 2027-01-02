/** You hold the Blackout, and you make her an offer: some dust, or a lamp. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, LAUGHING, STRICT, HURT, STARTLED, SOFT, AMAZED } from './faces.ts';

/** A part of her has taken your dust and points at a word. She has seen it. */
export const bribe: Barks = {
  cool: [
    { say: t('Hey! That one works for MOMMY.', '¡Oye! Esa trabaja para MAMI.'), pose: STRICT },
    {
      say: t('Paying under the TABLE? Mommy saw that.', '¿Pagos por debajo de la MESA? Mami lo vio.'),
      pose: STRICT,
    },
    { say: t("We don't take dust from STRANGERS!", '¡No se acepta nada de EXTRAÑOS!'), pose: STARTLED },
    { say: t("And I've been paying them in BUTTONS!", '¡Y yo que les pagaba con BOTONES!'), pose: STARTLED },
    { say: t('That is NOT how I raised them.', 'Yo no las eduqué ASÍ.'), pose: HURT },
    {
      say: t(
        'Who else in here takes BRIBES? Show of HANDS.',
        '¿Quién más acepta SOBORNOS aquí? Levanten la MANO.',
      ),
      pose: STRICT,
    },
  ],
  giggly: [
    {
      say: t("You PAID for that? I'd have told you for free.", '¿PAGASTE por eso? Yo te lo decía gratis.'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    { say: t("Shh. They're doing BUSINESS.", 'Shhh. Están haciendo NEGOCIOS.'), pose: AMAZED },
    {
      write: t('it came off my own wings. i recognized it.', 'salió de mis propias alas. lo reconocí.'),
      pose: SOFT,
    },
  ],
};

/** You pay again in the same night, and now they want more. */
export const bribeAgain: Barks = {
  always: [
    { say: t("That's called INFLATION, lampy.~", 'Eso se llama INFLACIÓN, lamparita.~'), pose: SMUG },
    {
      say: t(
        'Prices went UP. Mommy told them about your JAR.',
        'Subieron los PRECIOS. Mami les contó de tu FRASCO.',
      ),
      pose: BEAMING,
    },
    {
      say: t(
        'They TALK to each other. They share a MOTH.',
        'Entre ellas se cuentan TODO. Comparten POLILLA.',
      ),
      pose: STRICT,
    },
    {
      say: t(
        'Who taught them to HAGGLE? ...Oh. Mommy did.',
        '¿Quién les enseñó a REGATEAR? ...Ah. Fue Mami.',
      ),
      pose: STARTLED,
    },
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
    { say: t('That card knows the way by NOW.', 'Esa carta ya se sabe el CAMINO.'), pose: SMUG },
    { say: t("Didn't we just put this one AWAY?", '¿No acabamos de GUARDAR esta?'), pose: STRICT },
    {
      say: t(
        'Mommy would like you to meet some OTHER cards.',
        'A Mami le gustaría presentarte a OTRAS cartas.',
      ),
      pose: BEAMING,
    },
  ],
  giggly: [{ say: t('Again? Mommy KNOWS this one!~', '¿Otra vez? ¡Mami ya se sabe ESTA!~'), pose: LAUGHING }],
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
        "i didn't put the question away. i thought you'd be back.",
        'no guardé la pregunta. pensé que ibas a volver.',
      ),
      pose: SOFT,
    },
  ],
};
