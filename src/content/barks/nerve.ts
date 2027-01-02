/** What she thinks of the way you play: with too little courage, with too much of it, or with a list of all her lies. And what she says when she has run out of truths. */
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
  AMAZED,
  CONTENT,
} from './faces.ts';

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
      say: t('That one needed more OVEN.', 'A esa le faltaba HORNO.'),
      pose: BLANK,
    },
  ],
  giggly: [
    {
      say: t("Wait!~ You haven't heard my best LIE yet.", '¡Espera!~ Todavía no oyes mi mejor MENTIRA.'),
      pose: LAUGHING,
    },
    {
      say: t("But we hadn't even seen the TITLE yet!", '¡Pero si todavía no salía ni el TÍTULO!'),
      pose: STARTLED,
    },
  ],
  dizzy: [
    {
      write: t(
        "you stopped early. now i'll never know what i'd have done.",
        'te detuviste pronto. ahora nunca sabré qué iba a hacer.',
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
        'That was ENOUGH, sweetie. We have leftovers until THURSDAY.',
        'Ya ALCANZABA, mi cielo. Hay sobras hasta el JUEVES.',
      ),
      pose: STRICT,
    },
    {
      say: t('Your eyes are bigger than my HEAD.', 'Tienes los ojos más grandes que mi CABEZA.'),
      pose: STARTLED,
    },
    {
      say: t("That was plenty. What's the rest FOR?", 'Con eso bastaba. ¿Y lo demás para QUÉ?'),
      pose: STARTLED,
    },
    {
      say: t(
        'Save some for LATER. Later is in five MINUTES.',
        'Guarda algo para DESPUÉS. O sea, en cinco MINUTOS.',
      ),
      pose: SHY,
    },
    {
      say: t('Somebody take the cards AWAY from this one.', 'Que alguien ya le QUITE las cartas.'),
      pose: STRICT,
    },
  ],
  giggly: [
    { say: t('More? Are you ALLOWED to do that?', '¿Más? ¿Eso se VALE?'), pose: LAUGHING },
    { say: t('Seconds? Who wants SECONDS? ...Oh. ME.', '¿Quién quiere REPETIR? ...Ah. YO.'), pose: LAUGHING },
  ],
  dizzy: [
    {
      say: t("Go on.~ I've still got one WING left.", 'Dale.~ Todavía me queda un ALA.'),
      pose: CONTENT,
    },
    {
      write: t(
        "you could have stopped. i would have. no. i wouldn't.",
        'podías detenerte. yo me habría detenido. no. yo tampoco.',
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
    { say: t('Math? At THIS hour?', '¿Matemáticas? ¿A ESTAS horas?'), pose: STARTLED },
    {
      say: t(
        'Who gave you that notebook? I want a WORD with it.',
        '¿Quién te dio esa libreta? Tengo que HABLAR con ella.',
      ),
      pose: STRICT,
    },
    {
      say: t("That isn't intuition. That's BOOKKEEPING.", 'Eso no es intuición. Es CONTABILIDAD.'),
      pose: HURT,
    },
    {
      say: t('You and that notebook. Do you want me to LEAVE?', 'Tú y esa libreta. ¿Quieren que me VAYA?'),
      pose: SHY,
    },
    {
      say: t("I'm out of truth, and you're out of MERCY.", 'A mí se me acabó la verdad, y a ti la PIEDAD.'),
      pose: HURT,
    },
    {
      say: t(
        "Next time I'll lie about how many LIES I have.",
        'A la próxima miento sobre cuántas MENTIRAS tengo.',
      ),
      pose: SMUG,
    },
  ],
  giggly: [
    { say: t('You read me like a MENU.', 'Me lees como si fuera un MENÚ.'), pose: LAUGHING },
    {
      say: t("How many do I have left? No, don't TELL me.", '¿Cuántas me quedan? No, no me DIGAS.'),
      pose: LAUGHING,
    },
    { say: t('Numbers! I know one, too. SEVEN.', '¡Números! Yo también me sé uno. SIETE.'), pose: BEAMING },
  ],
  dizzy: [
    {
      write: t(
        'you knew that one. you raised an eyebrow first.',
        'esa la sabías. antes levantaste una ceja.',
      ),
      pose: SOFT,
    },
    {
      say: t('Count me, too. How many am I NOW?', 'Cuéntame a mí también. ¿Ahora cuántas SOY?'),
      pose: AMAZED,
    },
    {
      write: t(
        "the list is right. i checked. i was hoping it wasn't.",
        'la lista está bien. la revisé. yo esperaba que no.',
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
    {
      say: t(
        "Warm in here, isn't it? It must be the LAMPS.",
        'Qué calor hace, ¿no? Han de ser las LÁMPARAS.',
      ),
      pose: SHY,
    },
    {
      say: t(
        "Let's play something ELSE. Do you have dominoes?",
        'Mejor juguemos a OTRA cosa. ¿Tienes dominó?',
      ),
      pose: STARTLED,
    },
    {
      say: t('Lovely weather! On... on the MOON, I mean.', '¡Qué buen clima! En... en la LUNA, digo.'),
      pose: BLANK,
    },
  ],
  giggly: [
    {
      say: t('How does the TRUTH go again? Hum it for me.~', '¿Cómo iba la VERDAD? Tararéamela.~'),
      pose: LAUGHING,
    },
    {
      say: t("Don't look at me like that. Look at the BULB.", 'No me veas así. Mejor ve el FOCO.'),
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
    {
      write: t('you already know. it shows on your face, too.', 'ya lo sabes. a ti también se te nota.'),
      pose: SOFT,
    },
  ],
};
