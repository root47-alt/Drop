/** A night that she survives. Either she comes again, or the run is over. */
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

/** She is still awake after the last round. She holds up the lamp that she takes home, whatever she says. */
export const stillSober: Barks = {
  cool: [
    {
      say: t("It's a loan, sweetie. With INTEREST!~", 'Es un préstamo, mi cielo. ¡Con INTERESES!~'),
      pose: { ...SMUG, hands: 'dangle' },
    },
    {
      say: t("Mommy's wide awake.~ What's for BREAKFAST?", 'Mami no tiene sueño.~ ¿Qué hay de DESAYUNAR?'),
      pose: { ...LAUGHING, hands: 'dangle' },
    },
    {
      say: t(
        "This one's coming home with Mommy.~ It was the LAMP'S idea.",
        'Esta se va a casa con Mami.~ Fue idea de ELLA.',
      ),
      pose: { ...BEAMING, hands: 'dangle' },
    },
    {
      say: t("Mommy LOVES you!~ She's still taking the LAMP.", '¡Mami te QUIERE!~ Pero se lleva la LÁMPARA.'),
      pose: { ...LAUGHING, hands: 'dangle' },
    },
    {
      say: t(
        "You tried, sweetie.~ Mommy's putting it on the FRIDGE.",
        'Lo intentaste, mi cielo.~ Mami lo pega en el REFRIGERADOR.',
      ),
      pose: { ...SMUG, hands: 'dangle' },
    },
    {
      say: t(
        'Not even a YAWN, sweetie. Look. ...Stop looking.',
        'Ni un BOSTEZO, mi cielo. Mira. ...Ya no mires.',
      ),
      pose: { ...SMUG, hands: 'dangle' },
    },
    {
      say: t("Say goodbye to it, sweetie. It's moving OUT.", 'Despídete de ella, mi cielo. Se MUDA.'),
      pose: { ...BEAMING, hands: 'dangle' },
    },
  ],
  giggly: [
    {
      say: t('HA! Still up! ...Which way is UP?', '¡JA! ¡Sigo arriba! ...¿Dónde es ARRIBA?'),
      pose: { ...AMAZED, hands: 'dangle' },
    },
    {
      say: t('I won! What did I win? A LAMP! For ME!', '¡Gané! ¿Qué gané? ¡Una LÁMPARA! ¡Para MÍ!'),
      pose: { ...AMAZED, hands: 'dangle' },
    },
  ],
  dizzy: [
    {
      say: t('Mommy wins. The lamp is holding HER up.', 'Ganó Mami. La lámpara la sostiene a ELLA.'),
      pose: { ...CONTENT, hands: 'dangle' },
    },
    {
      write: t('you almost had me. the rest was stubbornness.', 'casi me duermes. lo demás fue terquedad.'),
      pose: { ...SOFT, hands: 'dangle' },
    },
    {
      say: t(
        'Which one is mine? The left one or the OTHER left?',
        '¿Cuál es la mía? ¿La izquierda o la OTRA izquierda?',
      ),
      pose: { ...AMAZED, hands: 'dangle' },
    },
    {
      write: t(
        "i'll look after it. i'm better with lamps than with cards.",
        'yo la cuido. se me dan mejor las lámparas que las cartas.',
      ),
      pose: { ...SOFT, hands: 'dangle' },
    },
  ],
};

/** Still awake, and not one lamp burns that she could take. */
export const nothingToTake: Barks = {
  always: [
    {
      say: t(
        'Not a single lamp? Sweetie, we need to TALK.',
        '¿Ni una lámpara? Mi cielo, tenemos que HABLAR.',
      ),
      pose: { ...STRICT, hands: 'chin' },
    },
    {
      say: t("You can't steal NOTHING. Mommy TRIED.", 'La nada no se puede ROBAR. Mami lo INTENTÓ.'),
      pose: { ...BLANK, hands: 'cheek' },
    },
    {
      say: t("So dark in here! Mommy's bringing a CANDLE.", '¡Qué oscuro está aquí! Mami te trae una VELA.'),
      pose: { ...STARTLED, hands: 'point' },
    },
    {
      say: t('Mommy even brought the big BAG.', 'Y eso que Mami trajo la bolsa GRANDE.'),
      pose: { ...HURT, hands: 'cheek' },
    },
    {
      say: t(
        "Even the moths have left. ...I'm the MOTH.",
        'Se fueron hasta las polillas. ...La polilla soy YO.',
      ),
      pose: { ...BLANK, hands: 'chin' },
    },
  ],
};

