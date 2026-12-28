/** What she says about the card you have just taken, and while you cannot decide. */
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

/** You took a card that nobody pointed at. */
export const quiet: Barks = {
  cool: [
    {
      say: t("That one's SHY. Look what you did.", 'Esa es TÍMIDA. Mira lo que hiciste.'),
      pose: HURT,
    },
    {
      say: t('Mommy points and points. And you? BROWSING.', 'Mami señala y señala. ¿Y tú? De PASEO.'),
      pose: STRICT,
    },
    {
      say: t(
        'Mommy acts her heart out, and you take the WALLPAPER.',
        'Mami actúa con el alma, y tú te llevas el TAPIZ.',
      ),
      pose: HURT,
    },
    {
      say: t('Playing it safe? In THIS house?', '¿A lo seguro? ¿En ESTA casa?'),
      pose: SMUG,
    },
    {
      say: t('Fine. That one was only PADDING.', 'Bueno. Esa era de RELLENO.'),
      pose: BLANK,
    },
    {
      say: t("That one wasn't even in the SHOW.", 'Esa ni siquiera salía en el SHOW.'),
      pose: HURT,
    },
    {
      say: t(
        'You like the quiet ones? What do you want with MOMMY?',
        '¿Te gustan las calladas? ¿Y qué haces con MAMI?',
      ),
      pose: SMUG,
    },
    { say: t('Now the other cards are JEALOUS.', 'Ahora las otras cartas están CELOSAS.'), pose: HURT },
  ],
  giggly: [
    {
      say: t('Nobody warned you about that one! I FORGOT.~', '¡De esa nadie te avisó! Se me OLVIDÓ.~'),
      pose: LAUGHING,
    },
    {
      say: t("That one? I didn't know I HAD that one.", '¿Esa? Ni sabía que la TENÍA.'),
      pose: STARTLED,
    },
    {
      say: t(
        "Quick, lampy.~ Another one. Nobody's LOOKING.",
        'Rápido, lamparita.~ Otra más. Nadie está MIRANDO.',
      ),
      pose: SMUG,
    },
  ],
  dizzy: [
    {
      say: t('Bye, card.~ WRITE to me.', 'Adiós, carta.~ ESCRÍBEME.'),
      pose: CONTENT,
    },
    {
      write: t('hardly anybody looks at the quiet ones. you did.', 'casi nadie mira a las calladas. tú sí.'),
      pose: SOFT,
    },
  ],
};

/** A part of her told the truth about the Blackout, and you left it alone. */
export const dodged: Barks = {
  cool: [
    {
      say: t("You weren't supposed to BELIEVE me.", 'No tenías que CREERME.'),
      pose: SHY,
    },
    {
      say: t('I was honest. It was an ACCIDENT.', 'Fui honesta. Fue un ACCIDENTE.'),
      pose: SHY,
    },
    {
      say: t("Don't tell anyone I HELPED you.", 'No le digas a nadie que te AYUDÉ.'),
      pose: BLANK,
    },
    {
      say: t("One true thing, and now I'm all ITCHY.", 'Digo una verdad y ya me PICA todo.'),
      pose: SHY,
    },
    {
      say: t('Who let the truth out? It still BITES.', '¿Quién dejó salir la verdad? Todavía MUERDE.'),
      pose: STARTLED,
    },
    {
      say: t("Fine, that was the truth. Don't get USED to it.", 'Bueno, era la verdad. No te ACOSTUMBRES.'),
      pose: HURT,
    },
    {
      say: t('You listened to me? ...I need to sit DOWN.', '¿Me hiciste caso? ...Necesito SENTARME.'),
      pose: STARTLED,
    },
    { say: t('One true thing a week. That was IT.', 'Una verdad por semana. Era ESA.'), pose: SHY },
  ],
  giggly: [
    {
      say: t('I keep telling you things. STOP me.', 'Te ando contando cosas. DETENME.'),
      pose: LAUGHING,
    },
    {
      say: t('Oops. That one was for my DIARY.', 'Uy. Eso era para mi DIARIO.'),
      pose: SHY,
    },
  ],
  dizzy: [
    {
      write: t(
        "i didn't want you to get that one. don't tell my mouth.",
        'no quería que te tocara esa. no le digas a mi boca.',
      ),
      pose: SOFT,
    },
  ],
};

