import { t } from './t.ts';
import type { Choice, Ending, LastChoice } from './types.ts';

/**
 * The 14 endings in the order of docs/DESIGN.md 5.6, and the last choice of night 7.
 *
 * Every early ending tells a piece of the truth without saying so: in the dark she looks better (2), a dimmer across the street
 * was enough (4), Watt is gluing wings together (5), she likes a lamp more than a label (6). Nobody is hurt in any of them.
 * Body note: ant 'right' means her antennae lean to the window, as on the other nights.
 * Every ending expects the window to be shut when it starts: { fx: 'window' } opens it, a second one shuts it.
 *
 * What the long ones answer:
 * - the guest book. Night 0: "the lamp". Night 7: "the toast". KNOCK KNOCK: nothing, and later your name.
 * - "Hi, GORGEOUS" on night 0 was for the lamp. In KNOCK KNOCK it is not.
 * - the sentence of night 5 ("and that's why i never"). In MOONRISE it is dark, so you may ask.
 * - her ID is a deposit. She leaves it with you in MOONRISE and takes it back in BZZT.
 * - "love you", which she shouts on her way out all week. Counted on night 6, corrected in MOONRISE, said once without shouting in
 *   KNOCK KNOCK. So the mouth does not say it on night 7 or at the last choice: the count is thirty-one.
 */

const breathe: Choice = { t: t('Breathe on the glass', 'Echar el aliento en el vidrio') };
const openDoor: Choice = { t: t('Open the door', 'Abrir la puerta') };
const takeIt: Choice = { t: t('Take it', 'Tomarla'), do: { ending: 'moonrise' } };

