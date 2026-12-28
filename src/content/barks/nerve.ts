/** What she thinks of the way you play: with too little courage, with too much of it, or with a list of all her lies. And what she says when she has run out of truths. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, LAUGHING, STRICT, HURT, SHY, STARTLED, BLANK, SOFT, CONTENT } from './faces.ts';

/** You sent the light up as soon as the switch could move, and you had not caught her once. */
export const tooSafe: Barks = {
  cool: [
    { say: t("Already? You didn't even TASTE it.", '¿Ya? Si ni lo PROBASTE.'), pose: HURT },
    { say: t('Mommy has met braver TOAST.', 'Mami ha conocido panes más VALIENTES.'), pose: SMUG },
    {
      say: t(
        'So careful! Do you iron your SOCKS, too?',
        '¡Cuánto cuidado! ¿También planchas los CALCETINES?',
      ),
      pose: BLANK,
    },
    {
      say: t('Mommy wore the good lipstick for THIS?', '¿Para ESTO se puso Mami el labial bueno?'),
      pose: STRICT,
    },
    {
      say: t("One more wouldn't have BITTEN. ...One would.", 'Otra más no te MORDÍA. ...Bueno, una sí.'),
      pose: SMUG,
    },
    {
      say: t('You took it out of the oven too EARLY.', 'Lo sacaste demasiado pronto del HORNO.'),
      pose: BLANK,
    },
  ],
  giggly: [
    {
      say: t("Wait!~ You haven't heard my best LIE yet.", '¡Espera!~ Todavía no oyes mi mejor MENTIRA.'),
      pose: LAUGHING,
    },
    {
      say: t("That's it? I was still doing the INTRO.", '¿Eso es todo? Yo apenas iba en la INTRODUCCIÓN.'),
      pose: STARTLED,
    },
  ],
  dizzy: [
    {
      write: t(
        "you stopped early. now i'll never know what i'd have done.",
        'paraste pronto. ahora nunca sabré qué iba a hacer.',
      ),
      pose: SOFT,
    },
  ],
};

/** There was light enough to put her to sleep, and you took one more card. */
export const tooBold: Barks = {
  cool: [
    {
      say: t(
        'That was ENOUGH, sweetie. Who is going to finish it?',
        'Ya ALCANZABA, mi cielo. ¿Quién se va a acabar eso?',
      ),
      pose: STRICT,
    },
    {
      say: t('Your eyes are bigger than my HEAD.', 'Tienes los ojos más grandes que mi CABEZA.'),
      pose: STARTLED,
    },
    {
      say: t("You had me already. What's the rest FOR?", 'Ya me tenías. ¿Y lo demás para QUÉ?'),
      pose: STARTLED,
    },
    {
      say: t('Save some for LATER. I mean it. Please.', 'Guarda algo para DESPUÉS. En serio. Por favor.'),
      pose: SHY,
    },
    {
      say: t('Somebody take the cards AWAY from this one.', 'Que alguien ya le QUITE las cartas.'),
      pose: STRICT,
    },
  ],
  giggly: [
    { say: t('More? Are you ALLOWED to do that?', '¿Más? ¿Eso se VALE?'), pose: LAUGHING },
    { say: t('I said WHEN! ...Did I say when?', '¡Dije HASTA AHÍ! ...¿Sí lo dije?'), pose: LAUGHING },
  ],
  dizzy: [
    {
      say: t("Go on.~ I've still got one KNEE left.", 'Dale.~ Todavía me queda una RODILLA.'),
      pose: CONTENT,
    },
    {
      write: t(
        "you could have stopped. i would have. no. i wouldn't.",
        'podías parar. yo habría parado. no. yo tampoco.',
      ),
      pose: SOFT,
    },
  ],
};

/** This part of her had only lies left, and whoever counts knew it. Now that she is caught she may say so. */
export const countedOut: Barks = {
  cool: [
    {
      say: t(
        "You COUNTED? That's not fair. I'm lying here.",
        '¿CONTASTE? Así no se vale. Aquí la que miente soy yo.',
      ),
      pose: SHY,
    },
    {
      say: t('I ran out of TRUTH. It happens to everybody.', 'Se me acabó la VERDAD. A cualquiera le pasa.'),
      pose: SHY,
    },
    { say: t('Stop keeping a LIST on me.', 'Ya deja de llevarme la CUENTA.'), pose: HURT },
    {
      say: t("You weren't even GUESSING. How rude.", 'Ni siquiera ADIVINASTE. Qué falta de educación.'),
      pose: STRICT,
    },
  ],
  giggly: [{ say: t('You read me like a MENU.', 'Me lees como si fuera un MENÚ.'), pose: LAUGHING }],
  dizzy: [
    {
      write: t(
        'you knew that one. you sat up a little first.',
        'esa la sabías. antes te enderezaste un poquito.',
      ),
      pose: SOFT,
    },
  ],
};

/** She has nothing but lies left, and the notebook has told you. She would rather talk about something else. */
export const cornered: Barks = {
  cool: [
    {
      say: t("Let's not look at the NOTEBOOK now.", 'Mejor no miremos la LIBRETA.'),
      pose: SHY,
    },
    {
      say: t("Mommy isn't sweating. That's DEW.", 'Mami no está sudando. Es ROCÍO.'),
      pose: BLANK,
    },
    {
      say: t('Look! Behind you! A... a LAMP!', '¡Mira! ¡Atrás de ti! ¡Una... una LÁMPARA!'),
      pose: STARTLED,
    },
    {
      say: t('Would this face LIE to you?', '¿Esta cara te MENTIRÍA?'),
      pose: SHY,
    },
    {
      say: t('So. Is that a new FRIDGE?', 'Oye. ¿Ese REFRIGERADOR es nuevo?'),
      pose: SHY,
    },
  ],
  giggly: [
    {
      say: t('How does the TRUTH go again? Hum it for me.~', '¿Cómo iba la VERDAD? Tararéamela.~'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      write: t(
        "please don't count. you're so good at counting.",
        'no cuentes, por favor. se te da muy bien contar.',
      ),
      pose: SOFT,
    },
  ],
};