/** You took the Blackout although a part of her had told you the truth about it. */
export const toldYou: Barks = {
  always: [
    {
      say: t(
        'Mommy pointed right at it. Did you want a DRAWING?',
        'Mami te la señaló. ¿Querías un DIBUJITO?',
      ),
      pose: STRICT,
    },
    {
      say: t('Are those ears, sweetie, or DECORATION?', '¿Y esas orejas, mi cielo? ¿Son de ADORNO?'),
      pose: SMUG,
    },
    {
      say: t("What part of 'THAT one' was unclear?", '¿Qué parte de "ESA" no se entendió?'),
      pose: STRICT,
    },
    {
      say: t('Nobody listens to MOMMY.~ Thank you.', 'Nadie le hace caso a MAMI.~ Gracias.'),
      pose: BEAMING,
    },
    {
      say: t('Mommy said HOT. And what did you do?', 'Mami dijo CALIENTE. ¿Y tú qué hiciste?'),
      pose: STRICT,
    },
    {
      say: t('Mommy only points because she LOVES you.~', 'Mami señala porque te QUIERE.~'),
      pose: BEAMING,
    },
    { say: t('And Mommy pointed SLOWLY.', 'Y eso que Mami señaló DESPACIO.'), pose: SMUG },
    {
      say: t(
        'Next time Mommy brings a SIGN. With an ARROW.',
        'A la próxima Mami trae un LETRERO. Con FLECHA.',
      ),
      pose: STRICT,
    },
    {
      say: t('Mommy tells the truth ONCE, and look at you.', 'Mami dice la verdad UNA vez, y mira.'),
      pose: SMUG,
    },
    {
      say: t(
        'In one ear, out the other. That must be DRAFTY.',
        'Por un oído te entra, por el otro te sale. Qué CORRIENTE.',
      ),
      pose: BLANK,
    },
  ],
};

/** You have been looking at her cards for a long time. */
export const thinking: Barks = {
  cool: [
    {
      say: t("Don't ask Mommy. Ask your LAMP.", 'A Mami no le preguntes. Pregúntale a tu LÁMPARA.'),
      pose: SMUG,
    },
    {
      say: t('Are you thinking, lampy? Or is that SMOKE?', '¿Estás pensando, lamparita? ¿O eso es HUMO?'),
      pose: STARTLED,
    },
    {
      say: t(
        'Mommy GREW this hair while you were thinking.',
        'A Mami le CRECIÓ este pelo mientras pensabas.',
      ),
      pose: BLANK,
    },
    {
      say: t(
        "Wake UP, sweetie!~ It's three in the MORNING!",
        '¡DESPIERTA, mi cielo!~ ¡Son las tres de la MAÑANA!',
      ),
      pose: STRICT,
    },
    {
      say: t('Do you need new BATTERIES, lampy?', 'Ponte las PILAS, lamparita. De las nuevas.'),
      pose: SMUG,
    },
    {
      say: t("You're making a noise. Like the FRIDGE.", 'Estás haciendo un ruido. Como el REFRIGERADOR.'),
      pose: BLANK,
    },
    {
      say: t("It's a card, sweetie. Not a HAIRCUT.", 'Es una carta, mi cielo. No un corte de PELO.'),
      pose: SMUG,
    },
    { say: t('Mommy can hear you thinking. It SQUEAKS.', 'Mami te oye pensar. RECHINAS.'), pose: BLANK },
    {
      say: t(
        "Mommy loves you whatever you pick. She'll LAUGH, though.",
        'Mami te quiere escojas lo que escojas. Pero se va a REÍR.',
      ),
      pose: BEAMING,
    },
  ],
  giggly: [
    {
      say: t(
        "Take your time.~ Mommy's counting your EYES.",
        'Tómate tu tiempo.~ Mami te está contando los OJOS.',
      ),
      pose: BEAMING,
    },
    {
      say: t(
        'Blink if you can hear me. ...Was that you or ME?',
        'Parpadea si me oyes. ...¿Fuiste tú o fui YO?',
      ),
      pose: AMAZED,
    },
  ],
  dizzy: [
    {
      say: t('Say something. The quiet is SPINNING.', 'Di algo. El silencio da VUELTAS.'),
      pose: FAR_AWAY,
    },
    {
      write: t(
        'you frown when you think. it looks nice. no hurry.',
        'frunces el ceño cuando piensas. se te ve bien. sin prisa.',
      ),
      pose: SOFT,
    },
  ],
};
