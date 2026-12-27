import { t } from './t.ts';
import type { Beat, NightScript } from './types.ts';

/** After the last hand, won or lost. The score on the tube is the real one. */
const outOfPaper: Beat = { tell: t('She has run out of paper. She writes the score on the cardboard tube.', 'Se le acabó el papel. Ella anota el resultado en el tubo de cartón.'), pose: { look: 'table' }, meanwhile: [{ at: 0.45 }, { fx: 'tube' }] };

/**
 * Night 4. Her report has times on it, so that the last line of the night (3:02) lands on the first one (3:03).
 * She arrives in the line the player drew on night 3 and takes it off at { fx: 'click' }. From then on the mouth is her own work.
 * Body note: ant 'right' means her antennae lean to the window, as on the other nights. Here in the silence with the moon,
 * when her finger finds the brightest bulb, at every kiss and on the way out. Nobody mentions it.
 * The window opens with the first line and closes late, when the loud sentence has not come. No { fx: 'wind' } tonight: her last line says there is none.
 * Her report stands on a strip of toilet paper beside her ({ write: …, on: 'roll' }) and gets longer all night. What she forgets is one square of it.
 * Nobody says the word love tonight, not even in a bark. That is what is missing at the end.
 */
export const night4: NightScript = {
  id: 4,
  title: t("I've been watching you", 'Te he estado observando'),
  clock: '3:03',
  enter: [
    { pose: { body: 'gone' } }, { fx: 'window-open' },
    { tell: t('3:03. The window is open. You opened it for the air.', 'Las 3:03. La ventana está abierta. La abriste para que entre aire.') },
    { fx: 'dust' },
    { tell: t('A little dust lands on your shoulder. Then, slowly and head first, the rest of her.', 'Te cae un poco de polvo en el hombro. Después, despacio y de cabeza, el resto de ella.') },
    { fx: 'pat' }, // she is still out of sight: only the picture nods
    { tell: t('Two pats on the head. They come from the ceiling.', 'Dos palmaditas en la cabeza. Vienen del techo.') },
    { say: t("LAMPY!~ ...Don't turn around. Mommy's making an ENTRANCE.", '¡LAMPARITA!~ ...No voltees. Mami está haciendo su ENTRADA.') },
    // From here to the thud she hangs upside down. A pout is a smile the wrong way up.
    { pose: { body: 'sit', eyes: 'sly', mouth: 'pout', ant: 'droop', wings: 'droop' }, ms: 900 },
    { tell: t('You turn around. Upside down, the smile you drew looks like a complaint.', 'Volteas. De cabeza, la sonrisa que le dibujaste parece una queja.') },
    { tell: t('"How long were you up there?" you ask.', '"¿Cuánto tiempo llevas ahí arriba?", preguntas.') },
    { say: t('What DAY is it?', '¿Qué DÍA es hoy?'), pose: { eyes: 'wide' } },
    { wait: 500 }, { fx: 'thud' },
    { pose: { body: 'flop', eyes: 'closed', mouth: 'smile', ant: 'twitch', wings: 'flap' }, ms: 700 },
    { say: t('I only came back for my umbrella. For a MINUTE.', 'Solo regresé por mi paraguas. Un MINUTO.'), pose: { body: 'sit', eyes: 'away', ant: 'flat', wings: 'fold' } },
    { tell: t('The umbrella is two meters away. It has been two meters away all evening.', 'El paraguas está a dos metros. Lleva toda la noche a dos metros.') },
    { if: { flag: 'ruleDoor' }, then: [{ say: t('The door is for coming IN. Mommy came DOWN.', 'La puerta es para ENTRAR. Mami BAJÓ.'), pose: { eyes: 'closed', ant: 'up', wings: 'open' } }] },
    { if: { flag: 'ruleTomorrow' }, then: [{ say: t('You said come back tomorrow. I came back YESTERDAY. To be safe.', 'Dijiste que volviera mañana. Volví AYER. Por si acaso.'), pose: { eyes: 'happy', ant: 'up', wings: 'open' } }] },
    { if: { flag: 'ruleClothes' }, then: [{ say: t('And Mommy ate NOTHING. Go on. Count your sweaters.', 'Y Mami no se comió NADA. Anda. Cuenta tus suéteres.'), pose: { eyes: 'cross', ant: 'up', wings: 'fold' } }] },
    { ask: [
      { t: t('You were texting me from there?', '¿Me escribías desde ahí?'), then: [
        { say: t("Mommy saw your FACE when it buzzed.~ It's in the report.", 'Mami te vio la CARA cuando sonó.~ Está en el informe.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'flap' } },
      ] },
      { t: t('You could have said hello.', 'Podías haber saludado.'), do: { trust: 1 }, then: [
        { say: t("I told the LAMP. I thought she'd pass it on.", 'Le avisé a la LÁMPARA. Pensé que te iba a decir.'), pose: { eyes: 'calm', mouth: 'pout', ant: 'twitch' } },
      ] },
      { t: t('What did you do up there?', '¿Qué hiciste ahí arriba?'), do: { att: 1 }, then: [
        { say: t("There's a crack that looks like a DUCK. We got to talking.", 'Hay una grieta que parece un PATO. Nos pusimos a conversar.'), pose: { eyes: 'away', mouth: 'smile', ant: 'droop' } },
      ] },
    ] },
    { fx: 'page' }, { show: 'report' },
    { tell: t('She has written a report about you. On toilet paper. It reaches the door.', 'Escribió un informe sobre ti. En papel higiénico. Llega hasta la puerta.') },
    { show: null },
    { if: { flag: 'thanked' }, then: [
      { write: t('last night. says thank you. uses the title.', 'anoche. me da las gracias. con título y todo.'), on: 'roll', pose: { eyes: 'away', ant: 'twitch', blush: 0.6 } },
      { write: t('i had to go and look at the fridge. the fridge was no help.', 'tuve que ir a ver al refrigerador. tampoco supo qué decir.'), on: 'roll' },
    ] },
    { write: t('1:10. opens the fridge for the ninth time. takes nothing. just looks at her.', '1:10. abre el refrigerador por novena vez. no saca nada. solo la mira a ella.'), on: 'roll', pose: { eyes: 'cross', ant: 'flat', wings: 'calm' } },
    { write: t("1:55. falls asleep for six minutes. says 'hm'. i nearly answered.", "1:55. se duerme seis minutos. dice 'hm'. casi le contesto."), on: 'roll', pose: { eyes: 'away', ant: 'droop' } },
    { fx: 'no-roll' },
    { say: t('You only trust me when I LIE. New plan.', 'Solo confías en mí cuando MIENTO. Plan nuevo.'), pose: { eyes: 'sly', ant: 'up', body: 'lean' } },
    { say: t('And no peeking, lampy.~ Mommy has eyes on her WINGS.', 'Y sin espiar, lamparita.~ Mami tiene ojos hasta en las ALAS.'), pose: { eyes: 'sly', ant: 'twitch', wings: 'open' } },
    { pose: { body: 'turn', ant: 'calm' }, ms: 700 },
    { tell: t('She does. When she turns around, you count four. Three are on you. One is on the lamp.', 'Es cierto. Cuando se da la vuelta, cuentas cuatro. Tres te miran a ti. Uno mira la lámpara.'), meanwhile: [{ at: 0.35 }, { fx: 'wing-eyes' }, { at: 0.8 }, { fx: 'wing-eye-lamp' }] },
    { tell: t('Taking off the line you drew is the slow part.', 'Lo más lento es quitarse la línea que le dibujaste.') },
    { fx: 'click' },
    { tell: t('The new one goes on without a mirror, the way people sign for packages.', 'La nueva se la pinta sin espejo, como quien firma para recibir un paquete.') },
    { pose: { body: 'sit', eyes: 'calm', mouth: 'grin', ant: 'up', wings: 'open' }, ms: 500 },
    { say: t("There.~ Now even I don't know what Mommy's SAYING.", 'Listo.~ Ahora ni yo sé qué dice MAMI.'), near: 'grin', pose: { eyes: 'wide', ant: 'twitch' } },
    { say: t("And YOU get the Blackout first. Look at Mommy when you're lying.~ Pick an EYE.", 'Y el Apagón te toca a TI primero. Mira a Mami cuando mientas.~ Escoge un OJO.'), pose: { eyes: 'sly', ant: 'up', body: 'lean' } },
  ],
  enterAgain: [
    { pose: { body: 'gone' } }, { fx: 'window-open' },
    { tell: t('3:03. The window is open and there is a cushion on the floor behind you. You do not look up.', 'Las 3:03. La ventana está abierta y detrás de ti hay un cojín en el piso. No miras hacia arriba.') },
    { fx: 'fall' }, { fx: 'thud' },
    { pose: { body: 'flop', eyes: 'wide', mouth: 'open', ant: 'twitch', wings: 'flap' }, ms: 500 },
    { tell: t('She lands next to it.', 'Ella cae al lado.') },
    { say: t('You KNEW! Who told you?', '¡Lo SABÍAS! ¿Quién te dijo?') },
    { tell: t('One of her wings has been hanging in front of the clock since supper.', 'Una de sus alas cuelga delante del reloj desde la cena.') },
    { fx: 'page' },
    { write: t("new report. 1:10. the fridge again. i'm trying to be nice about it.", 'informe nuevo. 1:10. otra vez el refrigerador. estoy tratando de tomarlo bien.'), on: 'roll', pose: { body: 'sit', eyes: 'closed', mouth: 'flat', ant: 'flat', wings: 'fold' } },
    { if: { flag: 'thanked' }, then: [{ write: t('last night. says thank you, title and all. i had the fridge open and everything. i was not ready.', 'anoche. me da las gracias, con título y todo. yo ya tenía abierto el refrigerador. no estaba lista.'), on: 'roll', pose: { eyes: 'away', ant: 'twitch', blush: 0.6 } }] },
    { fx: 'no-roll' },
    { say: t('YOU take the Blackout first, lampy.~ Mommy had it all WEEK.', 'Hoy el Apagón te toca a TI, lamparita.~ Mami lo tuvo toda la SEMANA.'), pose: { eyes: 'sly', mouth: 'grin', ant: 'droop' } },
  ],
  before: [
    null,
    [
      { say: t("Mommy's going to read to you.~ Chapter two. Your HANDS.", 'Mami te va a leer un ratito.~ Capítulo dos. Tus MANOS.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'up' }, meanwhile: [{ at: 0.55 }, { fx: 'roll' }] },
      { if: { again: true }, then: [
        { write: t("still holds the cards like a sandwich. it's a better sandwich now.", 'sigue agarrando las cartas como un sándwich. ahora es un sándwich mejor.'), on: 'roll', pose: { body: 'sit', eyes: 'calm', ant: 'calm' } },
        { write: t('{habit}', '{habit}'), on: 'roll' },
        { write: t("looks at me before picking one. every time. i've stopped turning around.", 'me mira antes de elegir. siempre. ya no me doy la vuelta.'), on: 'roll', pose: { eyes: 'away', ant: 'droop' } },
        { say: t("Don't look at me NOW. I'm reading about you looking.", 'No me mires AHORA. Estoy leyendo cómo me miras.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'up', wings: 'flap' } },
        { ask: [
          { t: t('Read it again.', 'Léelo otra vez.'), do: { att: 1 }, then: [
            { write: t('looks at me before picking one. every time. this time too.', 'me mira antes de elegir. siempre. esta vez también.'), on: 'roll', pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' } },
          ] },
          { t: t('You look at me too.', 'Tú también me miras.'), do: { trust: 1 }, then: [
            { say: t("That's RESEARCH. It's only forty SQUARES.", 'Eso es INVESTIGACIÓN. Son apenas cuarenta CUADRITOS.'), pose: { eyes: 'away', mouth: 'pout', ant: 'up', wings: 'fold' } },
          ] },
          { t: t('What was behind you?', '¿Qué había detrás de ti?'), then: [
            { say: t('The FRIDGE. Imagine my evening.', 'El REFRIGERADOR. Imagínate mi noche.'), pose: { eyes: 'cross', mouth: 'flat', ant: 'flat' } },
          ] },
        ] },
      ], else: [
        { write: t('holds the cards with both hands, like a sandwich.', 'agarra las cartas con las dos manos, como un sándwich.'), on: 'roll', pose: { body: 'sit', eyes: 'calm', ant: 'calm' } },
        { write: t('{habit}', '{habit}'), on: 'roll' },
        { write: t('looks at me before picking one. every time. i turned around to see what was behind me.', 'me mira antes de elegir. siempre. me di la vuelta para ver qué había detrás.'), on: 'roll', pose: { eyes: 'away', ant: 'droop' } },
        { ask: [
          { t: t('I was looking at you.', 'Te miraba a ti.'), do: { att: 1 }, then: [
            { say: t('Well, stop it. No. CONTINUE.', 'Pues ya no me mires. No. SIGUE.'), pose: { eyes: 'fluster', mouth: 'wobble', ant: 'up', wings: 'flap', blush: 0.8 } },
          ] },
          { t: t("I'm looking for the lie.", 'Busco la mentira.'), do: { trust: 1 }, then: [
            { say: t('Did you find it? Mommy put it down SOMEWHERE.', '¿La encontraste? Mami la dejó por AHÍ.'), pose: { eyes: 'away', mouth: 'smile', ant: 'twitch' } },
          ] },
          { t: t("There's a moon behind you.", 'Detrás de ti está la luna.'), then: [
            { say: t("I KNOW. Don't make eye contact.", 'Ya SÉ. No hagas contacto visual.'), pose: { body: 'low', eyes: 'wide', mouth: 'flat', ant: 'flat', wings: 'fold' } },
          ] },
        ] },
      ] },
    ],
    [{ if: { again: true }, then: [
      { fx: 'stripe' },
      { tell: t('The moon has put its stripe across the table again. This time she leaves her cards in it.', 'La luna volvió a poner su franja de luz sobre la mesa. Esta vez ella no quita sus cartas.') },
      { say: t("It's only LOOKING. Looking is free.", 'Solo está MIRANDO. Mirar es gratis.'), pose: { body: 'sit', eyes: 'away', mouth: 'flat', ant: 'flat', wings: 'fold' } },
      { fx: 'silence' }, { pose: { eyes: 'calm', ant: 'right', wings: 'calm' } }, { wait: 1800 },
      { tell: t('You do not wait for the rest of the joke. You put some bread in.', 'No esperas el resto del chiste. Pones un pan a tostar.'), meanwhile: [{ at: 0.72 }, { fx: 'toaster' }] },
      { pose: { look: 'table' } }, { wait: 800 }, { fx: 'toast' }, { fx: 'music' },
      { say: t('GOLDEN.~ I can hear it from here.', 'DORADO.~ Se oye desde aquí.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'open' } },
      { fx: 'no-toaster' },
    ], else: [
      { fx: 'stripe' },
      { tell: t('The moon has put a stripe across the table. She moves her cards out of it. Then she sits with her back to the window, on purpose.', 'La luna puso una franja de luz sobre la mesa. Ella quita sus cartas de ahí. Luego se sienta de espaldas a la ventana, a propósito.') },
      { pose: { body: 'sit', eyes: 'closed', ant: 'flat', wings: 'fold' }, ms: 600 },
      { say: t("It keeps looking at me like I'm LATE.", 'No deja de mirarme como si yo llegara TARDE.'), pose: { eyes: 'away', mouth: 'smile', ant: 'droop' } },
      { fx: 'silence' }, { pose: { eyes: 'calm', ant: 'right' } }, { wait: 1600 },
      { tell: t('You wait for the rest of the joke.', 'Esperas el resto del chiste.') },
      { wait: 1800 },
      { fx: 'music' },
      { say: t('TOAST!~ Did you have toast today? Tell MOMMY. What color was it?', '¡PAN!~ ¿Hoy comiste pan tostado? Cuéntale a MAMI. ¿De qué color era?'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    ] }],
    [{ if: { again: true }, then: [
      { say: t('Tonight Mommy takes the SMALLEST one. Mommy has SPOKEN.', 'Hoy Mami se lleva el más CHIQUITO. Porque lo dice Mami y PUNTO.'), pose: { body: 'sit', eyes: 'closed', mouth: 'smirk', ant: 'up' } },
      { pose: { ant: 'right' } }, { fx: 'see-bulbs' }, { fx: 'that-bulb' },
      { tell: t('Her finger is already on the brightest one. She sits on that hand.', 'Su dedo ya está en el foco más brillante. Se sienta encima de esa mano.'), meanwhile: [{ at: 0.6 }, { fx: 'far' }, { fx: 'wobble' }] },
      { say: t('NOBODY in this house listens to me.', 'En esta casa NADIE me hace caso.'), pose: { eyes: 'away', mouth: 'flat', ant: 'droop' } },
    ], else: [
      { say: t('Mommy picks her lights BEFORE we play.~ It saves ARGUMENTS.', 'Mami elige sus luces ANTES de jugar.~ Así no hay PLEITOS.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'up' } },
      { pose: { ant: 'right' }, ms: 400 },
      { tell: t('She does not look up. Her finger finds the brightest bulb anyway. It always does.', 'Ella no mira hacia arriba. Su dedo encuentra el foco más brillante de todos modos. Siempre lo encuentra.'), meanwhile: [{ at: 0.3 }, { fx: 'see-bulbs' }, { pose: { hands: 'point' } }, { fx: 'that-bulb' }] },
      { ask: [
        { t: t('Why that one?', '¿Por qué ese?'), do: { trust: 1 }, then: [
          { say: t('Which one?', '¿Cuál?'), pose: { eyes: 'wide', mouth: 'flat', hands: 'point' } },
          { tell: t('She looks up at her own finger. It is news to her too.', 'Lumi mira hacia arriba, a su propio dedo. Para ella también es una novedad.'), pose: { look: 'window' /* there it is */ }, meanwhile: [{ at: 0.4 }, { fx: 'that-bulb' }] },
        ] },
        { t: t("That's my favorite.", 'Ese es mi favorito.'), then: [
          { say: t("Mine TOO!~ And Mommy says we SHARE. You've had your turn.", '¡El mío TAMBIÉN!~ Y Mami dice que hay que COMPARTIR. A ti ya te tocó.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up' } },
        ] },
        { t: t("You haven't won yet.", 'Todavía no has ganado.'), then: [
          { say: t("You said YET. That's practically a signature.", 'Dijiste TODAVÍA. Eso es casi una firma.'), pose: { eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'open' } },
        ] },
      ] },
      { fx: 'far' },
    ] }],
  ],
  won: [
    [
      { fx: 'page' },
      { write: t("3:20. wins. doesn't gloat. suspicious.", '3:20. gana. no presume. qué raro.'), on: 'roll', pose: { eyes: 'sly', ant: 'twitch' } },
    ],
    [
      { fx: 'page' },
      { write: t('3:41. wins. hides the smile badly. we have that in common.', '3:41. gana. esconde mal la sonrisa. en eso nos parecemos.'), on: 'roll', pose: { eyes: 'calm', ant: 'up' } },
    ],
    null,
    [outOfPaper],
  ],
  lost: [
    [
      { fx: 'page' },
      { write: t("3:20. loses. hasn't thrown me out. good sign.", '3:20. pierde. no me ha echado. buena señal.'), on: 'roll', pose: { eyes: 'away', ant: 'up' } },
    ],
    [
      { fx: 'page' },
      { write: t('3:41. loses. looked at me, not at the lights. check this.', '3:41. pierde. me miró a mí, no a las luces. revisar esto.'), on: 'roll', pose: { eyes: 'wide', ant: 'calm' } },
    ],
    null,
    [outOfPaper],
  ],
  leave: [
    { fx: 'dawn' },
    { tell: t('The sky turns the color of weak tea.', 'El cielo se pone color té aguado.'), pose: { body: 'low', eyes: 'calm', look: 'window', ant: 'droop', wings: 'calm' } },
    { say: t('Mommy was early tonight.~ One minute. Or since SUPPER.', 'Hoy Mami llegó temprano.~ Un minuto. O desde la CENA.'), pose: { body: 'sit', eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'open' } },
    { say: t('Tomorrow I could come at NOON. Or not leave.', 'Mañana podría venir a MEDIODÍA. O no irme.'), pose: { eyes: 'away', ant: 'twitch', wings: 'fold' } },
    { ask: [
      { t: t('Noon is fine.', 'A mediodía está bien.'), do: { att: 1 }, then: [
        { say: t('The SUN will be there. Make it three.', 'Va a estar el SOL. Mejor a las tres.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'flat' } },
      ] },
      { t: t('Three is perfect.', 'A las tres es perfecto.'), then: [
        { say: t('Three-oh-FOUR.~ Mommy likes to keep people waiting.', 'Tres y CUATRO.~ A Mami le gusta hacerse esperar.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'up', wings: 'open' } },
      ] },
      { t: t('No. Go get some air.', 'No. Sal a tomar un poco de aire.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { say: t('Fine.', 'Está bien.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'droop', wings: 'calm' } },
        { wait: 1200 },
        { tell: t('Her antennae need another minute. The rest of her means it.', 'Sus antenas necesitan un minuto más. El resto de ella lo dice en serio.') },
      ] },
    ] },
    { pose: { body: 'turn', ant: 'right', wings: 'calm' }, ms: 500 },
    { tell: t('She says goodbye. She comes back for her umbrella. She says goodbye. She comes back for nothing.', 'Se despide. Regresa por el paraguas. Se despide. Regresa por nada.'),
      meanwhile: [{ at: 0.12 }, { pose: { body: 'gone' } }, { at: 0.36 }, { pose: { body: 'sit', eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'fold' } }, { fx: 'umbrella' }, { at: 0.62 }, { pose: { body: 'gone' } }, { at: 0.86 }, { pose: { body: 'sit', eyes: 'away', mouth: 'flat', ant: 'right', wings: 'calm' } }] },
    { pose: { body: 'turn' }, ms: 600 }, { pose: { body: 'gone' }, ms: 500 }, { wait: 1000 }, { fx: 'see-window' },
    { tell: t('There is usually something loud here. You leave the window open a little longer. For the air.', 'A estas alturas siempre hay un grito. Dejas la ventana abierta un rato más. Para que entre aire.') },
    { fx: 'window-shut' }, { fx: 'far' }, { fx: 'square' },
    { tell: t('One square of the report is still on the table. This time she really did forget something.', 'En la mesa quedó un cuadrito del informe. Esta vez sí se le olvidó algo de verdad.') },
    { fx: 'page' },
    { write: t('3:02. opens the window. there is no wind tonight.', '3:02. abre la ventana. esta noche no hay viento.'), on: 'square' },
  ],
  leaveAgain: [
    { fx: 'dawn' },
    { say: t("Mommy's been practicing her 'FINE'.~ Tell Mommy to go home. Go on.", "Mami estuvo practicando su 'ESTÁ BIEN'.~ Dile a Mami que se vaya. Anda."), pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'up' } },
    { ask: [
      { t: t('Go home, Lumi.', 'Vete a tu casa, Lumi.'), do: { trust: 1 }, then: [
        { say: t('Fine.', 'Está bien.'), pose: { body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' } },
        { tell: t('It is a perfect fine. She is so proud of it that she stays another ten minutes.', 'Le sale perfecto. Se siente tan orgullosa que se queda diez minutos más.') },
      ] },
      { t: t('Stay a little longer.', 'Quédate un poco más.'), do: { att: 1 }, then: [
        { say: t("That's not your LINE. How much longer?", 'Eso no está en el GUION. ¿Cuánto más?'), pose: { body: 'sit', eyes: 'wide', mouth: 'open', ant: 'up', wings: 'flap' } },
      ] },
    ] },
    { pose: { body: 'turn', ant: 'right', wings: 'open' }, ms: 400 }, { wait: 900 },
    { pose: { body: 'gone', eyes: 'sly', mouth: 'smile', ant: 'up' }, ms: 400 }, // she stands in the open window
    { tell: t('She stops on the sill and very clearly does not shout anything. Then she looks back, to see if you heard.', 'Se detiene en la ventana y, con toda claridad, no grita nada. Luego voltea, a ver si la oíste.') },
    { pose: { body: 'gone', eyes: 'closed' }, ms: 500 }, { fx: 'umbrella' }, { fx: 'window-shut' },
    { tell: t('The report is on the cushion. She has left it where you will find it.', 'El informe está sobre el cojín. Lo dejó donde lo vas a encontrar.') },
    { fx: 'page' },
    { write: t('3:02. puts down a cushion for me. moves it twice so it looks like an accident.', '3:02. pone un cojín para mí. lo mueve dos veces para que parezca casualidad.'), on: 'roll' },
  ],
  barks: {
    deal: [
      { say: t("Was that a YAWN, lampy? It's not even FOUR yet!", '¿Eso fue un BOSTEZO, lamparita? ¡Si no son ni las CUATRO!'), pose: { eyes: 'wide', mouth: 'open', ant: 'flat' } },
      { say: t("You said 'hm'. HM to you too, lampy.", "Dijiste 'hm'. Pues HM para ti también, lamparita."), pose: { eyes: 'happy', mouth: 'smile', ant: 'up', body: 'lean' } },
      { say: t('Hold on. The moon can see my CARDS.', 'Un momento. La luna me está viendo las CARTAS.'), pose: { eyes: 'wide', mouth: 'flat', ant: 'flat', wings: 'open' } },
      { say: t("You deal like you're feeding DUCKS.", 'Repartes como quien les echa pan a los PATOS.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'droop' } },
      { say: t("Sit up straight, lampy.~ Mommy can't see your CARDS.", 'Endereza esa espalda, lamparita.~ Mami no alcanza a ver tus CARTAS.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'twitch', body: 'lean' } },
    ],
    last: [
      { say: t("You looked at me FIRST. Again. I'm not complaining.", 'Me miraste a mí PRIMERO. Otra vez. No me quejo.'), pose: { eyes: 'away', ant: 'up' } },
      { say: t("One of these is a present for you.~ The other's a present for MOMMY.", 'Una es un regalo para ti.~ La otra es un regalo para MAMI.'), pose: { eyes: 'happy', wings: 'flap' } },
      { say: t("A whole evening on your ceiling and I have NO idea what you'll do.", 'Toda la noche en tu techo y no tengo IDEA de qué vas a hacer.'), pose: { eyes: 'wide', ant: 'droop', wings: 'fold' } },
      { say: t("Even the eyes on Mommy's WINGS can't watch this.", 'Ni los ojos de las ALAS de Mami quieren ver esto.'), pose: { eyes: 'wide', ant: 'twitch', wings: 'fold' } },
      { say: t('BREATHE. One of us should.', 'RESPIRA. Alguien tiene que hacerlo.'), pose: { eyes: 'wide', ant: 'twitch', body: 'low' } },
    ],
    youTook: [
      { say: t("Hold that face!~ Mommy's putting it on the FRIDGE.", '¡No muevas la cara!~ Mami la va a pegar en el REFRIGERADOR.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', body: 'low' } },
      { say: t("'Look sorry.' Oh. I wasn't supposed to read that OUT.", "'Poner cara de pena.' Ay. Eso no se leía en VOZ ALTA."), pose: { eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'flap' } },
      { say: t("Your chair got shorter. Mommy hasn't MOVED.", 'Se encogió tu silla. Mami no se ha MOVIDO.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'up', wings: 'flap' } },
      { say: t("That's SCIENTIFIC joy. It doesn't count.", 'Es alegría CIENTÍFICA. No cuenta.'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'twitch', wings: 'open' } },
    ],
    youDodged: [
      { say: t("You've ruined a whole METER of research.", 'Me arruinaste un METRO entero de investigación.'), pose: { eyes: 'wide', mouth: 'flat', ant: 'twitch' } },
      { say: t("I'm crossing out square six. And the DRAWING.", 'Voy a tachar el cuadrito seis. Y el DIBUJO.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'flat', body: 'low' } },
      { say: t('You did that for ATTENTION. It worked.', 'Lo hiciste para llamar la ATENCIÓN. Funcionó.'), pose: { eyes: 'away', mouth: 'pout', ant: 'up' } },
      { say: t('SEVEN hours upside down, and THIS is the thanks I get.', 'SIETE horas de cabeza por ti. ¿Y ASÍ me pagas?'), pose: { eyes: 'cross', mouth: 'open', ant: 'droop', wings: 'fold' } },
      { say: t('The report says you take the OTHER one. One of you is WRONG.', 'El informe dice que te llevas la OTRA. Aquí alguien se EQUIVOCA.'), pose: { eyes: 'sly', mouth: 'flat', ant: 'flat', wings: 'fold' } },
      { say: t('Who taught you THAT? Was it the MOON?', '¿Quién te enseñó ESO? ¿Fue la LUNA?'), pose: { body: 'back', eyes: 'wide', mouth: 'pout', ant: 'flat', wings: 'droop' } },
    ],
    called: [
      { say: t("Stop that. You're making my ELBOWS nervous.", 'Ya basta. Me pones nerviosos los CODOS.'), pose: { eyes: 'away', mouth: 'wobble', ant: 'flat', wings: 'fold' } },
      { say: t('Excuse me. Who is studying WHO?', 'Perdón. ¿Aquí quién estudia a QUIÉN?'), pose: { eyes: 'wide', mouth: 'open', ant: 'twitch', wings: 'fold' } },
      { say: t("Not yet! I wasn't READY. Look again.", '¡Todavía no! No estaba LISTA. Mira otra vez.'), pose: { eyes: 'fluster', mouth: 'wobble', ant: 'left', wings: 'flap' } },
      { say: t('The DATA! Look at the DATA! Not at ME!', '¡Los DATOS! ¡Mira los DATOS! ¡A mí NO!'), pose: { eyes: 'wide', mouth: 'open', ant: 'droop', wings: 'fold' } },
      { say: t("Don't you write that DOWN! The report is about YOU!", '¡Eso no lo ANOTES! ¡El informe es sobre TI!'), pose: { eyes: 'fluster', mouth: 'hey', ant: 'twitch', wings: 'fold', blush: 0.8 } },
    ],
    sheTook: [
      { say: t('My numbers said this one. My numbers are FIRED.', 'Mis números decían que esta. Mis números están DESPEDIDOS.'), pose: { eyes: 'closed', mouth: 'flat', ant: 'flat' } },
      { say: t('I need this one for the FOOTNOTES.', 'Esta la necesito para las notas al PIE.'), pose: { eyes: 'sad', mouth: 'smile', wings: 'droop' } },
      { say: t("I said I wouldn't be ANGRY. Give me a minute.", 'Dije que no me iba a ENOJAR. Dame un minuto.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'flat', wings: 'fold' } },
      { say: t('I had that face down as HUNGRY.', 'Esa cara la tenía anotada como HAMBRE.'), pose: { eyes: 'wide', mouth: 'flat', ant: 'droop', wings: 'droop' } },
    ],
    sheDodged: [
      { say: t('Dear report.~ Today Mommy was a GENIUS. Again.', 'Querido informe.~ Hoy Mami estuvo GENIAL. Otra vez.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'twitch' } },
      { say: t('Nothing gets past Mommy. Mommy has a TUBE.', 'A Mami no se le escapa nada. Tiene un tubo de CARTÓN.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'open' } },
      { say: t("Square four! 'Breathes funny when I'm close.' Square FOUR!", "¡Cuadrito cuatro! 'Respira raro cuando me acerco.' ¡Cuadrito CUATRO!"), pose: { eyes: 'happy', mouth: 'laugh', wings: 'flap', body: 'lean' } },
      { say: t('Mommy knew since SUPPER. You chewed like someone with a PLAN.', 'Mami lo sabía desde la CENA. Masticabas como quien tiene un PLAN.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up', body: 'back' } },
      { say: t('Have a little cry, lampy.~ Mommy brought two hundred SQUARES.', 'Llora un poquito, lamparita.~ Mami trajo doscientos CUADRITOS.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'twitch', body: 'lean' } },
    ],
    won: [
      { say: t('Of course I lost. I wrote it all upside DOWN.', 'Claro que perdí. Lo escribí todo de CABEZA.'), pose: { eyes: 'wide', mouth: 'open', ant: 'left' } },
      { say: t('What day is it? On Thursdays that counts as a DRAW.', '¿Qué día es hoy? Los jueves eso cuenta como EMPATE.'), pose: { eyes: 'sly', mouth: 'wobble', ant: 'up', wings: 'open' } },
      { say: t("That's it. I live on the CEILING now.", 'Se acabó. Ahora vivo en el TECHO.'), pose: { eyes: 'closed', mouth: 'pout', ant: 'flat', wings: 'fold' } },
      { say: t("Very GOOD, lampy. I'm writing it down. Very SMALL.", 'Muy BIEN, lamparita. Lo voy a anotar. Con letra CHIQUITITA.'), pose: { eyes: 'cross', mouth: 'smile', ant: 'droop', wings: 'fold' } },
    ],
    // Whenever she kisses a bulb her antennae lean to the window. Nobody mentions it.
    lost: [
      { say: t('Mommy hung next to this one all evening. Mommy was so GOOD.', 'Toda la noche colgada junto a esta. Mami se portó TAN bien.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'right', body: 'lean' } },
      { say: t("Thank you, MOMMY. You're welcome, Mommy.~", 'Gracias, MAMI. De nada, Mami.~'), pose: { eyes: 'happy', mouth: 'grin', ant: 'right', wings: 'open' } },
      { say: t('If all the other lamps went OUT, would you go out too? GOOD.', '¿Y si todas las lámparas se APAGAN, tú también te apagas? Así me GUSTA.'), pose: { eyes: 'sly', mouth: 'pout', ant: 'right', wings: 'fold' } },
      { say: t("Ooh, this one's burning UP. Mommy will kiss it BETTER.~", 'Uy, esta está ardiendo en FIEBRE. Ven con Mami. Sana, sana, colita de RANA.~'), pose: { eyes: 'sad', mouth: 'smile', ant: 'right', body: 'lean' } },
      { say: t('Thirsty since supper. Your ceiling has terrible SERVICE.', 'Tengo sed desde la cena. En tu techo el SERVICIO es pésimo.'), pose: { eyes: 'wide', mouth: 'open', ant: 'right', wings: 'flap' } },
    ],
    fed: [
      { write: t('i lost count just now. it was nice.', 'acabo de perder la cuenta. se sintió bien.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' } },
      { write: t('i can see you better like this. less glare.', 'así te veo mejor. menos reflejo.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', body: 'lean' } },
      { write: t("this part isn't going in the report.", 'esta parte no va en el informe.'), pose: { eyes: 'closed', mouth: 'flat', ant: 'calm', wings: 'open' } },
    ],
    thrice: [
      { say: t("Third time.~ It's going on Mommy's GRAPH.", 'Tercera vez.~ Esto va a la GRÁFICA de Mami.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' } },
      { say: t("Same card, same face. Mommy's running out of PAPER.", 'La misma carta, la misma cara. A Mami se le acaba el PAPEL.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'flat' } },
      { say: t("Put that down, lampy. Mommy KNOWS where it's been.", 'Deja eso, lamparita. Mami SÍ sabe por dónde anduvo.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'droop' } },
    ],
    // She has her finger on your card. The doctor, the interrogation, the mother who knows anyway.
    asks: [
      { say: t('Tell Mommy where it HURTS.~ Here? ...HERE?', 'Dile a Mami dónde te DUELE.~ ¿Aquí? ¿Y AQUÍ?'), pose: { eyes: 'calm', mouth: 'smile', ant: 'twitch', body: 'lean' } },
      { say: t('Mommy already KNOWS which one it is.~ She wants to hear it from YOU.', 'Mami ya SABE cuál es.~ Solo quiere que se lo digas TÚ.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'flat', wings: 'fold' } },
      { say: t("Is it THIS one? Tell the truth. Mommy won't be ANGRY.", '¿Es ESTA? Di la verdad. Mami no se va a ENOJAR.'), pose: { eyes: 'happy', mouth: 'smile', ant: 'flat', wings: 'calm' } },
      { say: t('The fridge HUMMED when Mommy touched this one. Interesting.', 'El refrigerador ZUMBÓ cuando Mami tocó esta. Interesante.'), pose: { eyes: 'away', mouth: 'flat', ant: 'left', wings: 'calm' } },
      { say: t("What have you got there? 'Nothing'? Then Mommy will take the NOTHING.", "¿Qué tienes ahí? ¿'Nada'? Pues Mami se lleva la NADA."), pose: { eyes: 'sly', mouth: 'pout', ant: 'up', body: 'lean' } },
      { say: t("This one? Don't tell me. TELL me.", '¿Esta? No me digas. DIME.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', body: 'lean' } },
      { say: t("Look Mommy in the eye.~ No, the other one. That one's WORKING.", 'Mira a Mami a los OJOS.~ No, a los otros. Estos están TRABAJANDO.'), pose: { eyes: 'sly', mouth: 'flat', ant: 'up', body: 'lean' } },
      { say: t("You're holding this one with your whole FACE.", 'Esta la agarras con toda la CARA.'), pose: { eyes: 'calm', mouth: 'smirk', ant: 'up' } },
      { say: t('Somebody just GULPED. I think it was me.', 'Alguien tragó SALIVA. Creo que fui yo.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'flat', wings: 'fold' } },
    ],
  },
};
