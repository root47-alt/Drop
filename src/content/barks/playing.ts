/** You play with the things on the table instead of choosing a card. The third time she has something to say about it. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import {
  SMUG,
  BEAMING,
  LAUGHING,
  STRICT,
  HURT,
  STARTLED,
  BLANK,
  FAR_AWAY,
  AMAZED,
  CONTENT,
} from './faces.ts';

/** You have poked her: an eye, an antenna, a wing. */
export const poked: Barks = {
  cool: [
    {
      say: t('Mommy is not a DOORBELL.', 'Mami no es un TIMBRE.'),
      pose: STRICT,
    },
    {
      say: t('That makes three. Mommy keeps a LIST.', 'Con esa van tres. Mami lleva la CUENTA.'),
      pose: SMUG,
    },
    {
      say: t(
        "If you're bored, go dust something. Not MOMMY.",
        'Si te aburres, sacude los muebles. A MAMI no.',
      ),
      pose: STRICT,
    },
    {
      say: t("There's no BUTTON there. Mommy CHECKED.", 'Ahí no hay ningún BOTÓN. Mami ya BUSCÓ.'),
      pose: HURT,
    },
    {
      say: t('Is that you, or a MOSQUITO?', '¿Eres tú o un MOSQUITO?'),
      pose: BLANK,
    },
    {
      say: t(
        "Poke the cards, sweetie. They aren't TICKLISH.",
        'Pica las cartas, mi cielo. No tienen COSQUILLAS.',
      ),
      pose: HURT,
    },
    {
      say: t("Mommy doesn't poke your LAMPS. She TAKES them.", 'Mami no te pica las LÁMPARAS. Se las LLEVA.'),
      pose: SMUG,
    },
  ],
  giggly: [
    {
      say: t('Nobody home!~ ...Who SAID that?', '¡No hay nadie!~ ...¿Quién dijo ESO?'),
      pose: STARTLED,
    },
    {
      say: t('Poke again.~ Sometimes a SNACK falls out.', 'Pica otra vez.~ A veces cae un BOCADITO.'),
      pose: LAUGHING,
    },
    {
      say: t('Hehe. Now you have DUST on your finger.', 'Jiji. Ya te quedó POLVO en el dedo.'),
      pose: BEAMING,
    },
  ],
  dizzy: [
    {
      say: t(
        'Oh, you found me!~ I was looking for me TOO.',
        '¡Ay, me encontraste!~ Yo también me andaba BUSCANDO.',
      ),
      pose: CONTENT,
    },
    {
      write: t('you can poke. then i know where i am.', 'puedes picar. así sé dónde estoy.'),
      pose: FAR_AWAY,
    },
  ],
};

/** You flick one of your lamps with a finger, and it rings. */
export const flicked: Barks = {
  cool: [
    {
      say: t(
        "That's how you call a waiter, sweetie. Not a LAMP.",
        'Así se llama a un mesero, mi cielo. No a una LÁMPARA.',
      ),
      pose: STRICT,
    },
    {
      say: t("Ding.~ That's Mommy's LUNCH you're ringing.", 'Ding.~ Le estás tocando el ALMUERZO a Mami.'),
      pose: SMUG,
    },
    {
      say: t("Stop it, sweetie. You'll wake the FILAMENT.", 'Ya, mi cielo. Vas a despertar al FILAMENTO.'),
      pose: STRICT,
    },
    {
      say: t('Ow! ...Mommy said that for the LAMP.', '¡Ay! ...Mami lo dijo por la LÁMPARA.'),
      pose: STARTLED,
    },
    {
      say: t('Mommy flew into that one once. Same SOUND.', 'Contra esa ya se estrelló Mami. SUENA igual.'),
      pose: BLANK,
    },
    {
      say: t('Flat. Mommy sings that one HIGHER.~', 'Desafinada. Esa Mami la canta más ALTO.~'),
      pose: SMUG,
    },
  ],
  giggly: [
    {
      say: t('It rang! Somebody get it.~ I am NOT here.', '¡Sonó! Que alguien conteste.~ Yo NO estoy.'),
      pose: STARTLED,
    },
    {
      say: t('Again!~ Somebody in there said HELLO.', '¡Otra vez!~ Ahí adentro dijeron HOLA.'),
      pose: BEAMING,
    },
  ],
  dizzy: [
    {
      say: t('Ding. ...I felt that in my TEETH.', 'Ding. ...Eso lo sentí en los DIENTES.'),
      pose: AMAZED,
    },
    {
      write: t("i do that too, when you're not looking.", 'yo también lo hago, cuando no miras.'),
      pose: CONTENT,
    },
  ],
};

/** You pull the switch, and it is still locked: there are not enough pairs. */
export const locked: Barks = {
  cool: [
    {
      say: t("That's not how you open a JAR, either.", 'Así tampoco se abre un FRASCO.'),
      pose: SMUG,
    },
    {
      say: t("In a hurry, sweetie? The moon ISN'T.", '¿Tienes prisa, mi cielo? La luna NO.'),
      pose: SMUG,
    },
    {
      say: t('Did you try saying PLEASE?', '¿Ya se lo pediste por FAVOR?'),
      pose: STRICT,
    },
    {
      say: t('With that little light? Mommy would only SNEEZE.', '¿Con esa lucecita? Mami apenas ESTORNUDA.'),
      pose: SMUG,
    },
  ],
  giggly: [
    {
      say: t("Don't break it! I LIKE what it does.~", '¡No lo rompas! Me GUSTA lo que hace.~'),
      pose: STARTLED,
    },
    {
      say: t('First pairs, then CLACK.~ I love clack.', 'Primero pares, luego CLAC.~ Me encanta clac.'),
      pose: BEAMING,
    },
  ],
  dizzy: [
    {
      say: t("Shh. It's asleep. ...No. That's my FOOT.", 'Shhh. Está dormido. ...No. Es mi PIE.'),
      pose: AMAZED,
    },
    {
      write: t("it isn't broken. it's just early.", 'no está roto. todavía es temprano.'),
      pose: CONTENT,
    },
  ],
};
