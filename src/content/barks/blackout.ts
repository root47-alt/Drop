/** What she says when you draw the Blackout. She has won the round, and does not hide it. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, LAUGHING, STRICT, HURT, STARTLED, BLANK, SOFT, AMAZED } from './faces.ts';

/** The first card of a round is free: she has to take it back into her fan. */
export const freeOne: Barks = {
  cool: [
    {
      say: t(
        "The first one's on the house.~ Whose HOUSE is this?",
        'La primera va por la casa.~ ¿De quién es la CASA?',
      ),
      pose: SMUG,
    },
    {
      say: t('Mommy was only SHOWING it to you.~', 'Mami solo te la estaba ENSEÑANDO.~'),
      pose: BEAMING,
    },
    {
      say: t(
        "On the very first try!~ That's a GIFT, lampy.",
        '¡Al primer intento!~ Eso es un DON, lamparita.',
      ),
      pose: LAUGHING,
    },
    {
      say: t("Give it back, sweetie. It's still RAW.", 'Devuélvela, mi cielo. Todavía está CRUDA.'),
      pose: STRICT,
    },
  ],
  giggly: [
    {
      say: t("Oh! THAT'S where it was.", '¡Ah! AHÍ estaba.'),
      pose: STARTLED,
    },
  ],
  dizzy: [
    {
      say: t("That one doesn't count. I was BLINKING.", 'Esa no cuenta. Estaba PARPADEANDO.'),
      pose: AMAZED,
    },
  ],
};

/** The charge is gone. The more it was, the bigger the line. */
export const lostSmall: Barks = {
  always: [
    {
      say: t('Mommy has seen FRUIT with more light than that.', 'Mami ha visto FRUTAS con más luz que esa.'),
      pose: { ...SMUG, hands: 'hold' },
    },
    {
      say: t("Don't cry, sweetie. That was POCKET light.", 'No llores, mi cielo. Era luz de BOLSILLO.'),
      pose: { ...SMUG, hands: 'chin' },
    },
    {
      say: t('Mommy will keep that one in a JAR.~', 'Esa Mami la guarda en un FRASCO.~'),
      pose: { ...BEAMING, hands: 'hold' },
    },
    {
      say: t('Did you drop something? Check under the TABLE.', '¿Se te cayó algo? Busca debajo de la MESA.'),
      pose: { ...BLANK, hands: 'chin' },
    },
  ],
};

export const lostSome: Barks = {
  always: [
    {
      say: t(
        "Did it just go dark, or are those Mommy's LASHES?",
        '¿Se puso oscuro o son las PESTAÑAS de Mami?',
      ),
      pose: { ...SMUG, hands: 'cheek' },
    },
    {
      say: t('You were doing so well.~ Mommy almost TOLD you.', 'Ibas tan bien.~ Mami casi te lo DICE.'),
      pose: { ...BEAMING, hands: 'cheek' },
    },
    {
      say: t('All that light, and nobody took a PICTURE.', 'Tanta luz, y nadie tomó una FOTO.'),
      pose: { ...BLANK, hands: 'chin' },
    },
    {
      say: t('Wave, lampy.~ Those were YOUR volts.', 'Despídete, lamparita.~ Eran TUS voltios.'),
      pose: { ...LAUGHING, hands: 'wave' },
    },
  ],
};

export const lostMuch: Barks = {
  always: [
    {
      say: t(
        'That was forty fridges, lampy. Mommy COUNTED.',
        'Eran cuarenta refrigeradores, lamparita. Mami los CONTÓ.',
      ),
      pose: { ...SMUG, hands: 'point' },
    },
    {
      say: t('The neighbor just looked UP.', 'El vecino acaba de mirar para ARRIBA.'),
      pose: { ...STARTLED, hands: 'hush' },
    },
    {
      say: t("That smell? That's EXPENSIVE.", '¿Ese olor? Es de los CAROS.'),
      pose: { ...BLANK, hands: 'chin' },
    },
    {
      say: t(
        "Mommy isn't laughing. This is a very long YAWN.",
        'Mami no se está riendo. Es un BOSTEZO muy largo.',
      ),
      pose: { ...LAUGHING, hands: 'hush' },
    },
  ],
};

export const lostEverything: Barks = {
  always: [
    {
      say: t("Somewhere a CITY just said 'oh.'", 'En algún lado una CIUDAD acaba de decir "ay".'),
      pose: { ...STARTLED, hands: 'hush' },
    },
    {
      say: t('You had the sun, sweetie. You DROPPED the sun.', 'Tenías el sol, mi cielo. Se te CAYÓ el sol.'),
      pose: { ...STARTLED, hands: 'cheek' },
    },
    {
      say: t("Mommy's going to tell this one at WEDDINGS.", 'Mami va a contar esto en las BODAS.'),
      pose: { ...LAUGHING, hands: 'cheer' },
    },
    {
      write: t(
        "that was a lot. sit down a minute. i'm not going anywhere.",
        'eso era muchísimo. siéntate un momento. yo de aquí no me muevo.',
      ),
      pose: { ...SOFT, hands: 'heart' },
    },
  ],
};

/** Gloves or a fuse have kept something of it. */
export const lostButSaved: Barks = {
  always: [
    {
      say: t('You kept some? Like a SQUIRREL?', '¿Guardaste un poco? ¿Como ARDILLA?'),
      pose: STARTLED,
    },
    {
      say: t('Hey! That was supposed to be GONE!', '¡Oye! ¡Eso ya no tenía que ESTAR!'),
      pose: HURT,
    },
  ],
};

/** The umbrella sticker: the Blackout drips off. */
export const umbrella: Barks = {
  always: [
    {
      say: t(
        "An umbrella, in the HOUSE? That's bad luck.",
        '¿Paraguas abierto en la CASA? Eso trae mala suerte.',
      ),
      pose: STARTLED,
    },
    {
      say: t("It isn't even RAINING, sweetie.", 'Ni siquiera está LLOVIENDO, mi cielo.'),
      pose: HURT,
    },
  ],
};
