/** Lies in numbers: two on one card, one after the other all night long, or all of her in one round. */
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

/** Two lies about one card. */
export const twoAtOnce: Barks = {
  cool: [
    {
      say: t("At once? I'm surrounded by MYSELF.", '¿A la vez? Estoy rodeada de MÍ.'),
      pose: STARTLED,
    },
    {
      say: t('One lie is an accident. This is a CHOIR.', 'Una mentira es un accidente. Esto ya es un CORO.'),
      pose: HURT,
    },
    {
      say: t('I told them. One at a TIME.', 'Se los dije. De una en UNA.'),
      pose: STRICT,
    },
    { say: t('And they had rehearsed it TOGETHER.', 'Y eso que la ensayaron JUNTAS.'), pose: HURT },
    {
      say: t('Two lies on one card. Is this a SALE?', 'Dos mentiras en una carta. ¿Es OFERTA?'),
      pose: STARTLED,
    },
  ],
  giggly: [
    {
      say: t('Who else knew about this? All of ME?', '¿Quién más sabía de esto? ¿Toda YO?'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      write: t(
        "that was a good part of me. you're getting better.",
        'esa era buena parte de mí. vas aprendiendo.',
      ),
      pose: SOFT,
    },
  ],
};

/** All four parts of her in one round. */
export const allFour: Barks = {
  always: [
    {
      say: t("That's all of me. There's nobody LEFT to lie.", 'Esa soy toda yo. Ya no queda QUIEN mienta.'),
      pose: STARTLED,
    },
    {
      say: t("Only the CHAIR hasn't lied to you yet.", 'Solo falta que te mienta la SILLA.'),
      pose: HURT,
    },
    {
      say: t(
        'Mouth, eyes, antennae, wings. Want my KEYS too?',
        'Boca, ojos, antenas, alas. ¿Quieres también mis LLAVES?',
      ),
      pose: SHY,
    },
    {
      write: t(
        'that was all of me. nobody ever found all of me.',
        'esa era toda yo. nadie me había encontrado completa.',
      ),
      pose: FAR_AWAY,
    },
    {
      say: t(
        'From mouth to wings! What is this, an INVENTORY?',
        '¡De la boca a las alas! ¿Qué es esto, un INVENTARIO?',
      ),
      pose: STRICT,
    },
    {
      say: t(
        'I only have four liars. Did you want a FIFTH?',
        'Solo tengo cuatro mentirosas. ¿Querías una QUINTA?',
      ),
      pose: BLANK,
    },
    {
      say: t("That's the whole FAMILY. Are you happy now?", 'Ya cayó la FAMILIA entera. ¿Te gustó?'),
      pose: HURT,
    },
    {
      say: t('Full house! And the whole house LIES.', '¡Casa llena! Y toda la casa MIENTE.'),
      pose: STARTLED,
    },
  ],
};

/** The third lie that you catch without letting one go, and every one after it. */
export const inARow: Barks = {
  cool: [
    { say: t('My lies have a LEAK.', 'Mis mentiras tienen una FUGA.'), pose: SHY },
    { say: t("You're on a roll. Get OFF it.", 'Andas en racha. Ya BÁJALE.'), pose: STRICT },
    {
      say: t("Somebody's helping you. Is it the TOASTER?", 'Alguien te está ayudando. ¿Es el TOSTADOR?'),
      pose: SHY,
    },
    { say: t("Stop catching those. I'm running LOW.", 'Ya no las atrapes. Me quedan POCAS.'), pose: HURT },
    {
      say: t(
        'I had one good lie left. I was SAVING it.',
        'Me quedaba una mentira buena. La estaba GUARDANDO.',
      ),
      pose: HURT,
    },
    {
      say: t(
        'Is there a PRIZE for this? There had better not be.',
        '¿Dan un PREMIO por esto? Más les vale que no.',
      ),
      pose: HURT,
    },
    {
      say: t("At this rate I'll have to tell the TRUTH.", 'A este paso voy a tener que decir la VERDAD.'),
      pose: SHY,
    },
    {
      say: t("Let one go! They're ENDANGERED.", '¡Suelta una! Están en peligro de EXTINCIÓN.'),
      pose: STARTLED,
    },
    { say: t('That lie still had the PRICE on it.', 'Esa mentira todavía traía el PRECIO.'), pose: HURT },
    {
      say: t("You catch like a BAT. That's not a compliment.", 'Atrapas como MURCIÉLAGO. Y no es cumplido.'),
      pose: STRICT,
    },
    { say: t('My lies used to last for YEARS.', 'Antes mis mentiras duraban AÑOS.'), pose: HURT },
    {
      say: t('Excuse me. I was still USING that lie.', 'Oye. Esa mentira todavía la estaba USANDO.'),
      pose: STRICT,
    },
  ],
  giggly: [
    {
      say: t("You're good at this. That part's TRUE.", 'Qué bien te sale esto. Eso sí es VERDAD.'),
      pose: STARTLED,
    },
    {
      say: t('Wait, wait. I lost COUNT. Did I lose, too?', 'Espera. Ya perdí la CUENTA. ¿También perdí yo?'),
      pose: BLANK,
    },
    {
      say: t('You got it! I mean... how DARE you.', '¡Le atinaste! Digo... ¡cómo te ATREVES!'),
      pose: LAUGHING,
    },
    {
      say: t("I'll lie SLOWER. Tell me when you're ready.", 'Voy a mentir más DESPACIO. Tú me dices cuándo.'),
      pose: LAUGHING,
    },
    {
      say: t("Ask me something. I'll lie. You'll LOVE it.", 'Pregúntame algo. Te miento. Te va a ENCANTAR.'),
      pose: BEAMING,
    },
  ],
  dizzy: [
    {
      write: t(
        "you catch them all. it's nice, when somebody listens.",
        'las atrapas todas. qué bonito es que alguien escuche.',
      ),
      pose: SOFT,
    },
    {
      say: t('They look so small once you CATCH them.', 'Se ven tan chiquitas cuando las ATRAPAS.'),
      pose: CONTENT,
    },
    {
      say: t('Do my lies GLOW? How do you FIND them?', '¿Mis mentiras BRILLAN? ¿Cómo las ENCUENTRAS?'),
      pose: AMAZED,
    },
    {
      write: t("you're faster than my mouth. nobody ever was.", 'le ganas a mi boca. nadie le había ganado.'),
      pose: SOFT,
    },
    {
      write: t('that one was a good lie. you were better.', 'esa era una buena mentira. tú fuiste mejor.'),
      pose: SOFT,
    },
  ],
};

/** You took a card without a lie on it while she was lying about another one: your row has come to its end. */
export const gotAway: Barks = {
  cool: [
    { say: t('Your streak? Mommy put it in the WASH.', '¿Tu racha? Mami la puso a LAVAR.'), pose: SMUG },
    { say: t('Slipped right past you.~ Like SOAP.', 'Se te resbaló.~ Como JABÓN.'), pose: SMUG },
    { say: t('Somebody blinked. It was not MOMMY.~', 'Alguien parpadeó. Y no fue MAMI.~'), pose: BEAMING },
    {
      say: t('And there goes the streak, sweetie. WAVE.', 'Y ahí va la racha, mi cielo. DESPÍDETE.'),
      pose: BEAMING,
    },
    { say: t('And the row is gone. Mommy SWEPT.', 'Y adiós racha. Mami ya BARRIÓ.'), pose: SMUG },
  ],
  giggly: [
    {
      say: t('Ha! One of mine got AWAY!~ Which one?', '¡Ja! ¡Se me escapó UNA!~ ¿Cuál era?'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    { write: t('one got past you. i almost waved.', 'se te pasó una. casi te hago señas.'), pose: SOFT },
  ],
};
