/** Lies in numbers: two on one card, one after the other all night long, or all of her in one round. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, LAUGHING, STRICT, HURT, SHY, STARTLED, BLANK, SOFT, FAR_AWAY } from './faces.ts';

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
  ],
  dizzy: [
    {
      write: t(
        "you catch them all. it's nice, when somebody listens.",
        'las atrapas todas. qué bonito es que alguien escuche.',
      ),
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
