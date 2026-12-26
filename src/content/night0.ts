import { t } from './t.ts';
import type { Beat, NightScript } from './types.ts';

const inside: Beat[] = [
  { fx: 'window' }, { fx: 'wind' },
  { tell: t('Cold air comes in. Then a great deal of wing.', 'Entra aire frío. Después entra muchísima ala.') },
  { pose: { body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm' } },
  { say: t('Hi, GORGEOUS.', 'Hola, PRECIOSA.'), pose: { eyes: 'away' } },
  { tell: t('She is talking to the lamp.', 'Le está hablando a la lámpara.') },
  { say: t("Have you been on all night? All by YOURSELF?", '¿Llevas toda la noche encendida? ¿Tú SOLA?'), pose: { eyes: 'away', ant: 'up' } },
  { say: t('Oh.', 'Ah.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm' } },
  { say: t('You come with it.', 'Tú vienes con ella.'), pose: { eyes: 'sly', mouth: 'smirk' } },
  { ask: [
    { t: t('Who are you?', '¿Quién eres?'), then: [{ say: t('Lumi! I was just passing by. On the sixth floor. With my WINGS.', '¡Lumi! Pasaba por aquí. Por el sexto piso. Con mis ALAS.'), pose: { wings: 'open', eyes: 'happy', mouth: 'grin' } }] },
    { t: t("It's three in the morning.", 'Son las tres de la mañana.'), then: [{ say: t("I KNOW. You're the only place open.", 'Ya SÉ. Eres el único lugar abierto.'), pose: { eyes: 'happy', mouth: 'grin' } }] },
    { t: t("That's my lamp.", 'Esa lámpara es mía.'), then: [{ say: t('Is it? Does it KNOW that?', '¿Ah, sí? ¿Y ella ya lo SABE?'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' } }] },
  ] },
  { say: t("I'm not a BURGLAR, by the way. Burglars don't sign in.", 'No soy LADRONA, ¿eh? Las ladronas no se registran.'), pose: { eyes: 'calm', mouth: 'pout' } },
  { fx: 'page' },
  { tell: t('She takes the notebook from your table and finds a clean page.', 'Toma la libreta de tu mesa y busca una hoja en blanco.') },
  { write: t('lumi, 26. here for: the lamp.', 'lumi, 26. motivo de la visita: la lámpara.') },
  { show: 'id' },
  { tell: t('She leaves her ID as a deposit. In the photo she is holding toast in front of her mouth.', 'Deja su credencial como depósito. En la foto tiene un pan tostado delante de la boca.') },
  { show: null },
  { say: t('Why is your light on? Everyone else is ASLEEP.', '¿Por qué tienes la luz encendida? Todo el mundo está DORMIDO.'), pose: { eyes: 'calm', mouth: 'smile', body: 'lean' } },
  { id: 'why', ask: [
    { t: t("I can't sleep.", 'No puedo dormir.'), do: { why: 'sleep' }, then: [{ say: t("Sleep is overrated. I've never once been AWAKE for it.", 'Dormir está sobrevalorado. Siempre que duermo, me lo PIERDO.'), pose: { eyes: 'sly', mouth: 'smirk' } }] },
    { t: t("I don't like the dark.", 'No me gusta la oscuridad.'), do: { why: 'dark' }, then: [{ say: t("The dark is FINE. There's just so much of it.", 'La oscuridad está BIEN. Es que hay demasiada.'), pose: { eyes: 'away', mouth: 'smile', ant: 'flat' } }] },
    { t: t('I was waiting for something.', 'Estaba esperando algo.'), do: { why: 'waiting' }, then: [{ say: t('Well! Here I am! You can STOP now!', '¡Pues aquí estoy! ¡Ya puedes DEJAR de esperar!'), pose: { eyes: 'happy', mouth: 'grin', wings: 'open' } }] },
  ] },
  { say: t("Do you play cards? I play cards. I'm TERRIFYING at cards.", '¿Juegas a las cartas? Yo sí. Doy MIEDO jugando a las cartas.'), pose: { eyes: 'sly', mouth: 'grin', ant: 'droop' } },
  { show: 'tin' },
  { tell: t('She puts a tin on the table. The cards are soft at the corners. She has been practising on somebody. Possibly a wall.', 'Pone una lata en la mesa. Las cartas tienen las esquinas gastadas. Estuvo practicando con alguien. Quizá con una pared.') },
  { paper: t('BLACKOUT. Match the pairs. Do not be left with the odd card. Paper never lies.', 'APAGÓN. Junta las parejas. No te quedes con la carta sola. El papel nunca miente.') },
  { say: t("It's like Old Maid, but nobody calls ME an old maid.", 'Es como la Solterona, pero a MÍ nadie me dice solterona.'), pose: { eyes: 'cross', mouth: 'pout' } },
];

/** Night 0 is the sample for the voice, the length and the rhythm of every other night. */
export const night0: NightScript = {
  id: 0,
  title: t('The window', 'La ventana'),
  clock: '3:04',
  enter: [
    { fx: 'black' },
    { tell: t('3:04 in the morning. Every window in the city is dark. Except yours.', 'Las 3:04 de la mañana. Todas las ventanas de la ciudad están a oscuras. Menos la tuya.') },
    { fx: 'tap' },
    { tell: t('Something taps on the glass. You live on the sixth floor.', 'Algo toca el vidrio. Vives en un sexto piso.') },
    { pose: { body: 'gone', eyes: 'wide', mouth: 'none' } },
    { tell: t('Two eyes. They are not looking at you. They are looking at your lamp.', 'Dos ojos. No te miran a ti. Miran tu lámpara.') },
    { ask: [
      { t: t('Open the window', 'Abrir la ventana'), then: inside },
      { t: t('Pretend to sleep', 'Fingir que duermes'), then: [
        { tell: t('You close your eyes. The light stays on. It is not a very good act.', 'Cierras los ojos. La luz sigue encendida. No es una gran actuación.') },
        { fx: 'tap' }, { fx: 'tap' },
        { say: t('HELLO? I can see you breathing.', '¿HOLA? Te estoy viendo respirar.') },
        { ask: [
          { t: t('Open the window', 'Abrir la ventana'), then: inside },
          { t: t('Snore a little', 'Roncar un poquito'), then: [
            { say: t("Fine. I'll wait. I'm GREAT at waiting.", 'Está bien. Espero. Soy BUENÍSIMA esperando.') },
            { tell: t('She waits for eleven seconds.', 'Espera once segundos.') },
            { fx: 'tap' }, { fx: 'tap' }, { fx: 'tap' },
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
    { fx: 'tap' },
    { tell: t('3:04. A tap on the glass. You had already undone the latch.', 'Las 3:04. Tocan el vidrio. Ya le habías quitado el seguro a la ventana.') },
    { fx: 'window' }, { fx: 'wind' },
    { pose: { body: 'sit', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    { say: t('Hi, gorgeous. Hi, lampy. See? I said hello to BOTH.', 'Hola, preciosa. Hola, lamparita. ¿Ves? Esta vez saludé DOS veces.') },
    { fx: 'page' },
    { write: t('lumi, 26. here for: see last week.', 'lumi, 26. motivo de la visita: véase la semana pasada.') },
    { say: t("I've been practising. You won't get ANYTHING out of this face.", 'Estuve practicando. De esta cara no vas a sacar NADA.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch', wings: 'flap' } },
  ],
  won: [[
    { say: t("That one didn't COUNT. You could see my FACE.", 'Esa no CUENTA. Se me veía la CARA.'), pose: { eyes: 'cross', mouth: 'pout', wings: 'fold' } },
    { say: t('Wait. Let me fix it.', 'Espera. Me la arreglo.'), pose: { eyes: 'sly', mouth: 'flat' } },
    { pose: { body: 'turn' }, ms: 700 },
    { fx: 'click' },
    { tell: t('She turns to the dark window and uses it as a mirror. Something clicks. A lipstick.', 'Se vuelve hacia la ventana oscura y la usa de espejo. Algo hace clic. Un labial.') },
    { pose: { body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' }, ms: 500 },
    { say: t("There. Now I'm UNREADABLE.", 'Listo. Ahora soy INDESCIFRABLE.'), near: 'smile' },
  ]],
  leave: [],
  barks: {},
};
