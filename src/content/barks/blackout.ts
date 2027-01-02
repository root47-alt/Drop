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
      say: t('Mommy just wanted you two to MEET.~', 'Mami solo quería que se CONOCIERAN.~'),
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
      say: t("Give it back, sweetie. It isn't RIPE yet.", 'Devuélvela, mi cielo. Todavía está VERDE.'),
      pose: STRICT,
    },
    {
      say: t(
        'That was the free sample.~ The next one COSTS.',
        'Esa fue la muestra gratis.~ La próxima se PAGA.',
      ),
      pose: SMUG,
    },
    {
      say: t('Straight to it!~ Like a moth to a... ANYWAY.', '¡Directo!~ Como polilla a la... En FIN.'),
      pose: SMUG,
    },
    { say: t('It says hello. Now put it BACK.', 'Te manda saludos. Ahora REGRÉSALA.'), pose: STRICT },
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
      say: t('That was a light? Mommy thought it was a CRUMB.', '¿Eso era luz? Mami creyó que era una MIGA.'),
      pose: { ...SMUG, hands: 'hold' },
    },
    {
      say: t("Don't cry, sweetie. That was POCKET light.", 'No llores, mi cielo. Era luz de BOLSILLO.'),
      pose: { ...SMUG, hands: 'chin' },
    },
    {
      say: t('Mommy will keep that one in a JAR.~', 'Mami va a guardar esa en un FRASCO.~'),
      pose: { ...BEAMING, hands: 'hold' },
    },
    {
      say: t('Did you drop something? Check under the TABLE.', '¿Se te cayó algo? Busca debajo de la MESA.'),
      pose: { ...BLANK, hands: 'chin' },
    },
    { say: t('There, there. It was only a LAMP.', 'Ya pasó, ya pasó. Era solo una LÁMPARA.'), pose: BEAMING },
    {
      say: t(
        "Did you look BEHIND the dark? It's often THERE.",
        '¿Ya buscaste DETRÁS de la oscuridad? Ahí suele ESTAR.',
      ),
      pose: SMUG,
    },
    {
      say: t(
        'Mommy has lost brighter lamps behind the SOFA.',
        'A Mami se le han perdido lámparas mejores detrás del SOFÁ.',
      ),
      pose: SMUG,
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
      say: t('Wave, lampy.~ Those were YOUR volts.', 'Despídete, lamparita.~ Eran TUS volts.'),
      pose: { ...LAUGHING, hands: 'wave' },
    },
    { say: t("And who's going to tell the LAMPS?", '¿Y quién les va a decir a las LÁMPARAS?'), pose: SMUG },
    { say: t('This is what happens when nobody LISTENS.~', 'Esto pasa por no hacer CASO.~'), pose: BEAMING },
    { say: t("That was going to be Mommy's SUPPER.", 'Esa iba a ser la CENA de Mami.'), pose: BLANK },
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
      say: t('The neighbor just looked UP.', 'El vecino acaba de voltear para ARRIBA.'),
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
    {
      say: t('It was so bright, sweetie. And so BRIEF.', 'Era tan brillante, mi cielo. Y tan BREVE.'),
      pose: BEAMING,
    },
    {
      say: t(
        'That was a whole STREET, sweetie. With the shops.',
        'Era una CALLE entera, mi cielo. Con todo y tiendas.',
      ),
      pose: LAUGHING,
    },
    { say: t('Your electricity meter just SIGHED.', 'Tu medidor de luz acaba de SUSPIRAR.'), pose: SMUG },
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
    {
      say: t('Mommy has to sit down. Mommy IS sitting.', 'Mami se tiene que sentar. Ya ESTÁ sentada.'),
      pose: BLANK,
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
    {
      say: t(
        'Half of it is gone. The other half found ME.',
        'La mitad se perdió. La otra mitad me ENCONTRÓ.',
      ),
      pose: STARTLED,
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
    {
      say: t(
        "Careful with that! You'll put a lamp's EYE out.",
        '¡Cuidado con eso! Le vas a sacar un ojo a una LÁMPARA.',
      ),
      pose: STRICT,
    },
    {
      say: t('An umbrella against MOMMY? How rude.', '¿Un paraguas contra MAMI? Qué grosería.'),
      pose: STRICT,
    },
    {
      say: t("That's somebody's umbrella. From the BUS.", 'Ese paraguas es de alguien. Del AUTOBÚS.'),
      pose: SMUG,
    },
    { say: t('All that dark, and not a DROP on you.', 'Tanta oscuridad, y a ti ni una GOTA.'), pose: HURT },
    {
      say: t('Fine. But the umbrella sleeps OUTSIDE.', 'Bueno. Pero el paraguas duerme AFUERA.'),
      pose: STRICT,
    },
  ],
};