export const endings: Ending[] = [
  {
    id: 'goodnight', n: 1,
    name: t('GOOD NIGHT', 'BUENAS NOCHES'),
    hint: t("Don't open the window. Commit to it.", 'No abras la ventana. Hasta las últimas consecuencias.'),
    beats: [
      { fx: 'black' }, { fx: 'silence' },
      { tell: t('Under the blanket you breathe the way sleeping people breathe. You overdo it a little.', 'Debajo de la cobija respiras como respira la gente dormida. Exageras un poco.') },
      { say: t('Somebody in there is very ASLEEP. More lamp for MOMMY.', 'Ahí adentro alguien ya va por el QUINTO sueño. Más lámpara para MAMI.') },
      { wait: 900 },
      { say: t('Good night, GORGEOUS!~ LOVE you!', '¡Buenas noches, PRECIOSA!~ ¡TE QUIERO!') },
      { tell: t('You say "you too" before you can stop yourself. She was talking to the lamp.', 'Se te escapa un "yo también". Le hablaba a la lámpara.') },
      { fx: 'wind' },
      { tell: t('Outside, a great deal of wing goes somewhere else.', 'Afuera, unas alas enormes se van a otro lado.') },
    ],
    closer: t('There were going to be cards.', 'Iba a haber cartas.'),
  },
  {
    // She never says a word here: with the lights off there is no mouth to say it.
    id: 'lightsout', n: 2,
    name: t('LIGHTS OUT', 'SIN LUZ'),
    hint: t('Let her win. A lot.', 'Déjala ganar. Mucho.'),
    beats: [
      { fx: 'black' }, { fx: 'silence' },
      { tell: t('It goes dark in the middle of one of her sentences.', 'Se va la luz a la mitad de una de sus frases.') },
      { wait: 900 },
      { pose: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' }, ms: 900 },
      { tell: t('The sentence does not come back. Two eyes do.', 'La frase no vuelve. Dos ojos, sí.') },
      { tell: t('There is only the moon left to see by. Her color comes back. It suits her better than the pink did.', 'Ya solo alumbra la luna. A Lumi le regresa el color. Le queda mejor que el rosa.') },
      { tell: t('She puts the cards back in the tin and pulls the blanket over your feet. You have never heard her do anything quietly.', 'Ella guarda las cartas en la lata y te tapa los pies con la cobija. Nunca la habías oído hacer algo en silencio.') },
      { pose: { body: 'turn', ant: 'right' }, ms: 700 },
      { fx: 'window' }, { fx: 'wind' },
      { tell: t('The window opens. You feel along the wall for the switch.', 'Se abre la ventana. Buscas el interruptor en la pared, a tientas.') },
    ],
    closer: t('It was dark for one minute. She was halfway out the window when you found the switch.', 'Estuvo oscuro un minuto. Cuando encontraste el interruptor, ella ya tenía medio cuerpo fuera de la ventana.'),
  },
  {
    id: 'wrapped', n: 3,
    name: t('WRAPPED UP', 'PARA REGALO'),
    hint: t('Say yes to everything.', 'Dile que sí a todo.'),
    beats: [
      { pose: { body: 'lean', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm' }, ms: 500 },
      { tell: t('It starts with your feet. You said they were cold. You said it once, days ago.', 'Todo empieza por los pies. Dijiste que los tenías fríos. Lo dijiste una vez, hace días.') },
      { say: t("It's only a LITTLE silk, sweetie. Feet UP!", 'Es apenas un POQUITO de seda, mi cielo. ¡Levanta los PIES!'), pose: { body: 'low', eyes: 'sly', mouth: 'smile', ant: 'twitch' } },
      { fx: 'hum' },
      { tell: t('She hums while she works. She is fast, and very good at corners.', 'Ella tararea mientras trabaja. Es rápida, y muy buena para las esquinas.') },
      { say: t("Mommy's just tucking you IN.~ Arms in!", 'Mami solo te está ARROPANDO.~ ¡Brazos adentro!'), pose: { body: 'lean', eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'open' } },
      { say: t('I spent a whole WINTER in one of these. No landlord. No FRIDGE.', 'Pasé un INVIERNO entero en uno de estos. Sin casero. Sin REFRIGERADOR.'), pose: { body: 'sit', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
      { tell: t('Your phone rings. It is on the outside.', 'Suena tu teléfono. Está del lado de afuera.') },
      { say: t("Hello, MOMMY speaking! No, lampy's a bit WRAPPED UP at the moment.", '¡Hola, habla MAMI! No, lamparita no puede pasar al teléfono. Es para REGALO.'), pose: { body: 'back', eyes: 'happy', mouth: 'grin', ant: 'twitch' } },
      { say: t("Nod if it's too tight. You can't nod? PERFECT.", 'Si aprieta, mueve la cabeza. ¿No puedes? PERFECTO.'), pose: { body: 'lean', eyes: 'closed', mouth: 'smile', ant: 'calm', wings: 'fold' } },
      { say: t('Now you can stay UP as long as you like!~ Mommy LOVES you!', '¡Ahora sí, quédate sin dormir hasta la hora que QUIERAS!~ ¡Mami te QUIERE!'), pose: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open', blush: 0.7 } },
    ],
    closer: t('You are very warm. She asks you not to hatch.', 'Ya no tienes nada de frío. Te pide que no salgas del capullo.'),
  },
  {
    id: 'window', n: 4,
    name: t("SOMEONE ELSE'S WINDOW", 'LA VENTANA DE ALGUIEN MÁS'),
    hint: t('Ignore her. Other people have lamps.', 'Ignórala. Hay más lámparas en la ciudad.'),
    beats: [
      { pose: { body: 'gone', eyes: 'closed' } }, { fx: 'silence' },
      { tell: t('It is 3:04. Then it is 3:05.', 'Son las 3:04. Después son las 3:05.') },
      { wait: 900 },
      { fx: 'window' },
      { tell: t('You check that the window opens. It opens beautifully.', 'Revisas que la ventana abra. Abre de maravilla.') },
      { tell: t('There is a light on across the street. Somebody over there is holding too many cards.', 'Enfrente hay una luz prendida. Alguien tiene demasiadas cartas en la mano.') },
      { tell: t('Across the table from them sits a great deal of wing. They say something. She answers the lamp.', 'Del otro lado de la mesa hay unas alas enormes. Le dicen algo. Ella le contesta a la lámpara.') },
      { tell: t('She has her back to the moon. And to you.', 'Le da la espalda a la luna. Y a ti.') },
      { tell: t('You still have her ID. In the photo she is mostly toast.', 'Todavía tienes su credencial. En la foto es casi toda pan tostado.') },
    ],
    closer: t('Fourth floor, across the street. They have a dimmer.', 'Cuarto piso, enfrente. Tienen luz regulable.'),
  },
  {
    // Watt buys the dust because he is gluing a wing back together. This is the only place that shows it.
    id: 'threadbare', n: 5,
    name: t('THREADBARE', 'DESHILACHADA'),
    hint: t('Take the dust. Every time.', 'Elige polvo de alas. Siempre.'),
    beats: [
      { say: t("Mommy's wings? At the CLEANERS. Back on Thursday!", '¿Las alas de Mami? En la TINTORERÍA. ¡Se las dan el jueves!'), pose: { body: 'sit', eyes: 'away', mouth: 'grin', ant: 'droop', wings: 'droop' } },
      { tell: t('Thursday comes. So does the next one.', 'Llega el jueves. Llega también el siguiente.') },
      { fx: 'black' },
      { tell: t("There is somebody new behind the counter at Watt's. Cardigan, lipstick, a badge that says TRAINEE.", 'Hay alguien nuevo en el mostrador de Watt. Suéter, labial y una plaquita que dice APRENDIZ.') },
      { say: t('I get a LUNCH break! I spend it looking at the BULBS!', '¡Tengo hora de COMER! ¡La uso para mirar los FOCOS!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'droop' } },
      { tell: t('Behind her Watt has a small brush, a pot of glue, and all the dust you ever sold him.', 'Detrás de ella, Watt tiene un pincel, un frasco de pegamento y todo el polvo de alas que le vendiste.') },
      { tell: t('"Fourteen years," he says. It is nearly a wing.', '"Catorce años", dice. Ya casi es un ala.') },
    ],
    closer: t('A moth has four.', 'Una polilla tiene cuatro.'),
  },
  {
    id: 'specimen', n: 6,
    name: t('SPECIMEN', 'EJEMPLAR'),
    hint: t('Evening 4. The unknown number has an offer. Take it.', 'Cuarta tarde. El número desconocido tiene una oferta. Acéptala.'),
    beats: [
      { fx: 'thud' },
      { tell: t('It takes two men to bring it up. Glass, a velvet cushion, a small brass light, a label.', 'La suben entre dos. Vidrio, un cojín de terciopelo, una lucecita de latón y una etiqueta.') },
      { say: t("For MOMMY?~ With its own LIGHT? Is it Mother's DAY?", '¿Para MAMI?~ ¿Y con LUZ propia? ¿Es el Día de la MADRE?'), pose: { body: 'lean', eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'open' } },
      { tell: t('She is inside before you find the instructions. She waves. She tries three poses.', 'Ella se mete antes de que encuentres las instrucciones. Saluda. Prueba tres poses.') },
      { tell: t('The label faces outward. It takes her a minute to read it backwards.', 'La etiqueta mira hacia afuera. Tarda un minuto en leerla al revés.') },
      { say: t("CLOTHES moth? I've never even TOUCHED a cardigan!", '¿Polilla de la ROPA? ¡Yo jamás he TOCADO un suéter!'), pose: { body: 'back', eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' } },
      { fx: 'page' },
      { write: t('lumi, 26. signing out. reason: the label.', 'lumi, 26. se retira. motivo: la etiqueta.'), pose: { body: 'sit', eyes: 'calm', mouth: 'flat', ant: 'calm' } },
      { fx: 'window' }, { pose: { body: 'gone', eyes: 'closed' }, ms: 600 },
      { tell: t('You put a sweater in the case, so that it looks less empty. By spring the sweater has a hole in it.', 'Metes un suéter en la vitrina, para que no se vea tan vacía. En primavera el suéter tiene un agujero.') },
    ],
    closer: t("The label says CLOTHES MOTH. You don't correct it.", 'La etiqueta dice POLILLA DE LA ROPA. No la corriges.'),
  },
  {
    // The noise is hers and so is the bit. The third time is only a face.
    id: 'bzzt', n: 7,
    name: t('BZZT', 'BZZT'),
    hint: t('Evening 5. The unknown number again. It says "silent".', 'Quinta tarde. Otra vez el número desconocido. Dice "silenciosa".'),
    beats: [
      { fx: 'plug' },
      { say: t("BZZT! Mommy's TOAST!", '¡BZZT! ¡Mami quedó TOSTADA!'), pose: { body: 'flop', eyes: 'closed', mouth: 'open', ant: 'twitch', wings: 'droop' } },
      { tell: t('It was blue and it looked like a lamp. It was silent, as promised. The noise was her.', 'Era azul y parecía una lámpara. Era silenciosa, como prometieron. El ruido lo hacía ella.') },
      { tell: t('The first time, she did a bit. One leg in the air and everything. The second time, she did the same bit. The leg was a little late.', 'La primera vez hizo un numerito, con una pierna al aire y todo. La segunda vez hizo el mismo numerito. La pierna llegó un poco tarde.') },
      { pose: { body: 'sit', eyes: 'calm', mouth: 'flat', ant: 'flat', wings: 'fold' }, ms: 900 },
      { tell: t("The third time, she didn't do the bit.", 'La tercera vez no hizo el numerito.') },
      { write: t('who is it for?', '¿para quién es?') },
      { tell: t('You said mosquitoes. You live on the sixth floor.', 'Dijiste que para los mosquitos. Vives en un sexto piso.') },
      { fx: 'window' }, { pose: { body: 'gone', eyes: 'closed' }, ms: 600 }, { fx: 'window' }, // open, out, shut
      { tell: t('She took her ID out of your notebook and closed the window from the outside. That is not easy.', 'Sacó su credencial de tu libreta y cerró la ventana desde afuera. No es fácil.') },
    ],
    closer: t('It came with a five-year guarantee. It never caught anything.', 'Venía con cinco años de garantía. Nunca atrapó nada.'),
  },
  {
    id: 'sleep', n: 8,
    name: t('SLEEP MODE', 'MODO SUEÑO'),
    hint: t('Stay up writing to her. Four evenings. You can sleep later.', 'Quédate escribiéndole cuatro noches. Ya dormirás después.'),
    beats: [
      { pose: { body: 'gone', eyes: 'closed' } },
      { tell: t('You write "haha" to her and fall asleep after the first "ha".', 'Le escribes "jaja" y te duermes después del primer "ja".') },
      { fx: 'black' }, { fx: 'silence' }, { fx: 'tap' },
      { tell: t('3:04. Something taps on the glass. You miss it.', 'Las 3:04. Algo toca el vidrio. No te enteras.') },
      { wait: 1200 }, { fx: 'dawn' }, { fx: 'light' },
      { tell: t('You wake up at four in the afternoon. There is a note on the table.', 'Despiertas a las cuatro de la tarde. Hay una nota en la mesa.') },
      { write: t("i played for both of us. you won. i didn't want to wake you.", 'jugué por mí y por ti. ganaste. no quise despertarte.') },
      { tell: t('And on the back of your left hand, in lipstick, there is a mouth.', 'Y en el dorso de tu mano izquierda, con labial, hay una boca.') },
      { tell: t('You close your hand and it smiles. You open it and it yawns.', 'Cierras la mano y sonríe. La abres y bosteza.') },
    ],
    closer: t('It says you slept great.', 'Dice que dormiste como nunca.'),
  },
  {
    // The false credits come after the last line, in the pink lettering of her mouth.
    id: 'winner', n: 9,
    name: t('WINNER', 'GANASTE'),
    hint: t('Win the last hand. Leave the lights on.', 'Gana la última mano. Deja las luces prendidas.'),
    beats: [
      { say: t("I LOST!~ Mommy's never had such a good time LOSING!", '¡PERDÍ!~ ¡Mami nunca la pasó tan bien PERDIENDO!'), pose: { body: 'sit', eyes: 'happy', mouth: 'laugh', ant: 'right', wings: 'open' } },
      { tell: t('She holds the Blackout the way people hold a ticket after the bus has gone.', 'Sostiene el Apagón como quien sostiene un boleto cuando el autobús ya se fue.') },
      { tell: t('You wait for "one more". She does not ask for a rematch.', 'Esperas el "una más". Ella no pide la revancha.') },
      { fx: 'silence' }, { pose: { eyes: 'calm', ant: 'right', wings: 'droop' }, ms: 900 },
      { tell: t('She sits back down under the lights. The smile you drew is holding up very well.', 'Vuelve a sentarse bajo las luces. La sonrisa que dibujaste aguanta muy bien.') },
      { say: t('Oh, LOOK! Credits! That must be the END!', '¡Ay, MIRA! ¡Los créditos! ¡Entonces ya es el FIN!'), pose: { eyes: 'away', mouth: 'grin', ant: 'right', wings: 'open' } },
    ],
    closer: t('The credits are written in lipstick.', 'Los créditos están escritos con labial.'),
  },
  {
    id: 'onemore', n: 10,
    name: t('ONE MORE GAME', 'UNA PARTIDA MÁS'),
    hint: t('Lose the last hand. Say yes.', 'Pierde la última mano. Di que sí.'),
    beats: [
      { tell: t('She deals. You lose, you win, you lose. You look at the clock. 3:04.', 'Ella reparte. Pierdes, ganas, pierdes. Miras el reloj. Las 3:04.') },
      { say: t("Don't look at the clock, look at MOMMY!~ It's EARLY!", '¡No mires el reloj, mira a MAMI!~ ¡Es TEMPRANO!'), pose: { body: 'lean', eyes: 'wide', mouth: 'grin', ant: 'right', wings: 'flap' } },
      { tell: t('Much later you look again. 3:04. Your coffee is still too hot.', 'Mucho después vuelves a mirar. Las 3:04. Tu café sigue demasiado caliente.') },
      { tell: t('Down in the street the 9 is arriving. It has been arriving for quite a while.', 'Abajo, en la calle, está llegando el 9. Lleva un buen rato llegando.') },
      { say: t('Last one. I PROMISE. And then BEDTIME.', 'La última. Lo PROMETO. Y después, a DORMIR.'), pose: { body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'right', wings: 'droop' } },
    ],
    closer: t('The sun will be up any minute. It is always the same minute.', 'Ya casi sale el sol. Siempre es el mismo casi.'),
  },
  {
    // Written like the @nolights account: she posts from the landings.
    id: 'stairs', n: 11,
    name: t('THE STAIRS', 'LAS ESCALERAS'),
    hint: t('Let her go when there is hardly any wing left.', 'Déjala ir cuando ya casi no le queden alas.'),
    beats: [
      { fx: 'silence' }, { fx: 'far' },
      { pose: { body: 'turn', eyes: 'calm', mouth: 'none', ant: 'right', wings: 'open' }, ms: 1200 },
      { tell: t('She turns to the moon and opens her wings. There is not enough of them left.', 'Se voltea hacia la luna y abre las alas. Ya no alcanzan.') },
      { write: t('is there an elevator?', '¿hay ascensor?'), pose: { body: 'sit', eyes: 'calm', ant: 'calm', wings: 'fold' } },
      { tell: t('There is. It has a light in it.', 'Hay. Tiene una luz adentro.') },
      { pose: { eyes: 'closed', ant: 'up' }, ms: 900 },
      { fx: 'door' }, { pose: { body: 'gone', eyes: 'closed' }, ms: 700 },
      { tell: t("She can't fly, so she takes the stairs. It takes all night. @nolights reports from every landing.", 'No puede volar, así que baja por las escaleras. Tarda toda la noche. @nolights informa desde cada descanso.') },
      { write: t('fifth floor. a note said knock. so i knocked', 'quinto piso. un papel decía que tocara. toqué') },
      { write: t('third floor. sat down. good step', 'tercer piso. me senté. buen escalón') },
      { fx: 'black' }, { wait: 1600 }, { fx: 'dawn' }, { fx: 'light' },
      { write: t('outside. the moon waited. buses never do', 'afuera. la luna esperó. los autobuses nunca esperan') },
    ],
    closer: t('You were asleep by the second floor.', 'Cuando llegó al segundo piso, ya dormías.'),
  },
  {
    // Always ends at noon, in daylight, with Noa and with a post from outside. Nobody is gone, somebody is on the way.
    id: 'moonrise', n: 12,
    name: t('MOONRISE', 'SALE LA LUNA'),
    hint: t('Someone has to hold the odd card.', 'Alguien se tiene que quedar con la carta sin par.'),
    beats: [
      { fx: 'silence' }, { fx: 'far' },
      { pose: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' }, ms: 900 },
      // If you went to the lights after a lost hand, her mouth has already shouted that she won, and she still holds the pack.
      { if: { flag: 'switch' },
        then: [
          { tell: t('She puts the cards down and looks at both sides of her hands.', 'Ella deja las cartas y se mira las manos por los dos lados.') },
          { write: t('i did win. that part was true.', 'sí gané. esa parte era cierta.'), pose: { eyes: 'wide', ant: 'up' } },
        ],
        else: [
          { tell: t('Her hands are empty. She looks at both sides of them.', 'Tiene las manos vacías. Se las mira por los dos lados.') },
          { write: t('oh. i won.', 'ah. gané.'), pose: { eyes: 'wide', ant: 'up' } },
        ] },
      { tell: t('This is where she puts out a light. She looks along the string for one. You have saved her the trouble.', 'Aquí es donde ella apaga una luz. Busca una en la tira. Ya le ahorraste el trabajo.') },
      { fx: 'hum' },
      { pose: { body: 'turn', eyes: 'calm', ant: 'right' }, ms: 1600 },
      { tell: t('For the first time in seven nights, she turns around and looks up.', 'Por primera vez en siete noches, se da la vuelta y mira hacia arriba.') },
      { wait: 900 },
      { tell: t('The moon. It has been there all week, right behind her, being very polite about it.', 'La luna. Estuvo ahí toda la semana, justo detrás de ella, sin decir nada, por educación.') },
      { tell: t('She lifts a finger to write on the window. The glass is clear. She looks at you.', 'Ella levanta un dedo para escribir en la ventana. El vidrio no está empañado. Te mira.') },
      { ask: [
        breathe,
        { t: t('Open the window', 'Abrir la ventana'), then: [
          { tell: t('First things first. She points at the glass, and then at your mouth.', 'Primero lo primero. Ella señala el vidrio, y después tu boca.') },
          { ask: [breathe] },
        ] },
      ] },
      { tell: t('You breathe on it for her. She writes fast, and backwards, so that the moon can read it.', 'Se lo empañas tú. Ella escribe rápido, y al revés, para que la luna pueda leerlo.') },
      { write: t("sorry i'm late. there was a light on.", 'perdón por la tardanza. había una luz prendida.') },
      { wait: 1500 },
      { tell: t("She waits, in case the moon wants to shout. It doesn't.", 'Ella espera un momento, por si la luna quiere gritarle. No le grita.') },
      { fx: 'window' }, { fx: 'wind' },
      { pose: { body: 'sit', eyes: 'calm', ant: 'up', wings: 'open' }, ms: 700 },
      { tell: t('She opens the window as far as it goes. Then her wings. Your room was never the right size for them.', 'Ella abre la ventana del todo. Después, las alas. Tu cuarto siempre les quedó chico.') },
      { ask: [
        { t: t("It's dark now. You never what?", 'Ya está oscuro. ¿Nunca qué?'), then: [
          { write: t('got there. it was a very good minute.', 'llegué. fue un muy buen minuto.'), pose: { eyes: 'happy', ant: 'calm' } },
        ] },
        { t: t('Will you come back?', '¿Vas a volver?'), then: [
          { write: t("i don't know. the mouth would have said yes.", 'no sé. la boca te habría dicho que sí.'), pose: { eyes: 'calm', ant: 'calm' } },
        ] },
        { t: t("Go. You're late.", 'Ve. Ya vas tarde.'), then: [
          { write: t('one minute.', 'un minuto.'), pose: { eyes: 'sly', ant: 'up' } },
          { tell: t('You both know about her minutes.', 'Ya se sabe cómo son sus minutos.') },
        ] },
      ] },
      { tell: t('You hold out her ID. She pushes it back across the table. It is a deposit.', 'Le das su credencial. Ella te la regresa. Es un depósito.') },
      { write: t("about the dark. there's a moon in it. i checked.", 'sobre la oscuridad. tiene luna. ya me fijé.'), pose: { body: 'back', eyes: 'happy', ant: 'calm' } },
      { fx: 'wind' }, { pose: { body: 'gone', eyes: 'closed' }, ms: 900 },
      { tell: t('She gets smaller. She waves until she is the size of a crumb.', 'Se va haciendo chiquita. Saluda hasta quedar del tamaño de una miga.') },
      { fx: 'hum' },
      { tell: t('You can hear her humming for longer than you can see her. Then that stops too.', 'La oyes tararear más tiempo del que la ves. Después, ni eso.') },
      { fx: 'silence' }, { wait: 1600 },
      { tell: t('Dark, and quiet. This is the part you keep a lamp for.', 'Oscuridad y silencio. Para esto tenías la lámpara.') },
      { wait: 1200 }, { fx: 'fridge' },
      { tell: t('The fridge starts to hum. It has the tune nearly right.', 'El refrigerador empieza a zumbar. La melodía casi le sale.') },
      { tell: t('One floor down, your neighbor hums the next part. He would never admit it.', 'Un piso más abajo, tu vecino tararea lo que sigue. Jamás lo admitiría.') },
      { tell: t('You close your eyes, only to listen.', 'Cierras los ojos, solo para oír.') },
      { fx: 'black' }, { wait: 1800 }, { fx: 'dawn' }, { fx: 'light' },
      { tell: t('You wake at noon.', 'Despiertas al mediodía.') },
      // The answer of night 0 comes back once more.
      { if: { why: 'sleep' }, then: [{ tell: t('Eight hours. You count them twice, in case.', 'Ocho horas. Las cuentas dos veces, por si acaso.') }] },
      { if: { why: 'dark' }, then: [{ tell: t('The dark was here all night. It did not do anything.', 'La oscuridad estuvo aquí toda la noche. No hizo nada.') }] },
      { if: { why: 'waiting' }, then: [{ tell: t('You look at the window. You are not waiting for anything. It feels like a day off.', 'Miras la ventana. No esperas nada. Se siente como un día libre.') }] },
      { tell: t('The room is full of light, and none of it is on your bill.', 'El cuarto está lleno de luz, y nada de eso viene en tu recibo.') },
      { tell: t('There is a leaf on the table. You count your spoons. One has gone to the moon.', 'Hay una hoja de árbol en la mesa. Cuentas las cucharas. Una se fue a la luna.') },
      { tell: t('Your notebook lies open next to the leaf. Under "the toast" there is one more line.', 'Al lado está tu libreta, abierta. Debajo de "el pan tostado" hay una línea más.') },
      { write: t('last correction. i said love you thirty-one times. none of those were the lamp.', 'última corrección. dije te quiero treinta y una veces. ninguna era para la lámpara.'), on: 'book' },
      { tell: t('Six messages from Noa. 9:02: "coffee?" 9:40: "COFFEE"', 'Seis mensajes de Noa. 9:02: "¿café?" 9:40: "CAFÉ"') },
      { tell: t('10:15: "went past on the bus. your light is OFF" 10:16: "did she take the wiring"', '10:15: "pasé en el autobús. tu luz está APAGADA" 10:16: "¿se llevó los cables?"') },
      { tell: t('11:31: "did you SLEEP??"', '11:31: "¿¿DORMISTE??"') },
      { tell: t('11:32: "don\'t answer that. sleep. ANSWER ME"', '11:32: "no contestes. duerme. CONTÉSTAME"') },
      { ask: [
        { t: t('I slept.', 'Dormí.'), then: [{ tell: t('Noa: "who is this"', 'Noa: "¿quién habla?"') }] },
        { t: t('I lost at cards.', 'Perdí en el juego.'), then: [{ tell: t('Noa: "how much"', 'Noa: "¿cuánto?"') }] },
        { t: t('She had to be somewhere.', 'Tenía que estar en otro lado.'), then: [{ tell: t('Noa: "with your WIRING??"', 'Noa: "¿¿con tus CABLES??"') }] },
      ] },
      { tell: t('And one new post from @nolights. A photo of her. For once nothing is in the way.', 'Y una publicación nueva de @nolights. Una foto de ella. Por una vez no hay nada delante.') },
      { write: t("it's so big out here", 'qué grande es todo aquí afuera') },
    ],
    closer: t('The moon is 384,400 kilometers away. Your window was on the way.', 'La luna está a 384 mil kilómetros. Tu ventana quedaba de paso.'),
  },
  {
    /**
     * Nine days after MOONRISE. No bulb is lit, the window is shut, there is nothing here for her but you.
     * She wears the mouth the player drew on night 7. From the first pose on, never name 'none': it would hide the drawing.
     * She speaks twice, at the very end: your name, and what she used to shout on her way out. {name} is what the player typed. In "write" it should be lowercase, like all her writing.
     * Flag 'named': set by the code when a name is already kept from an earlier week. Then she knows it and does not ask again.
     */
    id: 'knock', n: 13,
    name: t('KNOCK KNOCK', 'TOC TOC'),
    hint: t('Tell her no twice, and mean it. Then let her go. Then wait.', 'Dile que no dos veces, y en serio. Después déjala ir. Después espera.'),
    beats: [
      { fx: 'black' }, { wait: 1200 },
      { tell: t('Nine days later. 3:04 in the morning. Every window in the city is dark. Yours is dark on purpose.', 'Nueve días después. Las 3:04 de la mañana. Todas las ventanas de la ciudad están a oscuras. La tuya, a propósito.') },
      { fx: 'knock' },
      { tell: t('A knock. The door, not the window.', 'Tocan. A la puerta, no a la ventana.') },
      { tell: t('You were asleep. You would like that written down somewhere.', 'Dormías. Quieres que conste.') },
      { fx: 'page' },
      { tell: t('A piece of paper comes in under the door.', 'Por debajo de la puerta entra un papel.') },
      { write: t('lumi, 26. here for:', 'lumi, 26. motivo de la visita:') },
      { tell: t('It stops there. On the other side somebody is clicking a pen.', 'Ahí se acaba. Del otro lado alguien hace clic, clic, con un bolígrafo.') },
      { ask: [
        openDoor,
        { t: t('Snore a little', 'Roncar un poquito'), then: [
          { fx: 'page' },
          { tell: t('A second piece of paper.', 'Un segundo papel.') },
          { write: t('very good. i nearly left.', 'muy bien. casi me voy.') },
          { ask: [openDoor] },
        ] },
        { t: t('Reach for the light switch', 'Buscar el interruptor'), then: [
          { tell: t('Your hand finds the switch and leaves it alone. She got here without it.', 'Tu mano encuentra el interruptor y lo deja en paz. Ella llegó sin él.') },
          { ask: [openDoor] },
        ] },
      ] },
      { fx: 'door' }, { pose: { body: 'back', eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'fold' }, ms: 700 },
      { tell: t('She is still wearing the mouth you drew. The box said twenty-four hours. It has been nine days.', 'Todavía trae la boca que le dibujaste. La caja decía veinticuatro horas. Van nueve días.') },
      { tell: t('It has rained for most of them. Her umbrella is soaked. The mouth is dry.', 'Llovió casi todos. El paraguas está empapado. La boca está seca.') },
      { tell: t("She keeps it shut. She knows what it's like. She has brought pages, written in advance.", 'La tiene bien cerrada. Ya sabe cómo es. Trae unas hojas escritas desde antes.') },
      { write: t('your light was off. i came anyway.', 'tu luz estaba apagada. aun así vine.'), pose: { eyes: 'calm', ant: 'calm' } },
      { write: t('can i come in?', '¿puedo pasar?'), pose: { ant: 'up' } },
      { write: t('you can say no.', 'puedes decir que no.'), pose: { ant: 'calm' } },
      { ask: [
        { t: t('Come in.', 'Pasa.'), then: [
          { tell: t('She has a page for yes and a page for no. She turns over the one on the left.', 'Ella tiene una hoja para el sí y otra para el no. Voltea la de la izquierda.') },
          { write: t('good. i like this page better.', 'qué bien. esta hoja me gusta más.'), pose: { eyes: 'happy', ant: 'up' } },
        ] },
        { t: t('Not tonight.', 'Esta noche no.'), then: [
          { tell: t('She has a page for that. It is just as neat as the others.', 'Tiene una hoja para eso. Está tan bien escrita como las otras.') },
          { write: t('ok. tomorrow?', 'ok. ¿mañana?'), pose: { eyes: 'calm', ant: 'calm' } },
          { ask: [
            { t: t('Tomorrow.', 'Mañana.'), then: [{ tell: t('She nods. You can hear her go down six floors, trying not to skip.', 'Dice que sí con la cabeza. La oyes bajar seis pisos, aguantándose las ganas de saltar.') }] },
            { t: t('Ask me tomorrow.', 'Pregúntame mañana.'), then: [{ write: t('i will. i have a page for it.', 'sí. ya tengo una hoja para eso.'), pose: { eyes: 'happy' } }] },
          ] },
          { fx: 'door' }, { pose: { body: 'gone', eyes: 'closed' }, ms: 500 },
          { fx: 'black' }, { wait: 1400 }, { fx: 'knock' },
          { tell: t('3:04, one night later. The door.', 'Las 3:04, una noche después. La puerta.') },
          { write: t("hi. it's tomorrow.", 'hola. ya es mañana.') },
          { fx: 'door' }, { pose: { body: 'back', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm' }, ms: 500 },
          { tell: t('You had already taken the chain off.', 'Ya le habías quitado la cadena a la puerta.') },
        ] },
      ] },
      { tell: t('She wipes her feet, twice, and comes in by the door, like a neighbor.', 'Se limpia los pies, dos veces, y entra por la puerta, como una vecina.') },
      { pose: { body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' }, ms: 600 },
      { if: { flag: 'ruleDoor' },
        then: [{ write: t('rule four. next time, use the door.', 'regla cuatro. la próxima vez usa la puerta.') }],
        else: [{ write: t('you had one of these all week.', 'tuviste una de estas toda la semana.') }] },
      { write: t('hi, gorgeous.', 'hola, preciosidad.'), pose: { eyes: 'happy' } },
      { tell: t("You look over at the lamp. She doesn't.", 'Miras hacia la lámpara. Ella no.') },
      { ask: [
        { t: t('How was the moon?', '¿Qué tal la luna?'), then: [
          { write: t('no landlords. no toast either.', 'ningún casero. tampoco pan tostado.'), pose: { eyes: 'away', ant: 'droop' } },
        ] },
        { t: t('Do you know what time it is?', '¿Sabes qué hora es?'), then: [
          { write: t("3:04. you're closed. that's why i knocked.", '3:04. está cerrado. por eso toqué.'), pose: { eyes: 'sly', ant: 'up' } },
        ] },
        { t: t('You came back.', 'Volviste.'), then: [
          { write: t('i left a deposit.', 'dejé un depósito.'), pose: { eyes: 'calm', ant: 'calm' } },
        ] },
      ] },
      { fx: 'toast' },
      { tell: t('You make toast. It is ten past three in the morning. You make it for two.', 'Haces pan tostado. Son las tres y diez de la mañana. Haces para dos.') },
      { fx: 'near' }, { pose: { body: 'lean', eyes: 'closed', ant: 'up' }, ms: 500 },
      { tell: t('She pulls her chair in, folds her hands and shuts her eyes. She does not ask. You start at the edges.', 'Ella acerca la silla, junta las manos y cierra los ojos. No lo pide. Empiezas por los bordes.') },
      { ask: [
        { t: t('Crunchy. A bit burnt.', 'Crujientes. Un poco quemados.'), then: [
          { write: t('how burnt?', '¿qué tan quemados?'), pose: { ant: 'twitch' } },
          { tell: t('You tell her exactly how burnt.', 'Se lo dices con toda exactitud.') },
        ] },
        { t: t('Listen.', 'Escucha.'), then: [
          { tell: t('You bite it next to her antenna. The antenna goes all the way up.', 'Muerdes junto a su antena. La antena se levanta del todo.') },
        ] },
        { t: t('One corner is charcoal.', 'Una esquina es puro carbón.'), then: [
          { write: t('i like that corner.', 'esa esquina me cae bien.') },
        ] },
      ] },
      { ask: [
        { t: t('The butter is still deciding.', 'La mantequilla lo está pensando.'), then: [{ write: t('let it.', 'déjala.'), pose: { wings: 'open' } }] },
        { t: t('The butter has gone in.', 'La mantequilla ya se metió.'), then: [{ write: t('where does it go?', '¿y adónde va?'), pose: { ant: 'twitch' } }] },
        { t: t('There is too much butter.', 'Tiene demasiada mantequilla.'), then: [{ write: t("no there isn't.", 'no es cierto.'), pose: { ant: 'flat' } }] },
      ] },
      { pose: { ant: 'calm', wings: 'open' }, ms: 700 },
      { tell: t('You get to the middle. It is soft, and too hot. You burn your tongue. You describe that too.', 'Llegas al centro. Está suave, y demasiado caliente. Te quemas la lengua. Eso también se lo cuentas.') },
      { tell: t('One slice takes eleven minutes.', 'Un solo pan dura once minutos.') },
      { write: t('can i have seconds?', '¿puedo repetir?'), pose: { body: 'sit', eyes: 'happy', ant: 'up' } },
      { fx: 'toast' }, { fx: 'far' },
      { tell: t('The second slice is nothing like the first.', 'El segundo pan no se parece en nada al primero.') },
      { wait: 1200 }, { fx: 'page' },
      { tell: t('Later she finds the paper that came in under the door and smooths it flat. The pen stops after "here for".', 'Más tarde ella encuentra el papel que entró por debajo de la puerta y lo alisa. Se corta después de "motivo de la visita".') },
      { if: { flag: 'named' },
        then: [{ write: t('i know how this one ends.', 'esta ya sé cómo termina.'), pose: { eyes: 'sly', ant: 'up', wings: 'calm' } }],
        else: [
          { write: t("what's your name?", '¿cómo te llamas?'), pose: { eyes: 'calm', ant: 'up', wings: 'calm' } },
          { ask: [{ t: t('(tell her)', '(decírselo)') }], id: 'name' },
        ] },
      { write: t('lumi, 26. here for: {name}.', 'lumi, 26. motivo de la visita: {name}.'), pose: { eyes: 'happy', ant: 'calm' } },
      { tell: t('She puts the pen away. She does not need it for the next part.', 'Ella guarda el bolígrafo. Para lo que sigue no le hace falta.') },
      { fx: 'silence' }, { fx: 'near' }, { wait: 900 },
      { tell: t('The mouth you drew opens. You know what it is going to call you.', 'La boca que le dibujaste se abre. Ya sabes cómo te va a decir.') },
      { say: t('{name}.', '{name}.'), pose: { eyes: 'calm', mouth: 'open', ant: 'calm', wings: 'calm' } },
      { wait: 1400 },
      { say: t('Love you.', 'Te quiero.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' } }, // no capitals, no tilde
      { wait: 900 },
      { tell: t('People say that at the end of a phone call. She stays in her chair.', 'Eso lo dice la gente antes de colgar el teléfono. Ella se queda en su silla.') },
      { tell: t('You put in two more slices.', 'Pones dos panes más.') },
    ],
    closer: t('You had four slices of toast. So did she.', 'Comiste cuatro panes tostados. Ella también.'),
  },
  {
    // Two people who let the lamp go out years ago and stayed at the table. No mouth, no "say".
    id: 'oldmaids', n: 14,
    name: t('OLD MAIDS', 'LA SOLTERONA'),
    hint: t('Insomnia, night 12. Nobody gets up.', 'Insomnio, noche 12. Nadie se levanta.'),
    beats: [
      { fx: 'silence' }, { pose: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'droop', wings: 'fold' }, ms: 700 },
      { tell: t('Hand four thousand and something. You both stopped counting around the second fridge.', 'Mano cuatro mil y tantas. Dejaron de contar en la época del segundo refrigerador.') },
      { tell: t("The cards are so worn that you can see through them. You both pretend you can't.", 'Las cartas están tan gastadas que se transparentan. Ustedes hacen como que no.') },
      { write: t("take your time. you've only been looking at it since march.", 'tómate tu tiempo. solo llevas mirándola desde marzo.'), pose: { eyes: 'sly', ant: 'calm' } },
      { tell: t('The window is open. It has been open for years. Some nights she goes to the moon. She is always back for her turn.', 'La ventana está abierta. Lleva años abierta. Algunas noches ella va a la luna. Siempre vuelve para su turno.') },
      { fx: 'hum' },
      { tell: t('She hums the tune. You do the part she forgets.', 'Ella tararea la melodía. Tú haces la parte que se le olvida.') },
      { tell: t("It is somebody's turn.", 'Le toca a alguien.') },
    ],
    closer: t('The last bulb went years ago. Neither of you noticed.', 'El último foco se fundió hace años. Nadie se dio cuenta.'),
  },
];

/**
 * Night 7, two cards left. The pieces that src/scenes/finale.ts puts together. Every way through them ends in an ending.
 * - bulbs is read from the end: line 7 belongs to the last light, line 6 to the one before. With six lights that is 2 to 7.
 *   Line 7 needs a moment of its own before everything goes quiet.
 * - dark also plays when the hand is already lost and the player goes to the lights (flag 'switch'): then there are no cards.
 * - tookIt can play twice, because after LET GO the hand goes on (flag 'tookIt').
 * - In the dark she only writes. No { fx: 'black' } here: the code puts out the lights.
 */
export const lastChoice: LastChoice = {
  offer: [
    { tell: t('Two cards left. One of them is your own window, dark, with the moon above it.', 'Quedan dos cartas. Una es tu propia ventana, a oscuras, con la luna encima.') },
    { say: t("ONE MORE AFTER THIS, LAMPY! Mommy's not TIRED!", '¡Y DESPUÉS UNA MÁS, LAMPARITA! ¡Mami no está CANSADA!'), pose: { body: 'sit', eyes: 'happy', mouth: 'laugh', ant: 'right', wings: 'open' } },
    { tell: t('Her eyes agree. Her wings agree. Her antennae lean to the window.', 'Sus ojos dicen que sí. Sus alas dicen que sí. Sus antenas se inclinan hacia la ventana.') },
  ],
  nudge: [
    { pose: { ant: 'right' }, ms: 400 }, // choosing a card has made them straight, so they have to lean again
    { tell: t('Her antennae keep going back to the window.', 'Las antenas siempre regresan a la ventana.') },
    { paper: t('No rule says the lights have to stay on.', 'Ninguna regla dice que las luces tengan que seguir prendidas.') },
  ],
  bulbs: [
    t("This one is your neighbor's. They all are.", 'Esta es de tu vecino. Todas lo son.'),
    t('It squeaks. "Don\'t take that TONE with Mommy," says the mouth, to the bulb.', 'Rechina. "A Mami no le levantes la VOZ", le dice la boca al foco.'),
    t('"Not THAT one. That\'s Mommy\'s FAVORITE." The mouth is going to say this every time.', '"ESA no. Esa es la PREFERIDA de Mami." La boca va a decir lo mismo de todas.'),
    t('"Mommy\'s going to count to THREE," says the mouth. Her wings stop agreeing and fold up.', '"Mami va a contar hasta TRES", dice la boca. Las alas dejan de decir que sí y se cierran.'),
    t('"One. Two. Two and a HALF," says the mouth. The 9 goes by, all lit up. She does not look at it.', '"Uno. Dos. Dos y MEDIO", dice la boca. Pasa el 9, todo iluminado. Ella no lo mira.'),
    t('The wall is getting its own color back. It has a nail in it, and a bit of moon.', 'La pared va recuperando su color. Tiene un clavo y un poquito de luna.'),
    t('"Mommy\'s here. Mommy\'s here. Mommy\'s HERE." Nobody is listening, and that includes her.', '"Ya llegó Mami. Ya llegó Mami. Ya llegó MAMI." Nadie la escucha, ni ella.'),
    t('It is still warm.', 'Todavía está tibia.'),
  ],
  shake: [
    { fx: 'tremble' },
    { tell: t('The last one. Last night it stayed on. Your hand is shaking.', 'La última. Anoche se quedó prendida. Te tiembla la mano.') },
    { say: t('Leave ONE on, sweetie. For MOMMY.', 'Deja UNA prendida, mi cielo. Por MAMI.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'right', wings: 'fold' } },
    { if: { why: 'dark' },
      then: [{ write: t('you hate the dark.', 'odias la oscuridad.'), pose: { eyes: 'calm', ant: 'calm' } }],
      else: [{ write: t('you never said it. you hate the dark.', 'nunca lo dijiste. odias la oscuridad.'), pose: { eyes: 'calm', ant: 'calm' } }] },
  ],
  dark: [
    { tell: t('It was only a quarter turn.', 'Era solo un cuarto de vuelta.') },
    { pose: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' }, ms: 700 },
    { tell: t('The smile goes out in the middle of "Mommy". Her eyes stay.', 'La sonrisa se apaga a la mitad de "Mami". Los ojos se quedan.') },
    { tell: t('There is no lamp for them to look at. They look at you.', 'Ya no hay lámpara que mirar. Te miran a ti.') },
    { if: { not: 'switch' },
      then: [{ tell: t('Her antennae lean to one of the two cards. All week that meant run.', 'Sus antenas se inclinan hacia una de las dos cartas. Toda la semana eso quiso decir: huye.') }],
      else: [{ pose: { ant: 'right' }, ms: 500 }, { tell: t('The hand is over. Her antennae go back to the window.', 'La mano ya terminó. Sus antenas vuelven a la ventana.') }] },
  ],
  tookIt: [
    { if: { not: 'tookIt' }, then: [
      { do: { flag: 'tookIt' } },
      { tell: t('You take it.', 'La tomas.') },
      { tell: t('Your window, dark, with the moon above it. You look up. It is a very good likeness.', 'Tu ventana, a oscuras, con la luna encima. Levantas la vista. El parecido es muy bueno.') },
      { if: { flag: 'noticed' },
        then: [{ write: t('again?', '¿otra vez?'), pose: { eyes: 'wide', ant: 'up' } }],
        else: [{ write: t('that one loses.', 'con esa se pierde.'), pose: { eyes: 'wide', ant: 'up' } }] },
      { ask: [
        { t: t('I know.', 'Ya sé.'), then: [
          { tell: t('She checks her card, then yours, then you.', 'Ella revisa su carta, después la tuya, después a ti.') },
        ] },
        { t: t("It's my window.", 'Es mi ventana.'), then: [
          { write: t('yes. i only borrowed it.', 'sí. yo solo la tomé prestada.'), pose: { eyes: 'away', ant: 'droop' } },
        ] },
      ] },
    ], else: [
      { tell: t('You take it again. It is getting easier.', 'La tomas otra vez. Ya te sale mejor.') },
    ] },
  ],
  asks: [
    { tell: t('Her turn. She puts one finger on the Blackout and leaves it there.', 'Le toca a ella. Pone un dedo sobre el Apagón y lo deja ahí.') },
    { write: t('i can take it back.', 'te la puedo quitar.'), pose: { body: 'lean', eyes: 'calm', ant: 'up' } },
  ],
  heldOn: [
    { tell: t('You hold on.', 'No la sueltas.') },
    { write: t('ok.', 'ok.'), pose: { eyes: 'happy', ant: 'calm' } },
    { tell: t('She takes the other one. It makes a pair, her last.', 'Ella toma la otra. Hace pareja, la última que le faltaba.') },
  ],
  letGo: [
    { tell: t('You let go. She takes it back and tucks it in behind the other one.', 'La sueltas. Ella la recupera y la acomoda detrás de la otra.') },
    { write: t("it's ok. it's heavier than it looks.", 'no pasa nada. pesa más de lo que parece.'), pose: { body: 'sit', eyes: 'calm', ant: 'calm' } },
  ],
  asksAgain: [
    { tell: t('Her turn. The same finger, the same card.', 'Le toca a ella. El mismo dedo, la misma carta.') },
    { write: t('you can keep practicing.', 'puedes seguir practicando.'), pose: { body: 'lean', eyes: 'happy', ant: 'up' } },
  ],
  letGoAgain: [
    { tell: t('She takes it back. She does not ask why.', 'Ella la recupera. No pregunta por qué.') },
    { write: t("take your time. it's only 3:04.", 'tómate tu tiempo. apenas son las 3:04.'), pose: { body: 'sit', eyes: 'calm', ant: 'calm' } },
  ],
  wonDark: [
    { tell: t('You win. It is the quietest one of the week.', 'Ganas. Es la victoria más callada de la semana.') },
    { tell: t('She turns the Blackout over and slides it across the table.', 'Ella voltea el Apagón y lo desliza por la mesa.') },
    { write: t('do you want it?', '¿la quieres?'), pose: { eyes: 'calm', ant: 'calm' } },
    { ask: [
      takeIt,
      { t: t('But I won.', 'Pero gané.'), then: [
        { write: t('you did. well played. do you want it?', 'sí. bien jugado. ¿la quieres?'), pose: { eyes: 'happy', ant: 'up' } },
        { ask: [
          takeIt,
          { t: t("What if I don't?", '¿Y si no?'), then: [
            { write: t("then we sit here. it's a nice dark.", 'entonces nos quedamos aquí. es una buena oscuridad.'), pose: { body: 'back', eyes: 'closed', ant: 'calm', wings: 'open' } },
            { tell: t('You sit there for a while. The card lies between you, face up.', 'Se quedan un rato así. La carta está en medio, boca arriba.') },
            { ask: [takeIt] },
          ] },
        ] },
      ] },
    ] },
  ],
  lostLit: [
    { say: t('Mommy WON!~ Did you see? One MORE?', '¡Ganó MAMI!~ ¿Viste? ¿Una MÁS?'), pose: { body: 'sit', eyes: 'happy', mouth: 'laugh', ant: 'right', wings: 'flap' } },
    { tell: t('She is already shuffling. Her antennae are still pointing at the window.', 'Ya está barajando. Sus antenas siguen apuntando a la ventana.') },
    { ask: [
      { t: t('One more.', 'Una más.'), do: { ending: 'onemore' } },
      { t: t('No more.', 'Ya no.'), do: { flag: 'switch' }, then: [
        { say: t('A SHORT one! With the lights on! Lampy? With the LIGHTS on?', '¡Una CORTITA! ¡Con las luces prendidas! ¿Lamparita? ¿Con las LUCES?'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'right', wings: 'droop' } },
        { tell: t('Her hands have stopped shuffling. Her mouth has not noticed yet.', 'Sus manos ya dejaron de barajar. La boca todavía no se da cuenta.') },
        { tell: t('You look up at the lights.', 'Miras las luces.') },
      ] },
    ] },
  ],
};
