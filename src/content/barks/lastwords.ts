/** She falls asleep in the middle of a sentence. The more light, the stranger what she sees last. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, STRICT, STARTLED, BLANK, SOFT, FAR_AWAY, AMAZED, CONTENT } from './faces.ts';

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
      say: t("Sleepy? Mommy doesn't even know that WOR...", '¿Sueño? Mami ni conoce esa PALAB...'),
      pose: { ...BEAMING, hands: 'cheer' },
    },
    { say: t('Here comes the TABLE.', 'Ahí viene la MESA.'), pose: AMAZED },
    {
      say: t('Mommy never falls asleep at the TAB...', 'Mami nunca se duerme en la MES...'),
      pose: { ...STRICT, hands: 'point' },
    },
    {
      say: t("You're getting sleepy. Look at your EY...", 'Te está dando sueño. Mira esos OJ...'),
      pose: { ...SMUG, hands: 'cheek' },
    },
    {
      say: t('Wake me up if anything SHIN...', 'Despiértame si algo BRIL...'),
      pose: { ...CONTENT, hands: 'cheek' },
    },
    {
      say: t('Whose turn is it? MINE? Give me one SEC...', '¿A quién le toca? ¿A MÍ? Dame un SEGUN...'),
      pose: { ...AMAZED, hands: 'chin' },
    },
    {
      say: t('One more LAMP! One MORE! One m...', '¡Otra LÁMPARA! ¡OTRA! Ot...'),
      pose: { ...BEAMING, hands: 'cheer' },
    },
    {
      say: t("I'm only resting my ANTEN...", 'Solo estoy descansando las ANTEN...'),
      pose: { ...CONTENT, hands: 'cheek' },
    },
    {
      say: t('Mommy hears you even with her eyes CLOS...', 'Mami te oye hasta con los ojos CERR...'),
      pose: { ...FAR_AWAY, hands: 'cheek' },
    },
    {
      say: t("Don't put the cards away. I'm WINN...", 'No guardes las cartas. Voy GANAN...'),
      pose: { ...BEAMING, hands: 'cheer' },
    },
    { say: t('Was this table always so COMFY?', '¿Esta mesa siempre fue tan CÓMODA?'), pose: AMAZED },
    {
      say: t('Mommy is counting to THREE. One. Two. Tw...', 'Mami cuenta hasta TRES. Uno. Dos. Do...'),
      pose: { ...AMAZED, hands: 'chin' },
    },
    {
      say: t("If Mommy falls asleep now, it's a TRI...", 'Si Mami se duerme ahorita, es un TRU...'),
      pose: { ...SMUG, hands: 'cheek' },
    },
    {
      say: t(
        "Hold my cards for a second. And don't CHEA...",
        'Sostenme las cartas un segundo. Y sin hacer TRAM...',
      ),
      pose: { ...STRICT, hands: 'point' },
    },
  ],
};

/** Twice what she can take, or more. */
export const lastWordsBright: Barks = {
  always: [
    { say: t('Two MOONS? In this room?', '¿Dos LUNAS? ¿En este cuarto?'), pose: AMAZED },
    { say: t("Oh. That's a LOT of morning.", 'Ay. Es MUCHA mañana.'), pose: { ...AMAZED, hands: 'hide' } },
    { say: t('Who turned on the WALL?', '¿Quién prendió la PARED?'), pose: AMAZED },
    { say: t('I can see my HOUSE from here.', 'Desde aquí veo mi CASA.'), pose: AMAZED },
    { say: t('Nobody ordered a SUNRI...', 'Nadie pidió un AMANEC...'), pose: { ...STARTLED, hands: 'hide' } },
    {
      say: t('I think I swallowed a BUS.', 'Creo que me tragué un AUTOBÚS.'),
      pose: { ...BLANK, hands: 'hush' },
    },
    { say: t('Is it TOMORROW already?', '¿Ya es MAÑANA?'), pose: { ...AMAZED, hands: 'cheek' } },
    {
      say: t('Who left the light on in my HEAD?', '¿Quién dejó la luz prendida en mi CABEZA?'),
      pose: { ...AMAZED, hands: 'hide' },
    },
    {
      say: t("It's so bright that I can't find my EYES.", 'Hay tanta luz que no me encuentro los OJOS.'),
      pose: AMAZED,
    },
    {
      say: t('My ears are GLOWING. Is that polite?', 'Me BRILLAN las orejas. ¿Eso es de buena educación?'),
      pose: { ...AMAZED, hands: 'cheek' },
    },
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
    {
      say: t('Everybody put on your SUNGLASSES.', 'Todos pónganse los LENTES de sol.'),
      pose: { ...AMAZED, hands: 'point' },
    },
    {
      say: t('Quick! Ask me what seven times eight IS.', '¡Rápido! Pregúntame cuánto es siete por OCHO.'),
      pose: { ...AMAZED, hands: 'cheer' },
    },
    {
      say: t('The wall is waving. Wave BACK.', 'La pared te está saludando. SALÚDALA.'),
      pose: { ...CONTENT, hands: 'wave' },
    },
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
    {
      say: t('I can hear the stars asking for QUIET.', 'Oigo a las estrellas pidiendo SILENCIO.'),
      pose: { ...AMAZED, hands: 'hush' },
    },
    { say: t('Is this what you people call NOON?', '¿A esto le dicen MEDIODÍA?'), pose: AMAZED },
    {
      say: t('Somewhere a rooster just gave UP.', 'En algún lado un gallo se acaba de RENDIR.'),
      pose: { ...AMAZED, hands: 'cheek' },
    },
  ],
};

/** A million watts at once, and many times what she can take. */
export const lastWordsOfACity: Barks = {
  always: [
    {
      say: t('That was a CITY. I swallowed a CITY.', 'Era una CIUDAD. Me tragué una CIUDAD.'),
      pose: { ...AMAZED, hands: 'hush' },
    },
    {
      say: t(
        'Every fridge in town just said HELLO.',
        'Todos los refrigeradores de la ciudad me dijeron HOLA.',
      ),
      pose: { ...AMAZED, hands: 'wave' },
    },
    {
      say: t('The power plant wants to speak to YOU.', 'La planta de luz quiere hablar CONTIGO.'),
      pose: { ...AMAZED, hands: 'point' },
    },
    {
      say: t('Careful, ships. Mommy is the LIGHTHOUSE now.', 'Cuidado, barcos. Ahora el FARO es Mami.'),
      pose: { ...CONTENT, hands: 'cheer' },
    },
    {
      write: t(
        "so this is how a whole city feels. it's very yellow in here.",
        'así se siente una ciudad entera. aquí adentro todo es amarillo.',
      ),
      pose: SOFT,
    },
  ],
};

/** A thousand million. */
export const lastWordsOfEverything: Barks = {
  always: [
    {
      say: t('I think we broke the NIGHT.', 'Creo que rompimos la NOCHE.'),
      pose: { ...AMAZED, hands: 'hide' },
    },
    {
      say: t('There. Now nobody needs a SUN.', 'Listo. Ya nadie necesita SOL.'),
      pose: { ...CONTENT, hands: 'cheer' },
    },
    {
      say: t('Somebody very far away just made a WISH.', 'Alguien, muy lejos, acaba de pedir un DESEO.'),
      pose: { ...AMAZED, hands: 'heart' },
    },
    {
      write: t(
        "you can see everything from here. you're in the middle.",
        'desde aquí se ve todo. tú estás en medio.',
      ),
      pose: SOFT,
    },
  ],
};
