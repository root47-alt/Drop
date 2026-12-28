/** How a night ends: she falls onto the table, or she does not. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import type { Pose } from '../types.ts';
import {
  SMUG,
  BEAMING,
  LAUGHING,
  STRICT,
  STARTLED,
  BLANK,
  SOFT,
  FAR_AWAY,
  AMAZED,
  CONTENT,
} from './faces.ts';

/** Her last words before she falls onto the table. Short, or she does not get to the end. */
export const lastWords: Barks = {
  always: [
    {
      say: t('So this moth walks into a LAMP...', 'Llega una polilla a una LÁMPARA y...'),
      pose: { ...BEAMING, hands: 'chin' },
    },
    { say: t('Let me just check the TABLE.', 'Solo voy a revisar la MESA.'), pose: BLANK },
    {
      say: t('Mommy has never felt BETTER.', 'Mami nunca se ha sentido MEJOR.'),
      pose: { ...BEAMING, hands: 'heart' },
    },
    {
      say: t("I'm awake. I'm awake. I'm a...", 'Estoy despierta. Estoy despierta. Es...'),
      pose: { ...AMAZED, hands: 'cheek' },
    },
    {
      say: t("Mommy's only closing ONE eye.", 'Mami solo va a cerrar UN ojo.'),
      pose: { ...SMUG, hands: 'cheek' },
    },
    { say: t('Oh, look. A PILLOW.', 'Ay, mira. Una ALMOHADA.'), pose: { ...CONTENT, hands: 'cheek' } },
    { say: t('Back in a MINUTE.', 'Vuelvo en un MINUTO.'), pose: BLANK },
    { say: t('What a nice CEIL...', 'Qué lindo TECH...'), pose: AMAZED },
    { say: t('And ANOTHER thing...', 'Y OTRA cosa...'), pose: { ...STRICT, hands: 'point' } },
    {
      say: t("Nobody touch the lamp until I'm...", 'Que nadie toque la lámpara hasta que...'),
      pose: { ...STRICT, hands: 'point' },
    },
    {
      say: t('I could do this all NIGH...', 'Yo podría seguir toda la NOCH...'),
      pose: { ...BEAMING, hands: 'cheer' },
    },
    { say: t('Here comes the TABLE.', 'Ahí viene la MESA.'), pose: AMAZED },
  ],
};

/** Twice what she can take, or more. */
export const lastWordsBright: Barks = {
  always: [
    { say: t('Two MOONS? In this room?', '¿Dos LUNAS? ¿En este cuarto?'), pose: AMAZED },
    { say: t("Oh. That's a LOT of morning.", 'Ay. Es MUCHA mañana.'), pose: { ...AMAZED, hands: 'hide' } },
    { say: t('Who turned on the WALL?', '¿Quién prendió la PARED?'), pose: AMAZED },
    { say: t('I can see my HOUSE from here.', 'Desde aquí veo mi CASA.'), pose: AMAZED },
    { say: t('Wait. Wait. WAI...', 'Espera. Espera. ESPE...'), pose: { ...STARTLED, hands: 'hide' } },
    {
      say: t('I think I swallowed a BUS.', 'Creo que me tragué un AUTOBÚS.'),
      pose: { ...BLANK, hands: 'hush' },
    },
    { say: t('Is it TOMORROW already?', '¿Ya es MAÑANA?'), pose: { ...AMAZED, hands: 'cheek' } },
  ],
};

/** Five times. */
export const lastWordsBlinding: Barks = {
  always: [
    { say: t('Tell the moon I WON.', 'Dile a la luna que GANÉ.'), pose: { ...CONTENT, hands: 'cheer' } },
    { say: t('I can see NEXT WEEK.', 'Veo la SEMANA que viene.'), pose: AMAZED },
    { say: t('So THIS is what lamps feel like.', 'Así que ESTO sienten las lámparas.'), pose: AMAZED },
    { say: t("There's light in my ELBOWS.", 'Tengo luz en los CODOS.'), pose: { ...AMAZED, hands: 'cheer' } },
    { say: t('My shadow just LEFT.', 'Se me fue la SOMBRA.'), pose: AMAZED },
  ],
};

/** Ten times and more. */
export const lastWordsOfTheSun: Barks = {
  always: [
    { say: t("Oh. So that's what the moon was FOR.", 'Ah. Para ESO era la luna.'), pose: AMAZED },
    { say: t("I'm the LAMP now.", 'Ahora la lámpara soy YO.'), pose: { ...CONTENT, hands: 'heart' } },
    { say: t('The sun is just very old TOAST.', 'El sol es puro pan TOSTADO.'), pose: AMAZED },
    { say: t('Somebody turn the DAY off.', 'Alguien apague el DÍA.'), pose: { ...FAR_AWAY, hands: 'hide' } },
    { write: t('oh. hello, everything.', 'ah. hola, todo.'), pose: AMAZED },
  ],
};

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
        "This one's coming home with Mommy.~ It ASKED.",
        'Esta se viene a casa con Mami.~ Ella lo PIDIÓ.',
      ),
      pose: { ...BEAMING, hands: 'dangle' },
    },
    {
      say: t(
        "Mommy LOVES you!~ She's still taking the LAMP.",
        '¡Mami te QUIERE!~ Igual se lleva la LÁMPARA.',
      ),
      pose: { ...LAUGHING, hands: 'dangle' },
    },
    {
      say: t(
        "You tried, sweetie.~ Mommy's putting it on the FRIDGE.",
        'Lo intentaste, mi cielo.~ Mami lo pega en el REFRIGERADOR.',
      ),
      pose: { ...SMUG, hands: 'dangle' },
    },
  ],
  giggly: [
    {
      say: t('HA! Still up! ...Which way is UP?', '¡JA! ¡Sigo arriba! ...¿Dónde es ARRIBA?'),
      pose: { ...AMAZED, hands: 'dangle' },
    },
  ],
  dizzy: [
    {
      say: t('Mommy wins. Somebody tell her KNEES.', 'Ganó Mami. Que alguien les avise a sus RODILLAS.'),
      pose: { ...CONTENT, hands: 'dangle' },
    },
    {
      write: t('you almost had me. the rest was stubbornness.', 'casi me duermes. lo demás fue terquedad.'),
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
      say: t('Not even Mommy can steal THIS.', 'Esto no lo puede robar ni MAMI.'),
      pose: { ...BLANK, hands: 'cheek' },
    },
    {
      say: t("You live like this? Mommy's bringing a CANDLE.", '¿Así vives? Mami te trae una VELA.'),
      pose: { ...STARTLED, hands: 'point' },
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
      say: t("Same time tomorrow.~ Mommy's bringing NOTH...", 'Mañana a la misma hora.~ Mami no trae NAD...'),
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
        'Beating Mommy is EASY, sweetie. You only need...',
        'Ganarle a Mami es FÁCIL, mi cielo. Solo necesitas...',
      ),
      pose: { ...SMUG, hands: 'pinky' },
    },
    {
      say: t("There's one more fuse. Mommy hid it in the...", 'Queda un fusible. Mami lo escondió en el...'),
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