/**
 * The run is over. The last lamp dies in the middle of her sentence, and the rest of it never comes: the ending LIGHTS OUT
 * tells about it. Her eyes are open, because there is nothing else to see.
 */
export const lightsOut: Barks = {
  always: [
    {
      say: t('LOVE you!~ Leave the window OP...', '¡Te QUIERO!~ Deja la ventana ABIER...'),
      pose: { ...BEAMING, eyes: 'wide', hands: 'wave' },
    },
    {
      say: t(
        'Same time tomorrow.~ You bring the COOKI...',
        'Mañana a la misma hora.~ Tú pones las GALLET...',
      ),
      pose: { ...SMUG, hands: 'wave' },
    },
    {
      say: t(
        "Good game, lampy. Mommy's taking the CHAI...",
        'Buen juego, lamparita. Mami se lleva la SILL...',
      ),
      pose: { ...LAUGHING, eyes: 'sly', hands: 'wave' },
    },
    {
      say: t(
        'The SECRET to winning against Mommy? Simple. You only need...',
        '¿El SECRETO para ganarle a Mami? Muy simple. Solo necesitas...',
      ),
      pose: { ...SMUG, hands: 'pinky' },
    },
    {
      say: t(
        "There's one more fuse. Mommy hid it behind the...",
        'Queda un fusible. Mami lo escondió detrás del...',
      ),
      pose: { ...SMUG, hands: 'cheek' },
    },
    {
      say: t("Don't be scared of the DAR...", 'No le tengas miedo a la OSCURID...'),
      pose: { ...SMUG, hands: 'heart' },
    },
    { say: t('Hey! Somebody turned off the LI...', '¡Oye! Alguien apagó la LU...'), pose: STARTLED },
    {
      say: t('And THAT, lampy, is why you should never...', 'Y por ESO, lamparita, nunca hay que...'),
      pose: { ...STRICT, hands: 'point' },
    },
  ],
};

/** You have called it a night. She is not hurt at all. She holds up a lamp here, too. */
export const earlyNight: Barks = {
  cool: [
    {
      say: t('Already? Mommy just got the DESSERT out.', '¿Ya? Mami apenas iba a servir el POSTRE.'),
      pose: { ...HURT, hands: 'hold' },
    },
    { say: t('Fine. I was leaving ANYWAY.', 'Bueno. Yo ya me IBA.'), pose: { ...HURT, hands: 'hold' } },
    {
      say: t("YOU are telling MOMMY that it's late?", '¿TÚ le dices a MAMI que ya es tarde?'),
      pose: { ...STRICT, hands: 'hold' },
    },
    {
      say: t(
        'Was it something I SAID? ...It was everything I said.',
        '¿Fue algo que DIJE? ...Fue todo lo que dije.',
      ),
      pose: { ...SHY, hands: 'hold' },
    },
  ],
  giggly: [
    {
      say: t('But I was just getting GOOD at this.', 'Si apenas me estaba saliendo BIEN.'),
      pose: { ...HURT, hands: 'hold' },
    },
  ],
  dizzy: [
    {
      write: t('all right. i had no other plans, though.', 'está bien. aunque no tenía otros planes.'),
      pose: { ...SOFT, hands: 'hold' },
    },
  ],
};

/** You have called it a night, and there is no other. Nobody may finish a sentence now. */
export const earlyLightsOut: Barks = {
  always: [
    {
      say: t("Fine! Mommy didn't even WANT to pl...", '¡Bueno! Si Mami ni QUERÍA ju...'),
      pose: { ...HURT, hands: 'point' },
    },
    {
      say: t('Nobody goes home at THR...', 'Nadie se va a su casa a las TR...'),
      pose: { ...STRICT, hands: 'point' },
    },
    { say: t('Hey! We were in the middle of a ROU...', '¡Oye! ¡Estábamos a media RON...'), pose: STARTLED },
  ],
};
