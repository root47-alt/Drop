import { t } from './t.ts';
import type { Beat, NightScript } from './types.ts';

/** What stands in the notebook on your table. She signs in on night 0 and on night 7, and in the second week the old lines are still there. */
export const SIGNED = { lamp: t('lumi, 26. here for: the lamp.', 'lumi, 26. motivo de la visita: la lámpara.'), toast: t('lumi, 26. here for: the toast.', 'lumi, 26. motivo de la visita: el pan tostado.'), again: t('lumi, 26. here for: see last week.', 'lumi, 26. motivo de la visita: véase la semana pasada.') };

const inside: Beat[] = [
  { fx: 'eyes-open' }, { fx: 'window-open' }, { fx: 'wind' },
  { tell: t('Cold air comes in. Then a great deal of wing.', 'Entra aire frío. Luego entran unas alas enormes.'), meanwhile: [{ at: 0.55 }, { pose: { wings: 'open' } }] },
  { pose: { body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm' } },
  { say: t("Hi, GORGEOUS!~ Mommy's HERE.", '¡Hola, PRECIOSA!~ Ya llegó MAMI.'), pose: { eyes: 'wide', look: 'lamp' } },
  { tell: t('She is talking to the lamp.', 'Le está hablando a la lámpara.') },
  { say: t('On all night? All by YOURSELF? Does nobody even DUST you?', '¿Toda la noche prendida? ¿Tú SOLITA? ¿Y nadie te pasa ni un TRAPITO?'), pose: { eyes: 'happy', look: 'lamp', ant: 'up' } },
  { say: t('Oh.', 'Ah.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm' } },
  { say: t('You come with it.', 'Tú vienes con ella.'), pose: { eyes: 'sly', mouth: 'smirk' } },
  { say: t('Well! Mommy has TWO hands.~', '¡Bueno! Mami tiene DOS manos.~'), pose: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } },
  { fx: 'pat-lamp' }, { fx: 'pat' }, // the lamp first, then you
  { ask: [
    { t: t('Who are you?', '¿Quién eres?'), then: [{ say: t('Lumi! But everybody calls me MOMMY.~ I ASK them to.', '¡Lumi! Pero todo el mundo me dice MAMI.~ Yo se los PIDO.'), pose: { wings: 'open', eyes: 'happy', mouth: 'grin' } }] },
    { t: t("It's three in the morning.", 'Son las tres de la mañana.'), then: [{ say: t("I KNOW!~ And look at you, still UP. Mommy's so proud.", '¡Ya SÉ!~ Y tú sin DORMIR. Qué orgullo para Mami.'), pose: { eyes: 'happy', mouth: 'grin' } }] },
    { t: t("That's my lamp.", 'Esa lámpara es mía.'), then: [{ say: t('Is it?~ Then why is she looking at MOMMY like that?', '¿Ah, sí?~ ¿Y entonces por qué mira así a MAMI?'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' } }] },
  ] },
  { say: t("Mommy's not a BURGLAR, sweetie. Burglars don't sign in.", 'Mami no es LADRONA, mi cielo. Las ladronas no se registran.'), pose: { eyes: 'calm', mouth: 'pout' } },
  { fx: 'window-shut' },
  { tell: t('She takes the notebook from your table and finds a clean page.', 'Ella agarra la libreta de tu mesa y busca una hoja en blanco.'), meanwhile: [{ at: 0.7 }, { fx: 'book' }] },
  { write: SIGNED.lamp, on: 'book' },
  { fx: 'no-book' }, { show: 'id' },
  { tell: t('She leaves her ID as a deposit. In the photo she is holding toast in front of her mouth.', 'Te deja su credencial como depósito. En la foto sale con un pan tostado tapándole la boca.') },
  { show: null },
  { say: t('Why is your light still ON? Everyone else is asleep. Tell MOMMY.~', '¿Por qué tienes la luz PRENDIDA? Todo el mundo está dormido. Cuéntale a MAMI.~'), pose: { eyes: 'calm', mouth: 'smile', body: 'lean' } },
  { id: 'why', ask: [
    { t: t("I can't sleep.", 'No puedo dormir.'), do: { why: 'sleep' }, then: [{ say: t("GOOD.~ Sleep is overrated. Mommy's never once been AWAKE for it.", 'QUÉ BIEN.~ Dormir está sobrevalorado. Mami siempre se lo PIERDE.'), pose: { eyes: 'sly', mouth: 'smirk' } }] },
    { t: t("I don't like the dark.", 'No me gusta la oscuridad.'), do: { why: 'dark' }, then: [{ say: t("Mommy will sit with you.~ The dark is FINE. There's just so much of it.", 'Mami te hace compañía.~ La oscuridad está BIEN. Es que hay demasiada.'), pose: { eyes: 'away', mouth: 'smile', ant: 'flat' } }] },
    { t: t('I was waiting for something.', 'Estaba esperando algo.'), do: { why: 'waiting' }, then: [{ say: t("Well! Mommy's HERE!~ You can STOP now!", '¡Pues ya llegó MAMI!~ ¡Ya puedes DEJAR de esperar!'), pose: { eyes: 'happy', mouth: 'grin', wings: 'open' } }] },
  ] },
  { say: t("Do you play cards? Mommy plays cards. Mommy's TERRIFYING at cards.", '¿Juegas cartas? Mami sí. Mami da MIEDO jugando cartas.'), pose: { eyes: 'sly', mouth: 'grin', ant: 'droop' } },
  { fx: 'tin' },
  { tell: t('She puts a tin on the table. The cards are soft at the corners. She has been practicing on somebody. Possibly a wall.', 'Pone una lata en la mesa. Las cartas tienen las esquinas gastadas. Estuvo practicando con alguien. Quizá con una pared.') },
  { paper: t('BLACKOUT. Match the pairs. Do not be left with the odd card. Paper never lies.', 'APAGÓN. Junta los pares. No te quedes con la carta sin par. El papel nunca miente.') },
  { say: t("It's like Old Maid, but nobody calls MOMMY an old maid.", 'Es como la Solterona, pero a MAMI nadie le dice solterona.'), pose: { eyes: 'cross', mouth: 'pout' } },
];

/** Night 0 is the sample for the voice, the length and the rhythm of every other night. */
export const night0: NightScript = {
  id: 0,
  title: t('The window', 'La ventana'),
  clock: '3:04',
  enter: [
    { fx: 'black' },
    { if: { flag: 'still' }, then: [ // you slept through it once, and it has not gone away
      { fx: 'tap' },
      { pose: { body: 'gone', eyes: 'wide', look: 'lamp', mouth: 'none' } },
      { tell: t('Something taps on the glass. The same two eyes. The same lamp.', 'Algo toca el vidrio. Los mismos dos ojos. La misma lámpara.') },
    ], else: [
      { tell: t('3:04 in the morning. Every window in the city is dark. Except yours.', 'Las 3:04 de la mañana. Todas las ventanas de la ciudad están a oscuras. Menos la tuya.') },
      { fx: 'tap' },
      { tell: t('Something taps on the glass. You live on the sixth floor.', 'Algo toca el vidrio. Vives en un sexto piso.') },
      { pose: { body: 'gone', eyes: 'wide', look: 'lamp', mouth: 'none' } },
      { tell: t('Two eyes. They are not looking at you. They are looking at your lamp.', 'Dos ojos. No te miran a ti. Miran tu lámpara.') },
    ] },
    { ask: [
      { t: t('Open the window', 'Abrir la ventana'), then: inside },
      { t: t('Pretend to sleep', 'Fingir que duermes'), then: [
        { tell: t('You close your eyes. The light stays on. It is not a very good act.', 'Cierras los ojos. La luz sigue prendida. No engañas a nadie.'), meanwhile: [{ fx: 'eyes-shut' }, { at: 0.75 }, { fx: 'eyes-peek' }] },
        { fx: 'tap' }, { fx: 'tap' },
        { say: t('HELLO?~ Mommy can see you BREATHING.', '¿HOLA?~ Mami te está viendo RESPIRAR.'), pose: { eyes: 'wide', look: 'you' } },
        { ask: [
          { t: t('Open the window', 'Abrir la ventana'), then: inside },
          { t: t('Snore a little', 'Roncar un poquito'), then: [
            { fx: 'eyes-shut' },
            { say: t("Fine. Mommy will wait. Mommy's GREAT at waiting.", 'Está bien. Mami espera. Mami es BUENÍSIMA para esperar.') },
            { tell: t('She waits for eleven seconds.', 'Aguantó once segundos.') },
            { fx: 'tap' }, { fx: 'tap' }, { fx: 'tap' }, { fx: 'eyes-peek' },
            { ask: [
              { t: t('Open the window', 'Abrir la ventana'), then: inside },
              { t: t('Pull the blanket over your head', 'Taparte la cabeza con la cobija'), do: { ending: 'goodnight' } },
            ] },
          ] },
        ] },
      ] },
    ] },
  ],
  enterAgain: [
    { pose: { body: 'gone', eyes: 'happy', look: 'lamp', mouth: 'grin', ant: 'up', wings: 'open' } }, { fx: 'tap' },
    { tell: t('3:04. A tap on the glass. You had already undone the latch.', 'Las 3:04. Tocan el vidrio. Ya le habías quitado el seguro a la ventana.') },
    { fx: 'window-open' }, { fx: 'wind' }, { wait: 700 },
    { pose: { body: 'sit', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    { say: t('Hi, gorgeous!~ Hi, lampy!~ See? Mommy has no FAVORITES.', '¡Hola, preciosa!~ ¡Hola, lamparita!~ ¿Ves? Mami no tiene FAVORITOS.'), pose: { eyes: 'away' } },
    { fx: 'window-shut' },
    { write: SIGNED.again, on: 'book', above: [SIGNED.lamp, SIGNED.toast] },
    { fx: 'no-book' }, { fx: 'tin' },
    { say: t("Mommy's been practicing. You won't get ANYTHING out of this face.~", 'Mami estuvo practicando. De esta cara no vas a sacar NADA.~'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch', wings: 'flap' } },
  ],
  won: [[
    { say: t("That one didn't COUNT. You could see my FACE.", 'Esa no CUENTA. Se me veía la CARA.'), pose: { eyes: 'cross', mouth: 'pout', wings: 'fold' } },
    { say: t('Wait. Let me fix it.', 'Espérame. Me arreglo la cara.'), pose: { eyes: 'sly', mouth: 'flat' } },
    { pose: { body: 'turn', eyes: 'calm', look: 'table', ant: 'calm' }, ms: 300 }, { fx: 'to-mirror' }, { fx: 'see-window' },
    { tell: t('She turns to the dark window and uses it as a mirror. Something clicks. A lipstick.', 'Se voltea hacia la ventana oscura y la usa de espejo. Algo hace clic. Un labial.'),
      meanwhile: [{ at: 0.6 }, { fx: 'click' }, { pose: { item: 'lipstick' } }, { at: 0.86 }, { pose: { eyes: 'sly', mouth: 'grin', hands: 'hold' } }] }, // in the glass she looks at you with the new one
    { fx: 'to-table' }, { fx: 'far' }, { pose: { body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' }, ms: 500 },
    { say: t("There.~ Now Mommy's UNREADABLE.", 'Listo.~ Ahora Mami es INDESCIFRABLE.'), near: 'smile' },
  ]],
  leave: [],
  barks: {},
};
