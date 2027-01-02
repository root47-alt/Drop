/** One of her had told you that it was the Blackout. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, STRICT, HURT, BLANK } from './faces.ts';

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
      say: t(
        "Mommy SAID so. She'll say it again at BREAKFAST.",
        'Mami te lo DIJO. Y te lo va a decir en el DESAYUNO.',
      ),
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
        'Por un oído te entra y por el otro te sale. Qué VENTARRÓN.',
      ),
      pose: BLANK,
    },
    {
      say: t('Mommy warned you. Mommy even used her EYEBROWS.', 'Mami te avisó. Hasta con las CEJAS.'),
      pose: STRICT,
    },
    {
      say: t('Go on, sweetie. Touch the STOVE next.', 'Ándale, mi cielo. Ahora toca la ESTUFA.'),
      pose: SMUG,
    },
    {
      say: t(
        'Do you want to hear it twice? Once was hard ENOUGH.',
        '¿Te lo digo dos veces? Con una ya me COSTÓ.',
      ),
      pose: HURT,
    },
    {
      say: t('Put it on the FRIDGE. Mommy was RIGHT.', 'Pégalo en el REFRIGERADOR. Mami tenía RAZÓN.'),
      pose: BEAMING,
    },
    {
      say: t(
        'That was the truth, sweetie. Remember its FACE.',
        'Esa era la verdad, mi cielo. Grábate su CARA.',
      ),
      pose: SMUG,
    },
  ],
};
