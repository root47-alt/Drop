import { SIGNED } from './night0.ts';
import { t } from './t.ts';
import type { NightScript } from './types.ts';

/**
 * One long hand. Only the mouth you drew is acting, everything else about her is real.
 * Body note: ant 'right' means her antennae lean to the window. Nobody ever mentions it. Body 'gone' with open eyes: she is outside.
 * After { fx: 'camera' } the drawing stands in for every mouth shape. The names still choose her hum (laugh, grin) and are what
 * you see if nothing was drawn. Never name 'none' after that point: it would hide the drawing.
 * There are no "won" and "lost" barks on purpose: the endings speak first. Nor "called" and "asks": nothing about her can be
 * caught tonight and she does not ask about single cards, so nobody would ever hear them.
 */
export const night7: NightScript = {
  id: 7,
  title: t('The last hand', 'La última mano'),
  clock: '3:04',
  enter: [
    { pose: { body: 'gone', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' } },
    { tell: t('3:04. The window is open. She is standing on the last centimeter of outside.', 'Las 3:04. La ventana está abierta. Ella está parada en el último centímetro de afuera.'), meanwhile: [{ fx: 'wind' }, { at: 0.55 }, { fx: 'near' }] },
    { write: t('can i?', '¿puedo?') },
    { ask: [
      { t: t('Yes.', 'Sí.'), then: [{ tell: t('She comes in so quietly that the curtain does not notice.', 'Ella entra con tan poco ruido que la cortina no se entera.'), meanwhile: [{ fx: 'far' }, { at: 0.3 }, { pose: { body: 'back', eyes: 'calm', ant: 'calm', wings: 'calm' } }] }] },
      { t: t('You can always come in.', 'Siempre puedes entrar.'), do: { att: 1 }, then: [
        { write: t('no, let me ask. i practiced all day.', 'no, déjame preguntar. practiqué todo el día.'), pose: { eyes: 'wide', ant: 'up' } },
        { tell: t('She asks again. You say yes again. It goes even better the second time.', 'Ella pregunta otra vez. Le dices que sí otra vez. La segunda sale todavía mejor.') },
      ] },
      { t: t('Not yet.', 'Todavía no.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { write: t('ok. tell me when.', 'ok. tú me avisas.'), pose: { eyes: 'calm', ant: 'calm' } },
        { tell: t('She waits. She has gotten very good at it.', 'Ella espera. Ya le sale muy bien.') },
        { tell: t('You wash a cup that is already clean. Then you nod.', 'Lavas una taza que ya estaba limpia. Luego dices que sí con la cabeza.') },
        { write: t('you say no to me. so when you say yes i believe it.', 'me dices que no. por eso, cuando dices que sí, te creo.'), pose: { eyes: 'happy' } },
      ] },
    ] },
    { fx: 'far' }, { pose: { body: 'back', eyes: 'calm', ant: 'calm', wings: 'calm' }, ms: 600 }, { pose: { body: 'sit' }, ms: 300 }, // no flap on the way in
    { tell: t('The notebook is still on the table. She signs in.', 'La libreta sigue en la mesa. Ella se registra.'), meanwhile: [{ at: 0.3 }, { book: [SIGNED.lamp] }] },
    { write: SIGNED.toast, on: 'book', above: [SIGNED.lamp] },
    { tell: t('The line above it is hers too. It says "the lamp".', 'La línea de arriba también es suya. Dice "la lámpara".') },
    { fx: 'no-book' },
    { tell: t('The lamp gets two pats, the kind people get when they retire.', 'La lámpara recibe dos palmaditas, de esas que se dan cuando alguien se jubila.'), meanwhile: [{ fx: 'pat-lamp' }] },
    { wait: 700 },
    { if: { why: 'sleep' }, then: [
      { write: t("the first night you said you can't sleep.", 'la primera noche dijiste que no puedes dormir.'), pose: { eyes: 'calm', ant: 'calm' } },
      { write: t('you can. i was on your ceiling.', 'sí puedes. yo estaba en tu techo.'), pose: { eyes: 'sly', ant: 'up' } },
    ] },
    { if: { why: 'dark' }, then: [
      { write: t("the first night you said you don't like the dark.", 'la primera noche dijiste que no te gusta la oscuridad.'), pose: { eyes: 'calm', ant: 'calm' } },
      { write: t('you have very good manners in it. ask the chair.', 'a oscuras tienes muy buenos modales. pregúntale a la silla.'), pose: { eyes: 'sly', ant: 'up' } },
    ] },
    { if: { why: 'waiting' }, then: [
      { write: t('the first night you said you were waiting for something.', 'la primera noche dijiste que esperabas algo.'), pose: { eyes: 'calm', ant: 'calm' } },
      { write: t('i said it was me. i never checked.', 'dije que era yo. nunca pregunté.'), pose: { eyes: 'away', ant: 'droop' } },
    ] },
    { if: { flag: 'noticed' }, then: [{ write: t('you took the bad one last night. i thought about it all day. in a tree.', 'anoche te llevaste la mala. lo pensé todo el día. en un árbol.'), pose: { eyes: 'calm', ant: 'calm' } }] },
    { write: t("it's the last hand. i'd like to be loud for it. on purpose this time.", 'es la última mano. quiero hacer ruido. esta vez a propósito.'), pose: { eyes: 'calm', ant: 'calm' } },
    { tell: t('She puts the lipstick in your hand.', 'Te pone el labial en la mano.') },
    { write: t('it says twenty-four hours. we only need one.', 'dice veinticuatro horas. nos alcanza con una.') },
    { write: t("draw me one that's having a good time.", 'dibújame una que la esté pasando bien.'), pose: { eyes: 'closed', body: 'lean' } },
    { fx: 'camera' }, { pose: { body: 'sit', eyes: 'wide', mouth: 'smile', ant: 'up' }, ms: 600 },
    { show: 'spoon' },
    { tell: t('She looks at it in a spoon. It takes a while. It is a small spoon.', 'Se mira en una cuchara. Tarda un rato. Es una cuchara chica.') },
    { show: null }, { fx: 'music' }, { pose: { body: 'sit', eyes: 'wide', mouth: 'laugh', ant: 'up', wings: 'open' }, ms: 300 },
    { say: t('Mommy looks like a BUS!~ I LOVE it.', '¡Mami parece un AUTOBÚS!~ Me ENCANTA.'), near: 'smile' },
    { ask: [
      { t: t('Which bus?', '¿Qué autobús?'), then: [{ say: t('The NINE. It stops right at your window.', 'El NUEVE. Para justo en tu ventana.'), pose: { eyes: 'happy', mouth: 'grin', wings: 'flap' } }] },
      { t: t("It's a bit crooked.", 'Quedó un poco torcida.'), then: [{ say: t("Crooked? It's going around a CORNER.", '¿Torcida? Está dando la VUELTA.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up' } }] },
      { t: t('It suits you, Mommy.', 'Te queda bien, Mami.'), do: { att: 1 }, then: [{ if: { flag: 'thanked' },
        then: [{ say: t('Thank YOU, lampy!~ See? No FRIDGE.', '¡Gracias a TI, lamparita!~ ¿Ves? Sin REFRIGERADOR.'), pose: { eyes: 'happy', mouth: 'smile', ant: 'up', blush: 0.6 } }], // night 3: "Thank you, Mommy." sent her to stand in front of it
        else: [{ say: t("I KNOW!~ Mommy's going to wear it OUT.", '¡Ya SÉ!~ Mami se la lleva PUESTA.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'right', blush: 0.6 } }] }] },
    ] },
    { tell: t('She is loud again. It is the kind of loud people are in the shower.', 'Ella vuelve a hacer ruido. Es el ruido que hace la gente cuando canta en la ducha.') },
    { say: t("You drew this all by YOURSELF!~ Mommy's so proud. So am I.", '¡Y la dibujaste SIN AYUDA!~ Qué orgullo para Mami. Para mí también.'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'calm', wings: 'open' } },
    { say: t("Did you go to the bathroom? It's SEVEN pairs.", '¿Ya fuiste al BAÑO? Son SIETE pares.'), pose: { body: 'sit', eyes: 'happy', mouth: 'grin', ant: 'right', wings: 'open' } },
  ],
  enterAgain: [
    { pose: { body: 'gone', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' } },
    { tell: t('3:04. She is on the last centimeter of outside again. She has the spoon ready.', 'Las 3:04. Ella está otra vez en el último centímetro de afuera. Ya trae lista la cuchara.'), meanwhile: [{ fx: 'wind' }, { at: 0.55 }, { fx: 'near' }] },
    { write: t("can i? you said yes last time. i'm still asking.", '¿puedo? la otra vez dijiste que sí. aun así pregunto.') },
    { ask: [
      { t: t('Yes, again.', 'Sí, otra vez.'), then: [{ tell: t('She comes in. The curtain has gotten used to it.', 'Ella entra. La cortina ya se acostumbró.'), meanwhile: [{ fx: 'far' }, { pose: { body: 'back', eyes: 'happy', ant: 'up' } }] }] },
      { t: t('Not yet, again.', 'Todavía no, otra vez.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { write: t('ok. i brought something to do.', 'ok. traje algo que hacer.'), pose: { eyes: 'calm', ant: 'up' } },
        { tell: t('She polishes the spoon. After a while you nod. She holds up one finger and finishes the spoon.', 'Le saca brillo a la cuchara. Al rato le dices que sí. Ella levanta un dedo y termina la cuchara.') },
      ] },
    ] },
    { fx: 'far' }, { pose: { body: 'back', eyes: 'happy', ant: 'up' }, ms: 500 }, { pose: { body: 'sit' }, ms: 300 }, { book: [SIGNED.toast, SIGNED.again] },
    { write: t('lumi, 26. here for: the toast. still.', 'lumi, 26. motivo de la visita: el pan tostado. todavía.'), on: 'book', above: [SIGNED.toast, SIGNED.again] },
    { fx: 'no-book' },
    { write: t('the one you drew lasted longer than the box said. same person, please. different bus.', 'la que dibujaste duró más de lo que decía la caja. la misma persona, por favor. otro autobús.'), pose: { eyes: 'closed', body: 'lean', ant: 'calm' } },
    { fx: 'camera' }, { pose: { body: 'sit', eyes: 'wide', mouth: 'laugh', ant: 'up', wings: 'open' }, ms: 400 }, { fx: 'music' },
    { say: t('Ooh! This one goes to the BEACH!~ Mommy packed TOAST!', '¡Uy! ¡Este va a la PLAYA!~ ¡Mami ya hizo el PAN TOSTADO!'), near: 'smile' },
    { say: t("Seven pairs. We know how it ends. Don't tell MOMMY.", 'Siete pares. Ya sabemos cómo termina. No le digas a MAMI.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'right', wings: 'open' } },
  ],
  won: [null],
  lost: [null],
  leave: [],
  barks: {
    deal: [
      { say: t("All ABOARD!~ Mommy's driving. I never got a LICENSE.", '¡Todo el mundo a BORDO!~ Maneja Mami. Yo no tengo LICENCIA.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
      { say: t('Evening, MOON. Sit anywhere.', 'Buenas noches, LUNA. Siéntate donde quieras.'), pose: { eyes: 'away', mouth: 'smile', ant: 'right' } },
      { say: t("Mommy's back by popular DEMAND!~ I DEMANDED it.", '¡Mami vuelve a petición del PÚBLICO!~ El público soy YO.'), pose: { eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'open' } },
    ],
    last: [
      { say: t('Who turned the MUSIC down?', '¿Quién bajó la MÚSICA?'), pose: { eyes: 'wide', ant: 'right', wings: 'fold' } },
      { say: t('We have ALL night, lampy! What time is it?', '¡Tenemos TODA la noche, lamparita! ¿Qué hora es?'), pose: { eyes: 'away', ant: 'right', wings: 'calm' } },
    ],
    youTook: [
      { say: t('Lucky LAMPY! Mommy saved you the WINDOW seat!', '¡Qué suerte, LAMPARITA! ¡Mami te guardó la VENTANILLA!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'calm', wings: 'flap' } },
      { say: t("Look, a MOON! Wave to the nice moon.~ That's ENOUGH.", '¡Mira, una LUNA! Saluda a la señora.~ SUFICIENTE.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'right', body: 'lean' } },
      { say: t("Don't blame ME! You drew MOMMY!", '¡A mí no me MIRES! ¡A Mami la dibujaste TÚ!'), pose: { eyes: 'closed', mouth: 'laugh', ant: 'twitch', wings: 'fold' } },
    ],
    youDodged: [
      { say: t('BOO! That was MOMMY. Well played! That was ME.', '¡BUU! Esa fue MAMI. ¡Bien jugado! Esa fui YO.'), pose: { eyes: 'closed', mouth: 'laugh', ant: 'droop', wings: 'fold' } },
      { say: t("You've read me all week and I'm only one PAGE!", '¡Llevas toda la semana leyéndome y soy una sola PÁGINA!'), pose: { eyes: 'wide', mouth: 'open', ant: 'up' } },
      { say: t("This mouth is an HOUR old. It'll say anything.", 'Esta boca tiene una HORA de vida. Dice cualquier cosa.'), pose: { eyes: 'away', mouth: 'wobble', ant: 'calm', wings: 'flap' } },
      { say: t('You play like someone who had a good TEACHER.~ Go on. SAY it.', 'Juegas como quien tuvo una buena MAESTRA.~ Anda. DILO.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up', body: 'lean' } },
    ],
    sheTook: [
      { say: t("Just like the bus. It comes when you're not LOOKING.", 'Igualito que el autobús. Llega cuando no MIRAS.'), pose: { eyes: 'closed', mouth: 'grin', ant: 'droop', wings: 'droop' } },
      { say: t('Give it here. You looked TIRED.', 'Dámela. Tenías cara de CANSANCIO.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'calm', body: 'lean' } },
    ],
    sheDodged: [
      { say: t('HA! Not my stop!', '¡JA! ¡Esa no es mi parada!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'right', wings: 'open' } },
      { say: t('Mommy would like to thank my left antenna.~ And TOAST.', 'Mami quiere agradecerle a mi antena izquierda.~ Y al PAN.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'left', body: 'back' } },
      { say: t('Was this seat TAKEN? It is NOW.~', '¿Este asiento estaba OCUPADO? AHORA sí.~'), pose: { eyes: 'sly', mouth: 'grin', ant: 'up', body: 'lean' } },
    ],
    fed: [
      { write: t("one less. you're getting good at this.", 'una menos. ya le estás agarrando la mano.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'open' } },
      { write: t('thank you. now we can see out.', 'gracias. ahora se ve hacia afuera.'), pose: { eyes: 'away', mouth: 'smile', ant: 'right', wings: 'calm' } },
    ],
    thrice: [
      { say: t('The moon and I have a BET on that one.', 'La luna y yo hicimos una APUESTA por esa.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'right' } },
      { say: t("You're tucking it in, lampy. It's a CARD.", 'La estás arropando, lamparita. Es una CARTA.'), pose: { eyes: 'happy', mouth: 'smile', ant: 'calm', body: 'lean' } },
    ],
  },
};
