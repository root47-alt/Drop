import { t } from './t.ts';
import type { AgainScript, Beat, EveningScript, Reply } from './types.ts';

/**
 * The phone, days 1 to 6. Evening n lies between night n and night n + 1:
 * "last night" is night n, and the practised post is a hint for the first bright hand of night n + 1.
 * Day 4 therefore speaks about hand 2 (hand 1 is by candle), day 5 says that everything acts, day 6 that nothing does.
 *
 * - `lights` is @nolights as well: sockets that were empty or dark this morning are full again, and it was her. She says so when they light up.
 *   It has to be true for one light and for five. On the sixth evening all of them had gone out but one: night 6 ends like that.
 * - In `visit` the flag `full` means that your pockets are: then whatever Noa lends you stays there.
 * - A line in `back` that starts with "@nolights: " is a notification from her other account, not a chat message.
 * - The effects of write / visit / fix are inside the beats. Tricks start on night 3, so evening 1 gives dust instead.
 * - Every picture of her has something in front of her mouth. Noa notices on evening 3.
 * - An excuse gains nothing, and she always knows. Until day 5 only @nolights says so. On day 6 she says it to you.
 * - Chat and @lumi.glows are the painted mouth: Mommy while she shows off or fusses, "I" as soon as she is caught. So there is hardly any Mommy
 *   in the chat of day 5 and none on day 6. @nolights never says the word, and never says what she shouted at the window on night 1. It only says whom it was for.
 * - Noa hears the word on day 1, jokes about it every day, finds out on day 5 that it is the name of a lipstick, and on day 6 just asks how she is.
 *   Watt believes it: your mother rang (day 5), your mother was at his window (second week, day 4). She does not go in before day 6 of that week.
 */
export const evenings: EveningScript[] = [
  {
    day: 1,
    chat: [
      t("HI!~ It's MOMMY, from last night! The one with the WINGS.", '¡HOLA!~ ¡Soy MAMI, la de la ventana! La de las ALAS.'),
      t("Your number was on the electricity bill. I couldn't put it DOWN.", 'Tu número estaba en el recibo de la luz. No pude SOLTARLO.'),
      t('That "LOVE you" was for the LAMP, obviously. How is she?', 'El "TE QUIERO" era para la LÁMPARA, claro. ¿Cómo está?'),
    ],
    replies: [
      { kind: 'sweet', t: t("She hasn't been the same since.", 'Desde anoche ya no es la misma.'), do: { att: 1 }, back: [
        t('I KNEW it. Did she flicker? Tell Mommy she FLICKERED.', 'Lo SABÍA. ¿Parpadeó? Dile a Mami que PARPADEÓ.'),
      ] },
      { kind: 'excuse', t: t("Can't talk. Battery at 1%.", 'No puedo hablar. Batería al 1%.'), do: {}, back: [
        t('Your last ONE percent? And you spent it on MOMMY?', '¿Tu último UNO por ciento? ¿Y lo gastas en MAMI?'),
        t("@nolights: it says 84. you can read it from the tree. i didn't say anything", '@nolights: dice 84. se lee desde el árbol. no dije nada'),
      ] },
      { kind: 'honest', t: t("I'm fine too, thanks.", 'Yo también estoy bien, gracias.'), do: { trust: 1 }, back: [
        t('OH! You! The one who does her TYPING!', '¡Ah! ¡Eres TÚ! ¡Quien le escribe los MENSAJES!'),
        t('And how are YOU? ...Short version.', '¿Y TÚ cómo estás? ...Versión corta.'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t("Two little BLUE lights! For MOMMY?~ You shouldn't have!", '¡Dos lucecitas AZULES! ¿Para MAMI?~ ¡No te hubieras molestado!'),
      t('@nolights: i know what the two blue check marks mean', '@nolights: sé lo que significan las dos palomitas azules'),
    ] },
    glows: [
      { t: t('Mommy made a FRIEND!~ Sixty watts. Warm white. Comes with a PERSON.', '¡Mami hizo una AMIGA!~ Sesenta watts. Luz cálida. Viene con una PERSONA.'), at: t('a ROOFTOP', 'una AZOTEA'), pic: { pose: { eyes: 'away', ant: 'up', wings: 'open' }, prop: 'lamp' } },
      { t: t("This is my ONLY account. There isn't another one. Stop LOOKING.", 'Esta es mi ÚNICA cuenta. No hay otra. Dejen de BUSCAR.'), pic: { pose: { eyes: 'sly', ant: 'twitch', wings: 'calm' }, prop: 'thumb' } },
    ],
    nolights: [
      { t: t('i have one follower. nobody move', 'me sigue una persona. que nadie se mueva') },
      { t: t("it wasn't for the lamp. i turned around to see who'd said it. drainpipe", 'no era para la lámpara. me di la vuelta para ver quién lo había dicho. ahí estaba la cañería') },
      { t: t('was on my way somewhere last night. there was a light on', 'anoche iba camino a otro lado. había una luz prendida'), at: t('a tree', 'un árbol') },
    ],
    lights: t("the stairs had light to spare. you didn't. i moved some over. i left a leaf", 'en la escalera sobraba luz. a ti te faltaba. te pasé un poco. dejé una hoja'),
    secret: [
      { trust: 1, post: { t: t('was rude to a fridge last night. it was only doing its job', 'anoche fui grosera con un refrigerador. solo hacía su trabajo') } },
    ],
    practised: {
      eyes: { t: t('taught my eyes to sparkle at the wrong card. walked into a bus stop. sparkling', 'les enseñé a mis ojos a brillar por la carta equivocada. choqué con una parada de autobús. brillando') },
      antennae: { t: t("trained my left antenna in a spoon for two hours. it can do one thing now. it's the wrong thing", 'dos horas entrenando mi antena izquierda frente a una cuchara. ya sabe hacer una cosa. es la equivocada') },
      wings: { t: t('practiced opening my wings for the wrong card. fell off a wall twice. once was on purpose', 'practiqué abrir las alas por la carta equivocada. me caí de un muro dos veces. una fue a propósito') },
    },
    noa: [
      t('let me get this right. through the window. SIXTH floor. and she came for the LAMP', 'a ver si entendí. por la ventana. SEXTO piso. y vino por la LÁMPARA'),
      t('how many WATTS', '¿de cuántos WATTS?'),
      { you: [
        { t: t('She took a spoon, too.', 'También se llevó una cuchara.'), back: [t('a SPOON. count the others', 'una CUCHARA. cuenta las demás')] },
        { t: t('She calls herself Mommy.', 'Se hace llamar Mami.'), back: [t('hold on. she calls herself WHAT', 'perdón, ¿se hace llamar CÓMO?')] },
      ] },
      t("come over. and don't wash that jacket", 'ven a mi casa. y no laves ese abrigo'),
    ],
    write: [
      { if: { again: true },
        then: [
          { tell: t('The street lamp again, nineteen pictures of it. Number twenty is your window.', 'Otra vez diecinueve fotos del farol. La número veinte es de tu ventana.') },
          { say: t("That one's a SQUARE lamp!", '¡Ese farol es de los CUADRADOS!') },
        ],
        else: [
          { tell: t('You write until the last bus goes by. She sends nineteen pictures of the same street lamp.', 'Se escriben hasta que pasa el último autobús. Te manda diecinueve fotos del mismo farol.') },
          { say: t("This one's from the LEFT!", '¡Esta es desde la IZQUIERDA!') },
        ] },
      { do: { att: 2, dust: 1 } },
    ],
    visit: [
      { if: { again: true },
        then: [
          { tell: t('Noa has the lint roller ready. You put your arms out, like at the airport.', 'Noa ya tiene listo el quitapelusas. Abres los brazos, como en el aeropuerto.') },
          { tell: t('What comes off goes into a sandwich bag marked EXHIBIT B. Exhibit A has its own shelf.', 'Lo que sale va a otra bolsa de sándwich: PRUEBA B. La PRUEBA A ya tiene su propio estante.') },
        ],
        else: [
          { tell: t('Noa goes over your jacket with a lint roller and holds it up to the light. It glitters.', 'Noa te pasa un quitapelusas por el abrigo y lo ve a contraluz. Brilla.') },
          { tell: t('It goes into a sandwich bag marked EXHIBIT A. You are put in charge of it.', 'Va a una bolsa de sándwich que dice PRUEBA A. Queda a tu cargo.') },
          { tell: t('"Does she know you\'re not the lamp?" says Noa. You say it has come up.', '"¿Ya sabe que tú no eres la lámpara?", pregunta Noa. Dices que el tema ya salió.') },
        ] },
      { do: { att: -1, trust: 1, dust: 1 } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('There is a note on the stairs, fifth floor: NOW THE PADLOCK IS GONE TOO. IT IS A VERY NICE LEAF.', 'En la escalera, quinto piso, hay un papel: AHORA TAMBIÉN FALTA EL CANDADO. ESO SÍ, LA HOJA ES MUY BONITA.') },
          { tell: t('You know where the padlock is. You walk a little faster, with a new bulb up your sleeve.', 'Tú sabes dónde está el candado. Subes un poco más rápido, con un foco nuevo en la manga.') },
        ],
        else: [
          { tell: t('There is a note on the stairs, fifth floor: WHO TOOK MY LIGHTS. WHY IS THERE A LEAF.', 'En la escalera, quinto piso, hay un papel: ¿QUIÉN SE LLEVÓ MIS LUCES? ¿POR QUÉ HAY UNA HOJA DE ÁRBOL?') },
          { tell: t('You walk past it with a new bulb up your sleeve.', 'Pasas de largo con un foco nuevo en la manga.') },
        ] },
      { fx: 'bulb' }, { do: { light: 1 } },
    ],
  },
  {
    day: 2,
    chat: [
      t('If your neighbor asks, last night was a pigeon. A very PRETTY one.', 'Si tu vecino pregunta, lo de anoche fue una paloma. Una muy BONITA.'),
      t('Now hold the phone up to the lamp. Mommy wants a WORD.', 'Ahora acércale el cel a la lámpara. Mami quiere HABLAR con ella.'),
    ],
    replies: [
      { kind: 'sweet', t: t("Okay. She's listening.", 'Ya. Te está escuchando.'), do: { att: 1 }, back: [
        t("Hi, GORGEOUS!~ It's Mommy. You never CALL.", '¡Hola, PRECIOSA!~ Soy Mami. Nunca me LLAMAS.'),
        t("Blink if they won't LET you. ...I SAW that.", 'Parpadea si no te DEJAN. ...¡LO VI!'),
        t('LOVE you!~ No, YOU hang up. ...Put your PERSON back on.', '¡TE QUIERO!~ No, cuelga TÚ. ...Pásame a tu PERSONA.'),
      ] },
      { kind: 'excuse', t: t("She's asleep.", 'Está dormida.'), do: {}, back: [
        t('With the light ON? What a PROFESSIONAL.', '¿Con la luz PRENDIDA? Qué PROFESIONAL.'),
      ] },
      { kind: 'no', t: t("No. She's a lamp.", 'No. Es una lámpara.'), do: { no: 1, trust: 1, att: -1 }, back: [
        t('NO? Fine! I know PLENTY of lamps!', '¿NO? ¡Muy bien! ¡Conozco MUCHAS lámparas!'),
        t('They all went to VOICEMAIL.', 'Todas me mandaron al BUZÓN.'),
        t('@nolights: they said no to me today. nicely. sat in a tree about it. good tree', '@nolights: hoy me dijeron que no. de buena manera. me fui a sentar a un árbol. buen árbol'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t('So QUIET. Oh! You already gave her the phone!', 'Qué SILENCIO. ¡Ah! ¡Ya le diste el teléfono!'),
      t('Hi, gorgeous! Great TALK.~ LOVE you! Bye!', '¡Hola, preciosa! Qué buena CHARLA.~ ¡TE QUIERO! ¡Bye!'),
    ] },
    glows: [
      { t: t("Somebody on the 9 bus called me a BUTTERFLY. I've blocked the BUS.", 'Alguien en el autobús 9 me dijo MARIPOSA. Ya bloqueé al AUTOBÚS.'), pic: { pose: { eyes: 'cross', ant: 'flat', wings: 'open' }, prop: 'cup' } },
      { t: t('Mommy had cake for lunch.~ The WHOLE cake. Very good. Very ROUND.', 'Mami almorzó pastel.~ El pastel ENTERO. Muy rico. Muy REDONDO.'), at: t('PARIS', 'PARÍS'), pic: { pose: { eyes: 'closed', ant: 'up', wings: 'calm' }, prop: 'cake' } },
    ],
    nolights: [
      { t: t("went to another window first. it had a television in it. i'm not proud", 'primero fui a otra ventana. tenía una tele adentro. no estoy orgullosa') },
      { t: t('it was dark for four seconds last night. i remember all four', 'anoche estuvo oscuro cuatro segundos. me acuerdo de los cuatro'), at: t('the same tree', 'el mismo árbol') },
      { t: t('for the record. i know where the lamp is', 'que conste. sí sé dónde está la lámpara') },
    ],
    lights: t('put some light back for you. i wiped the kisses off first. most of them', 'te repuse un poco de luz. antes limpié los besos. casi todos'),
    secret: [
      { trust: 2, post: { t: t("asked about tomorrow last night. it's not a word i use much", 'anoche pregunté por mañana. no es una palabra que use mucho') } },
    ],
    practised: {
      eyes: { t: t('my eyes can be delighted by a brick now. the brick was very nice about it', 'mis ojos ya se emocionan con un ladrillo. el ladrillo se portó muy bien') },
      antennae: { t: t('kept both antennae up for three hours. picked up the weather forecast. it was wrong too', 'tuve las dos antenas levantadas tres horas. capté el pronóstico del clima. también se equivocó') },
      wings: { t: t('opened my wings at nothing eighty times. a pigeon applauded, or left. same sound', 'abrí las alas ochenta veces por nada. una paloma aplaudió, o se fue. suena igual') },
    },
    noa: [
      t("so mommy tried your NEIGHBOR'S window first", 'o sea que mami primero probó con la ventana del VECINO'),
      { you: [
        { t: t('He has a television.', 'Él sí tiene tele.'), back: [t('you came second to a TELEVISION', 'quedaste en segundo lugar. contra una TELE')] },
        { t: t('She says it was a pigeon.', 'Dice que fue una paloma.'), back: [t("pigeons don't keep the CURTAIN", 'las palomas no se quedan con la CORTINA')] },
      ] },
      t('ask her if she has a ROUTE', 'pregúntale si tiene una RUTA'),
      t("i'm reading an article about moths. come by. it's LONG", 'estoy leyendo un artículo sobre polillas. ven. está LARGO'),
    ],
    watt: t('Bulbs start at two. Questions start at five.', 'Los focos, desde dos. Las preguntas, desde cinco.'),
    write: [
      { if: { again: true },
        then: [
          { tell: t("At 1:30 she is at the wrong window, by invitation, telling you about your neighbor's show.", 'A la 1:30 ella está en la ventana equivocada, esta vez con invitación, contándote la serie de tu vecino.') },
          { write: t('somebody taps on her window at three in the morning. and she opens it. who does that', 'a la protagonista le tocan la ventana a las tres de la mañana. y va y abre. ¿quién hace eso?') },
        ],
        else: [
          { tell: t('At 1:30 she asks what toast sounds like. You make some, to be accurate.', 'A la 1:30 te pregunta cómo suena el pan tostado. Haces uno, por rigor científico.') },
          { fx: 'toast' },
          { write: t('again. closer to the phone', 'otra vez. más cerca del teléfono') },
        ] },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { if: { again: true },
        then: [
          { tell: t('Noa has read the other half of the article and lends you the sweater again.', 'Noa leyó la otra mitad del artículo y te vuelve a prestar el suéter.') },
          { tell: t('"They don\'t hate wool. Take it anyway. It suits you."', '"No odian la lana. Llévatelo de todos modos. Te queda bien."') },
        ],
        else: [
          { tell: t('Noa has read half an article about moths and lends you a wool sweater.', 'Noa leyó medio artículo sobre polillas y te presta un suéter de lana.') },
          { tell: t('"They hate wool. Or they eat it. It was a long article."', '"Odian la lana. O se la comen. Era un artículo largo."') },
          { tell: t('You ask what the other half says. "Probably the important half," says Noa.', 'Preguntas qué dice la otra mitad. "Seguro la mitad importante", dice Noa.') },
        ] },
      { if: { flag: 'full' }, then: [{ tell: t('Your pockets are full. Noa puts the sweater on. "Just in case."', 'Tienes los bolsillos llenos. El suéter se lo pone Noa. "Por si acaso."') }] },
      { do: { att: -1, trust: 1, trick: 'sweater' } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('The note on the stairs has one new line: NOBODY TELL ME HOW IT ENDS.', 'El papel de la escalera tiene un renglón nuevo: QUE NADIE ME CUENTE EL FINAL.') },
          { tell: t('Underneath, in lipstick: she opens the WINDOW. Signed, a pigeon.', 'Debajo, con labial: ella abre la VENTANA. Firma: una paloma.') },
        ],
        else: [
          { tell: t('On your way up with a new bulb you pass the note on the stairs. Two new lines: WHO HIT MY WINDOW. WHO STEALS HALF A CURTAIN.', 'Subes con un foco nuevo y pasas junto al papel de la escalera. Dos renglones más: ¿QUIÉN CHOCÓ CON MI VENTANA? ¿QUIÉN SE ROBA MEDIA CORTINA?') },
          { tell: t('Somebody has answered in lipstick: a very PRETTY pigeon.', 'Alguien contestó con labial: una paloma muy BONITA.') },
        ] },
      { fx: 'bulb' }, { do: { light: 1 } },
    ],
  },
  {
    day: 3,
    chat: [
      t("Mommy looked into Noa. Doesn't GLOW. What a nice person.", 'Mami ya investigó a Noa. No BRILLA. Qué buena persona.'),
      t('I forgot my umbrella at yours. By ACCIDENT.', 'Se me olvidó el paraguas en tu casa. Sin QUERER.'),
      t('Mommy worries.~ Has it EATEN? Send a PICTURE.', 'Mami se preocupa.~ ¿Ya COMIÓ? Manda FOTO.'),
    ],
    replies: [
      { kind: 'sweet', t: t('It has its own hook now.', 'Ya tiene su propio gancho.'), do: { att: 1 }, back: [
        t('A HOOK? I paid four hundred a month for LESS.', '¿Un GANCHO? Yo pagaba cuatrocientos al mes por MENOS.'),
      ] },
      { kind: 'excuse', t: t('What umbrella?', '¿Qué paraguas?'), do: {}, back: [
        t('The one in the MIDDLE of the ROOM.', 'El que está en MEDIO del CUARTO.'),
        t("You'd lose your BULBS if they weren't screwed IN.", 'No pierdes los FOCOS porque los tienes ENROSCADOS.'),
        t("@nolights: they've been stepping over it all day. very carefully", '@nolights: lleva todo el día esquivándolo. con mucho cuidado'),
      ] },
      { kind: 'no', t: t('Please pick it up tonight.', 'Llévatelo esta noche, por favor.'), do: { no: 1, trust: 1, att: -1 }, back: [
        t("Fine. You can't see it, but my wings are FOLDED.", 'Bueno. No me ves, pero estoy de alas CRUZADAS.'),
        t("@nolights: they want their floor back. it's a nice floor. fair", '@nolights: quiere su piso de vuelta. es un piso bonito. es justo'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t("No answer. You opened it INDOORS, didn't you.", 'No contestas. Lo abriste ADENTRO, ¿verdad?'),
      t('The fourth floor across the street has a DIMMER, by the way.', 'El cuarto piso de enfrente tiene luz REGULABLE, por cierto.'),
    ] },
    glows: [
      { t: t("A REAL artist did Mommy's lipstick last night.~ Look at it. LOOK.", 'Anoche a Mami le pintó los labios una mano de ARTISTA.~ Miren. MIREN.'), pic: { pose: { eyes: 'happy', ant: 'up', wings: 'open' }, prop: 'sleeve' } },
      { t: t('The moon has watched ALL my stories. Get a HOBBY.', 'La luna vio TODAS mis historias. Que se busque un PASATIEMPO.'), at: t('VIP area', 'zona VIP'), pic: { pose: { body: 'turn', eyes: 'away', ant: 'flat', wings: 'fold' }, prop: 'card' } },
    ],
    nolights: [
      { t: t("left the moon on read again. it's right outside. it can see i'm home", 'volví a dejar a la luna en visto. está aquí afuera. ve que estoy en casa'), at: t('still the tree', 'sigue siendo el árbol') },
      { t: t("still wearing last night's lipstick. i didn't draw it myself", 'sigo con el labial de anoche. no lo dibujé yo'), pic: { pose: { eyes: 'calm', ant: 'calm', wings: 'calm' }, prop: 'leaf' } },
    ],
    lights: t("if anybody asks, the wind put your lights back on. it wasn't the wind", 'si alguien pregunta, el viento te volvió a prender las luces. no fue el viento'),
    secret: [
      { trust: 2, post: { t: t("left something at someone's place. usually i just leave", 'dejé algo en una casa. normalmente solo dejo la casa') } },
    ],
    practised: {
      eyes: { t: t("practiced my eyes on a dog. it ran to look. there was nothing there. it wasn't even angry", 'practiqué los ojos con un perro. corrió a ver. no había nada. ni siquiera se enojó') },
      antennae: { t: t("taught my antennae to get excited about nothing. they'd been waiting years for someone to ask", 'les enseñé a mis antenas a emocionarse por nada. llevaban años esperando que alguien se lo pidiera') },
      wings: { t: t('my wings open for no reason now. learned it on the 9 bus. sorry, everyone on the 9 bus', 'mis alas ya se abren sin motivo. aprendieron en el autobús 9. perdón a todo el autobús 9') },
    },
    noa: [
      t('serious question. does she like you or your electricity', 'pregunta seria. ¿le gustas tú o tu electricidad?'),
      { you: [
        { t: t('Can I get back to you on that?', '¿Te contesto luego?'), back: [t('you typed for FOUR MINUTES to write that', 'escribiste CUATRO MINUTOS para poner eso')] },
        { t: t('Mommy says both.', 'Mami dice que las dos cosas.'), back: [t("next one that starts with 'mommy', i'm blocking you", "el próximo que empiece con 'mami' y te bloqueo")] },
      ] },
      t('bring me a photo of her. a NORMAL one', 'tráeme una foto de ella. una NORMAL'),
    ],
    watt: t("That one? Fourteen years. That's not the price.", '¿Ese? Catorce años. No es el precio.'),
    write: [
      { if: { again: true },
        then: [
          { tell: t('At 2:40 the capitals stop again. They are very punctual.', 'A las 2:40 se acaban otra vez las mayúsculas. Son muy puntuales.') },
          { write: t("it said you were typing for nine minutes. then you sent 'ok'. can i see the rest", "estuviste nueve minutos escribiendo y me mandaste 'ok'. ¿y lo demás?") },
        ],
        else: [
          { tell: t('At 2:40 the capitals stop.', 'A las 2:40 se acaban las mayúsculas.') },
          { write: t("you don't have to write anything. i just like it when it says you're typing", 'no tienes que escribir nada. me gusta cuando dice que estás escribiendo') },
        ] },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { if: { again: true },
        then: [
          { tell: t("Noa fans out this week's photos of Lumi. Lamp, thumb, cup, cake, sleeve, card. No pairs.", 'Noa abre en abanico las fotos de Lumi de esta semana. Lámpara, pulgar, vaso, pastel, manga, carta. Ni un par.') },
          { tell: t('"She\'s bluffing," says Noa, and lends you the camera again.', '"Puro teatro", dice Noa, y te vuelve a prestar la cámara.') },
        ],
        else: [
          { tell: t('Noa wants to see a photo of her. In the first one a card is in the way. In the next one, a sleeve.', 'Noa quiere ver una foto de Lumi. En la primera estorba una carta. En la siguiente, una manga.') },
          { tell: t('"What is she hiding, TEETH?" says Noa, and lends you an old camera.', '"¿Qué esconde, los DIENTES?", dice Noa, y te presta una cámara vieja.') },
          { tell: t('You look at the photos for a while. Noa looks at you looking.', 'Miras las fotos un buen rato. Noa te mira mirarlas.') },
        ] },
      { if: { flag: 'full' }, then: [{ tell: t('Your pockets are full. The camera stays with Noa. It keeps looking at you.', 'Tienes los bolsillos llenos. La cámara se queda con Noa. No deja de mirarte.') }] },
      { do: { att: -1, trust: 1, trick: 'photo' } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('On the fifth floor, up by the ceiling, the note has changed: IT IS OPEN. BRING TISSUES.', 'En el quinto piso, junto al techo, el papel ya dice otra cosa: ESTÁ ABIERTO. TRAE PAÑUELOS.') },
          { tell: t('Next to it, the three small dents. They are very neat by now.', 'Al lado, las tres abolladuras chiquitas. Ya le salen muy parejas.') },
        ],
        else: [
          { tell: t('You stop on the fifth floor with your new bulb. A note hangs right up by the ceiling: NEXT TIME, KNOCK.', 'Te detienes en el quinto piso con tu foco nuevo. Hay un papel pegado casi en el techo: LA PRÓXIMA VEZ, TOCA.') },
          { tell: t('Next to it, three small dents in the wall. Somebody has been practicing.', 'Al lado, tres abolladuras chiquitas en la pared. Alguien estuvo practicando.') },
        ] },
      { fx: 'bulb' }, { do: { light: 1 } },
    ],
  },
  {
    day: 4,
    chat: [
      t('Quick SURVEY!~ Be HONEST with Mommy.', '¡ENCUESTA rápida!~ A Mami no se le MIENTE.'),
      t('Do I GLOW? Yes, very much, or BLINDING?', '¿Yo BRILLO? Opciones: sí, muchísimo o CEGADORA.'),
    ],
    replies: [
      { kind: 'sweet', t: t("Blinding. I'm typing by feel.", 'Cegadora. Escribo a tientas.'), do: { att: 1 }, back: [
        t("That's NINE votes for blinding! Eight are MINE!", '¡Ya van NUEVE votos por cegadora! ¡Ocho son MÍOS!'),
        t('Careful, lampy! Text Mommy when you get HOME.~', '¡Con cuidado, lamparita! Avísale a Mami cuando llegues a CASA.~'),
        t("@nolights: they're home. i can see the toaster", '@nolights: está en su casa. desde aquí veo la tostadora'),
      ] },
      { kind: 'excuse', t: t('It depends on the angle.', 'Depende del ángulo.'), do: {}, back: [
        t("WHICH angle? I'm moving IN.", '¿QUÉ ángulo? Me mudo AHÍ.'),
      ] },
      { kind: 'honest', t: t('No. I see you fine, though.', 'No. Pero te veo perfectamente.'), do: { trust: 1, flag: 'seen' }, back: [
        t("That wasn't one of the OPTIONS.", 'Esa no era una de las OPCIONES.'),
        t("@nolights: they can see me fine. i've read it six times", '@nolights: me ve perfectamente. ya lo leí seis veces'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t('No answer. GOOD. Never talk to STRANGERS.~', 'No contestas. BIEN. No hables con DESCONOCIDOS.~'),
      t("That's how Mommy got IN.", 'Así entró MAMI.'),
    ] },
    glows: [
      { t: t("Mommy's new LOOK!~ The light goes straight THROUGH my wings now. Very exclusive.", '¡Mami cambió de LOOK!~ La luz ya me ATRAVIESA las alas. Muy exclusivo.'), pic: { pose: { eyes: 'closed', ant: 'droop', wings: 'open' }, prop: 'lamp' } },
      { t: t('Mommy took some ME time.~ On the ceiling. Great view. Lampy never looked UP.', 'Un tiempito para MAMI.~ En el techo. Gran vista. Lamparita nunca miró para ARRIBA.'), at: t('a SPA', 'un SPA'), pic: { pose: { body: 'flop', eyes: 'sly', ant: 'droop' }, prop: 'cup' } },
    ],
    nolights: [
      { t: t('only went up to the ceiling for a minute. came down and it was a different day', 'subí al techo solo un minuto. cuando bajé ya era otro día') },
      { t: t('tried not looking at the window for a while. nine seconds. personal best', 'intenté no mirar la ventana un rato. nueve segundos. récord personal'), at: t('the tree, facing the other way', 'el árbol, mirando para otro lado') },
      { t: t("didn't shout anything last night. the drainpipe had braced itself", 'anoche no grité nada. la cañería ya esperaba el golpe') },
    ],
    lights: t('put your lights back in. from above. you really never look up', 'te volví a poner las luces. desde arriba. de verdad nunca miras hacia arriba'),
    secret: [
      { trust: 3, post: { t: t("you can see the tree through my wing today. luckily it's a good tree", 'hoy se ve el árbol a través de mi ala. por suerte es un buen árbol') } },
    ],
    practised: {
      eyes: { t: t('my eyes lit up at a parking meter today. i felt nothing', 'hoy se me iluminaron los ojos por un parquímetro. no sentí nada') },
      antennae: { t: t('asked my antennae to cheer for a puddle. they did the wave', 'les pedí a mis antenas que animaran a un charco. hicieron la ola') },
      wings: { t: t("my wings were so happy they knocked over four bicycles. i wasn't involved", 'mis alas se pusieron tan contentas que tiraron cuatro bicicletas. yo no tuve nada que ver') },
    },
    noa: [
      t('mommy was on your CEILING', '¿mami estaba en tu TECHO?'),
      { you: [
        { t: t('Since supper. I never looked up.', 'Desde la cena. Nunca miré para arriba.'), back: [t("nobody EVER looks up. that's how they get you", 'NADIE mira para arriba. así caen todos')] },
        { t: t('She wrote a report about me.', 'Escribió un informe sobre mí.'), back: [t('did it have an ACCOUNT NUMBER on it', '¿traía NÚMERO DE CLIENTE?')] },
      ] },
      t('ok new theory. she works for the power company', 'ok, teoría nueva. trabaja para la compañía de luz'),
      t("come over. we're checking MINE next", 'ven. ahora toca revisar el MÍO'),
    ],
    watt: t('Green dust. Same price. I look at it longer.', 'Polvo de ala verde. Mismo precio. Lo miro más rato.'),
    unknown: {
      t: [
        t('Good evening. We hear you have a guest with wings.', 'Buenas noches. Nos cuentan que tienes visita con alas.'),
        t('One display case. Glass. Lady-sized. Label included.', 'Una vitrina. De vidrio. Tamaño dama. Incluye etiqueta.'),
      ],
      offer: t('Buy the display case', 'Comprar la vitrina'), cost: 3, ending: 'specimen', no: t('Our apologies. The label is already printed.', 'Mil disculpas. La etiqueta ya está impresa.'),
    },
    write: [
      { if: { again: true },
        then: [
          { tell: t('She has ten questions about your ceiling. You lie down on the floor to answer them.', 'Tiene diez preguntas sobre tu techo. Te acuestas en el piso para contestarlas.') },
          { write: t("eleven. what do you look at up there when i'm out", 'once. ¿qué miras ahí arriba cuando salgo?') },
          { tell: t('You look up. "A duck," you write. "And a lot of ceiling."', 'Miras hacia arriba. "Un pato", escribes. "Y mucho techo."') },
        ],
        else: [
          { tell: t('She wants news of your ceiling.', 'Quiere noticias de tu techo.') },
          { write: t('the crack over the door. does it still look like a duck', 'la grieta de arriba de la puerta. ¿todavía parece un pato?') },
          { tell: t('You lie down on the floor to check. It does.', 'Te acuestas en el piso para revisar. Sí, todavía.') },
        ] },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { if: { again: true },
        then: [
          { tell: t('Noa opens the door with the flashlight already pointing at the ceiling. "Clear."', 'Noa abre la puerta con la linterna ya apuntando al techo. "Despejado."') },
          { tell: t('You get the flashlight. Noa goes to count the spoons.', 'Te quedas con la linterna. Noa se va a contar las cucharas.') },
        ],
        else: [
          { tell: t('Noa gives you a flashlight. "For ceilings."', 'Noa te da una linterna. "Para los techos."') },
          { tell: t("You both look up. It is only Noa's ceiling. You check the corners anyway.", 'Miran hacia arriba. Es el techo de Noa, nada más. Aun así, revisan las esquinas.') },
          { tell: t('"You\'re humming," says Noa. You stop. The tune had stopped a note too early anyway.', '"Estás tarareando", dice Noa. Te callas. De todos modos a la melodía le falta una nota.') },
        ] },
      { if: { flag: 'full' }, then: [{ tell: t('Your pockets are full. Noa takes the flashlight back and sleeps with it on.', 'Tienes los bolsillos llenos. Noa recupera la linterna y duerme con ella prendida.') }] },
      { do: { att: -1, trust: 1, trick: 'flashlight' } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('On the fifth floor, another bulb and another note: THE LEFT ONE AGAIN. I BOUGHT A BOX.', 'En el quinto piso hay otro foco y otro papel: OTRA VEZ EL DE LA IZQUIERDA. YA COMPRÉ UNA CAJA.') },
          { fx: 'bulb' },
          { tell: t('You change the left one. From below, through the floor, one clap.', 'Cambias el de la izquierda. Desde abajo, a través del piso, un aplauso. Uno.') },
        ],
        else: [
          { tell: t("A bulb is taped to the wall on the fifth floor. The note says: YOUR LEFT ONE FLICKERS. IT'S DRIVING ME CRAZY.", 'En el quinto piso hay un foco pegado con cinta. El papel dice: EL TUYO DE LA IZQUIERDA PARPADEA. ME DESESPERA.') },
          { fx: 'bulb' },
          { tell: t('You change the left one. From below, through the floor: "FINALLY."', 'Cambias el de la izquierda. Desde abajo, a través del piso: "POR FIN."') },
        ] },
      { do: { light: 1 } },
    ],
  },
  {
    day: 5,
    chat: [
      t('About last night. NOTHING happened.', 'Lo de anoche no PASÓ.'),
      t("Don't read in the dark, you'll ruin your EYES. Put a LIGHT on.", 'No leas a oscuras, que te arruinas la VISTA. Prende la LUZ.'),
      t("Did I write something? I didn't. What did it SAY?", '¿Escribí algo? No escribí nada. ¿Qué DECÍA?'),
    ],
    replies: [
      { kind: 'sweet', t: t("It's our secret.", 'Es nuestro secreto.'), do: { att: 1 }, back: [
        t("A SECRET? Perfect. Don't tell ME.", '¿Un SECRETO? Perfecto. A MÍ no me lo cuentes.'),
      ] },
      { kind: 'excuse', t: t('It was too dark to read.', 'Estaba muy oscuro para leer.'), do: {}, back: [
        t('PERFECT. Great. What a RELIEF.', 'PERFECTO. Genial. Qué ALIVIO.'),
        t('@nolights: they were holding the candle', '@nolights: la vela no la tenía yo'),
      ] },
      { kind: 'honest', t: t("To ask you when it's dark.", 'Que te pregunte cuando esté oscuro.'), do: { trust: 1 }, back: [
        t("That wasn't MOMMY. ...Is it dark YET?", 'Esa no fue MAMI. ...¿Ya está OSCURO?'),
        t('@nolights: it was backwards. they read it anyway', '@nolights: estaba escrito al revés. lo leyó de todos modos'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t("Good! EXACTLY! There's nothing to SAY!", '¡Bien! ¡EXACTO! ¡No hay nada que DECIR!'),
      t('Say SOMETHING.', 'Di ALGO.'),
    ] },
    glows: [
      { t: t("I'm GREAT. Never been greater. Slept like a LAMP.", 'Estoy GENIAL. Nunca estuve más genial. Dormí como una LÁMPARA.'), at: t('EVERYWHERE', 'en TODAS partes'), pic: { pose: { eyes: 'wide', ant: 'up', wings: 'open' }, prop: 'thumb' } },
      { t: t('This candle FOLLOWED me home. Mommy says I can KEEP it.', 'Esta vela me SIGUIÓ a mi casa. Mami dice que me la puedo QUEDAR.'), pic: { pose: { eyes: 'away', ant: 'flat', wings: 'fold' }, prop: 'sleeve' } },
    ],
    nolights: [
      { t: t("muted lumi.glows today. she's a lot", 'hoy silencié a lumi.glows. es muy intensa') },
      { t: t('lights were off for eleven minutes. nothing hurt. not telling them', 'las luces estuvieron apagadas once minutos. no me dolió nada. no se lo voy a contar'), at: t('the tree', 'el árbol') },
    ],
    lights: t('gave you some more light. last night there was almost none and i said things', 'te puse más luz. anoche casi no había y dije cosas'),
    secret: [
      { trust: 3, post: { t: t("saw their face by candle. it's been there all week", 'le vi la cara a la luz de una vela. estuvo ahí toda la semana') } },
      { trust: 5, post: { t: t('the rest of the sentence was: got there', 'lo que faltaba de la frase era: llegué') } },
    ],
    practised: {
      eyes: { t: t("eyes first. then all the rest. i'm not having another honest night", 'primero los ojos. después todo lo demás. no pienso tener otra noche honesta') },
      antennae: { t: t('antennae first, then everything. if it moves tonight, it rehearsed', 'primero las antenas, después todo. lo que se mueva esta noche está ensayado') },
      wings: { t: t("started with the wings and couldn't stop. every part of me has lines tonight", 'empecé por las alas y no pude parar. esta noche todas mis partes tienen libreto') },
    },
    noa: [
      t("called the power company. she doesn't work there. left a moth guide at your door", 'llamé a la compañía de luz. no trabaja ahí. te dejé una guía de polillas en la puerta'),
      t("one page is torn out. there's lipstick on the edge. not my shade", 'le arrancaron una página. hay labial en el borde. no es mi tono'),
      { you: [
        { t: t('Hers is called Mommy.', 'El suyo se llama Mami.'), back: [t("mommy is the SHADE? five days of jokes and it's a LIPSTICK", '¿mami es el TONO? cinco días de chistes y era un LABIAL')] },
        { t: t('What was on the page?', '¿Qué decía esa página?'), back: [t("no idea. the contents say 'adult life'. it's ONE page", "ni idea. en el índice dice 'vida adulta'. es UNA página")] },
      ] },
      t('it also says sugar water. come by. i have a JAR', 'también dice que agua con azúcar. ven. tengo un FRASCO'),
    ],
    watt: t('Power outage. No sales. Worth every cent. Your mother called. The bulbs are fine.', 'Se fue la luz. Cero ventas. Valió cada centavo. Llamó tu mamá. Los focos están bien.'),
    unknown: {
      t: [
        t("You didn't take the case. We respect that.", 'No quisiste la vitrina. Lo respetamos.'),
        t('One bug zapper. Silent. The neighbors will not hear a thing.', 'Una lámpara antiinsectos. Silenciosa. Los vecinos no van a oír nada.'),
      ],
      offer: t('Buy the bug zapper', 'Comprar la lámpara antiinsectos'), cost: 3, ending: 'bzzt', no: t('Our apologies. We also sell toasters.', 'Mil disculpas. También vendemos tostadoras.'),
    },
    write: [
      { if: { again: true },
        then: [
          { tell: t('The three dots come and go for seven minutes. She is getting faster.', 'Los tres puntitos aparecen y desaparecen durante siete minutos. Ya va más rápido.') },
          { say: t('And how about that HUMIDITY!', '¿Y qué me dices de la HUMEDAD?') },
          { tell: t('You talk about humidity until two. You have both read up on it.', 'Hablan de la humedad hasta las dos. Se nota que estudiaron.') },
        ],
        else: [
          { tell: t('The three dots come and go for eleven minutes.', 'Los tres puntitos aparecen y desaparecen durante once minutos.') },
          { say: t('Nice WEATHER lately!', '¡Qué buen CLIMA últimamente!') },
          { tell: t('It is raining. You talk about the weather until two.', 'Está lloviendo. Hablan del clima hasta las dos.') },
        ] },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { if: { again: true },
        then: [
          { tell: t('The page is gone again. This time Noa had made a copy. Of the page next to it.', 'Otra vez falta la página. Esta vez Noa sí le había sacado copia. A la de al lado.') },
          { tell: t("Last week's jar is back on Noa's shelf, still full. Noa thinks it needed more sugar.", 'El frasco de la semana pasada regresó a la repisa de Noa, todavía lleno. Noa cree que le faltaba azúcar.') },
          { if: { not: 'full' }, then: [{ tell: t('On the bus home the new jar gets its usual seat.', 'En el autobús de regreso, el frasco nuevo va en el asiento de siempre.') }] },
        ],
        else: [
          { tell: t('Noa has rubbed a pencil over the page after the torn one, like in the movies. Now it is a gray page.', 'Noa pasó un lápiz por la página que sigue a la arrancada, como en las películas. Ahora es una página gris.') },
          { tell: t('The rest of the guide says sugar water. Noa fills a whole jar.', 'El resto de la guía dice que agua con azúcar. Noa llena un frasco entero.') },
          { tell: t('Noa writes HER on the lid. Then crosses it out and writes LUMI.', 'En la tapa Noa escribe ELLA. Luego lo tacha y pone LUMI.') },
          { if: { not: 'full' }, then: [{ tell: t('The bus home is full. Somebody gives the jar a seat.', 'El autobús de regreso va lleno. Alguien le cede el asiento al frasco.') }] },
        ] },
      { if: { flag: 'full' }, then: [{ tell: t("Your pockets are full. The jar stays on Noa's shelf. Two ants have already moved in.", 'Tienes los bolsillos llenos. El frasco se queda en la repisa de Noa. Ya se mudaron dos hormigas.') }] },
      { do: { att: -1, trust: 1, trick: 'sugar' } },
    ],
    fix: [
      { if: { again: true },
        then: [{ tell: t('A new note on the stairs: SLEPT AGAIN. IS THERE A SECOND VERSE.', 'Un papel nuevo en la escalera: VOLVÍ A DORMIR. ¿HAY SEGUNDA ESTROFA?') }],
        else: [{ tell: t('A new note on the stairs: SOMEBODY HUMMED IN THE DARK. I SLEPT. KEEP THE LIGHTS.', 'Un papel nuevo en la escalera: ALGUIEN TARAREÓ A OSCURAS. DORMÍ. QUÉDATE CON LAS LUCES.') }] },
      { fx: 'bulb' }, { fx: 'hum' },
      { if: { again: true },
        then: [{ tell: t('You change a bulb, humming. There is one note you still get wrong.', 'Cambias un foco, tarareando. Hay una nota que todavía te sale mal.') }],
        else: [{ tell: t('You change a bulb. After a while you notice what you are humming.', 'Cambias un foco. Al rato te das cuenta de lo que vas tarareando.') }] },
      { do: { light: 1 } },
    ],
  },
  {
    day: 6,
    chat: [
      t('hi. how are you? the long version', 'hola. ¿cómo estás? la versión larga'),
      t('3:04 counts as tomorrow. i checked. can i come tomorrow?', 'las 3:04 ya cuentan como mañana. lo revisé. ¿puedo ir mañana?'),
    ],
    replies: [
      { kind: 'sweet', t: t("Yes. I'll open the window.", 'Sí. Yo abro la ventana.'), do: { att: 1 }, back: [
        t("good. i'd only practiced for a no", 'qué bueno. solo había practicado para un no'),
      ] },
      { kind: 'excuse', t: t("There's laundry on the chair.", 'Hay ropa en la silla.'), do: {}, back: [
        t('the chair is empty. i can see it from the tree', 'la silla está vacía. la veo desde el árbol'),
        t("it's ok. i'll ask again at the window. you can say no there too", 'no pasa nada. pregunto otra vez en la ventana. ahí también puedes decir que no'),
      ] },
      { kind: 'no', t: t('Not this time.', 'Esta vez no.'), do: { no: 1, trust: 1, att: -1 }, back: [
        t('ok. thanks for telling me', 'ok. gracias por decirme'),
      ] },
    ],
    onRead: { do: {}, back: [
      t("it's ok. i've had the moon on read all week", 'no pasa nada. yo dejé a la luna en visto toda la semana'),
    ] },
    glows: [
      { t: t('No new posts.', 'Sin publicaciones nuevas.') },
    ],
    nolights: [
      { t: t("unmuted lumi.glows. she isn't saying anything. kind of worried", 'le quité el silencio a lumi.glows. no dice nada. me preocupa un poco') },
      { t: t("i always went for the brightest one first. i don't think that was thirst", 'siempre empezaba por la luz más brillante. no creo que fuera sed') },
      { t: t('still one follower. you can move now', 'todavía me sigue una persona. ya te puedes mover'), at: t('the tree, higher up', 'el árbol, más arriba'), pic: { pose: { eyes: 'calm', ant: 'calm', wings: 'calm' }, prop: 'leaf' } },
    ],
    lights: t('you put them out last night. all but one. i put them back on. so it has company', 'anoche las apagaste. todas menos una. las volví a prender. para que tenga compañía'),
    secret: [
      { trust: 3, post: { t: t('asked how they were before i asked about the lamp. sorry, lamp', 'primero le pregunté cómo estaba y después por la lámpara. perdón, lámpara') } },
      { trust: 4, post: { t: t('stopped at a kitchen window today. stayed for the soup this time', 'hoy me paré en la ventana de una cocina. esta vez me quedé hasta la sopa') } },
      { trust: 5, post: { t: t("i've known where the switch is all week. it isn't my switch", 'sé dónde está el interruptor desde el primer día. no es mi interruptor') } },
    ],
    practised: {
      eyes: { t: t('gave my eyes the day off. they just looked at things. i can recommend it', 'les di el día libre a mis ojos. solo miraron cosas. lo recomiendo') },
      antennae: { t: t('told my antennae they can point at whatever they like now. they both pointed up. rude', 'les dije a mis antenas que ya pueden señalar lo que quieran. las dos señalaron para arriba. qué groseras') },
      wings: { t: t('my wings opened by themselves today. no lamp anywhere. just wind', 'hoy mis alas se abrieron solas. ninguna lámpara cerca. puro viento') },
    },
    noa: [
      t('how is she', '¿cómo está?'),
      t('you can skip the watts', 'los watts te los puedes ahorrar'),
      { you: [
        { t: t('She asked me that. The long version.', 'Me preguntó lo mismo. Versión larga.'), back: [t('ok. i take back the power company', 'ok. retiro lo de la compañía de luz')] },
        { t: t('Tomorrow is the last night.', 'Mañana es la última noche.'), back: [t('i know. the library had a second copy', 'ya sé. la biblioteca tenía otro ejemplar')] },
      ] },
      t("my table's free if you want to write something. or nothing", 'mi mesa está libre si quieres escribir algo. o nada'),
    ],
    watt: t('Switches are free. Nobody asks for one.', 'Los interruptores son gratis. Nadie pide uno.'),
    write: [
      { if: { again: true },
        then: [
          { tell: t('You both said good night at midnight. It is one now. Both phones are still lit.', 'Se dieron las buenas noches a medianoche. Ya es la una. Los dos teléfonos siguen prendidos.') },
          { write: t("it says you're online. i can't put it down", 'dice que estás en línea. no lo puedo soltar') },
          { write: t("go to sleep. i'll leave mine on", 'duérmete. yo dejo el mío prendido') },
          { tell: t('Across the street, in the tree, a very small light stays on.', 'Enfrente, en el árbol, queda prendida una luz muy chiquita.') },
        ],
        else: [
          { tell: t('By one you have both run out of words. The phone lies next to you, lit.', 'A la una ya se les acabaron las palabras. El teléfono está a tu lado, prendido.') },
          { if: { flag: 'seen' },
            then: [{ write: t('i still have it open. the one where you can see me fine', 'todavía lo tengo abierto. el mensaje donde me ves perfectamente') }],
            else: [{ write: t('the smile is still on my hand. it looks tired. long week', 'la sonrisa sigue en mi mano. se ve cansada. fue una semana larga') }] },
          { write: t("you can turn the screen off. i'll still be around", 'puedes apagar la pantalla. voy a seguir por aquí') },
        ] },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { if: { again: true },
        then: [
          { tell: t("You write Lumi a letter at Noa's kitchen table. This time one sheet is enough.", 'Le escribes una carta a Lumi en la cocina de Noa. Esta vez te alcanza con una hoja.') },
          { tell: t('Noa adds "hi". Casually. It takes three sheets.', 'Noa agrega un "hola". Así, casual. Gasta tres hojas.') },
        ],
        else: [
          { tell: t("The library's moth guide is on Noa's kitchen table, with all its pages. Noa has put the jam on top of it.", 'En la mesa de Noa está la guía de polillas de la biblioteca, con todas sus páginas. Noa le puso la mermelada encima.') },
          { tell: t('Next to it you write Lumi a letter. Three sheets of paper for one line.', 'Al lado le escribes una carta a Lumi. Tres hojas para un renglón.') },
          { tell: t('Noa checks the spelling and does not make a single joke.', 'Noa revisa la ortografía y no hace ni un chiste.') },
          { tell: t('At the door Noa hands you two slices of bread in a napkin. "For describing."', 'En la puerta Noa te da dos rebanadas de pan en una servilleta. "Para que se lo describas."') },
        ] },
      { if: { flag: 'full' }, then: [{ tell: t("Your pockets are full. The letter stays on Noa's fridge, under a magnet shaped like a lamp.", 'Tienes los bolsillos llenos. La carta se queda en el refri de Noa, con un imán en forma de lámpara.') }] },
      { do: { att: -1, trust: 1, trick: 'letter' } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('At your door: one bulb and one candle. The note says: FOR THE LAST EPISODE. SHE TALKS LESS IN THE DARK. FIFTH FLOOR.', 'En tu puerta hay un foco y una vela. El papel dice: PARA EL ÚLTIMO EPISODIO. A OSCURAS ELLA HABLA MENOS. QUINTO PISO.') },
          { fx: 'bulb' },
          { tell: t('You put in the bulb. You leave the candle where she can steal it.', 'Pones el foco. Dejas la vela donde ella se la pueda robar.') },
        ],
        else: [
          { tell: t('At your door: one bulb and one candle, side by side. The note says: YOUR PICK. FIFTH FLOOR.', 'En tu puerta hay un foco y una vela, juntos. El papel dice: TÚ ELIGES. QUINTO PISO.') },
          { fx: 'bulb' },
          { tell: t('You put in the bulb. You keep the candle.', 'Pones el foco. Guardas la vela.') },
        ] },
      { do: { light: 1 } },
    ],
  },
];

/** Evening 6: after the honest no this one reply stays on the screen. Pressing it brings her back. The no still counts. */
export const secondThought: Reply = {
  kind: 'honest', t: t('Actually, come.', 'Mejor sí. Ven.'), do: { att: 1 }, back: [
    t('are you sure? you can say no twice. both count', '¿de verdad? puedes decir que no dos veces. las dos cuentan'),
    t("ok. 3:04. i'll bring the cards", 'ok. 3:04. yo llevo las cartas'),
  ],
};

/** If the no still stands at bedtime: 3:04 comes and she keeps her word. Then the same reply is offered once more. */
export const quietNight: Beat[] = [
  { tell: t('3:04. Nobody taps on the glass.', 'Las 3:04. Nadie toca el vidrio.') },
  { wait: 900 },
  { tell: t('It was a good no. It works.', 'Fue un buen no. Funciona.') },
];

/**
 * Second week, and every week after it: she remembers. The replies are the ones above, so every chat asks the same question again.
 * She does not know how last week ended, so nothing here may say it.
 *
 * - The pictures of week one are used again: the same place in the list, the same prop, the same pose.
 * - What runs through the six days: the lamp shop on the corner (2, 4, 6, and Watt on 6), the moon that wants an answer (1, 3, 6),
 *   the tree in the `at` lines, the square of the report she kept (secret 4 and 6) with the note you get wrong on it (fix 5),
 *   your neighbour's series (chat, posts, write and fix 2, fix 3 and 6), and that she looks at you and not at the lamp.
 */
export const eveningsAgain: Partial<Record<number, AgainScript>> = {
  1: {
    chat: [
      t("HI!~ It's MOMMY, from last week! Still the one with the WINGS.", '¡HOLA!~ ¡Soy MAMI, la de la semana pasada! Todavía con ALAS.'),
      t("I've started your new electricity bill. At last, a SEQUEL.", 'Ya empecé tu nuevo recibo de la luz. Por fin salió la SECUELA.'),
      t('How\'s the LAMP? She looked tired. Half of that "LOVE you" was HERS.', '¿Y la LÁMPARA? La vi cansada. Medio "TE QUIERO" era SUYO.'),
    ],
    noa: [
      t('you opened the window AGAIN', '¿le abriste OTRA vez?'),
      { you: [
        { t: t('It was stuffy in here.', 'Aquí hacía calor.'), back: [t('it was THREE DEGREES', 'estábamos a TRES GRADOS')] },
        { t: t('She remembers me.', 'Se acuerda de mí.'), back: [t('so does my LINT ROLLER', 'mi QUITAPELUSAS también')] },
      ] },
      t("at this point it's a subscription", 'a estas alturas ya es una suscripción'),
      t('come over. you know the procedure', 'ven. ya conoces el procedimiento'),
    ],
    glows: [
      { t: t("Mommy's back with her LAMP!~ Didn't see anybody else. Nice SOCKS.", '¡Mami volvió con su LÁMPARA!~ No vio a nadie más. Bonitos CALCETINES.'), at: t('the same ROOFTOP', 'la misma AZOTEA'), pic: { pose: { eyes: 'away', ant: 'up', wings: 'open' }, prop: 'lamp' } },
      { t: t('There is STILL no other account. Did you LIKE it?', 'SIGO sin tener otra cuenta. ¿Te GUSTÓ?'), pic: { pose: { eyes: 'sly', ant: 'twitch', wings: 'calm' }, prop: 'thumb' } },
    ],
    nolights: [
      { t: t('still one follower. the moon sent a request. it already follows me home', 'me sigue la misma persona. la luna me mandó solicitud. y eso que ya me sigue hasta la casa') },
      { t: t("it wasn't half. the lamp got about one watt", 'no fue la mitad. a la lámpara le tocó como un watt') },
      { t: t('left an hour early this time. got exactly as far', 'esta vez salí una hora antes. llegué exactamente al mismo lugar'), at: t('the tree. it kept my branch free', 'el árbol. me guardó la rama') },
    ],
    lights: t('borrowed light from the stairs again. the leaf was nicer this time', 'volví a sacar luz de la escalera. esta vez la hoja era más bonita'),
    secret: [
      { trust: 1, post: { t: t("said the lamp looked tired. lamps don't yawn", 'dije que la lámpara se veía cansada. las lámparas no bostezan') } },
    ],
    practised: {
      eyes: { t: t("my eyes had a lying exam today. they told me they'd failed. perfect score", 'hoy mis ojos tuvieron examen de mentir. me dijeron que reprobaron. nota máxima') },
      antennae: { t: t('my antennae gave a man directions today. completely wrong. he thanked them', 'hoy mis antenas le dieron indicaciones a un señor. todas mal. les dio las gracias') },
      wings: { t: t('practiced opening my wings at the wrong moment. a wedding photo now has hardly any wedding in it', 'practiqué abrir las alas a destiempo. ahora hay una foto de boda donde casi no se ve la boda') },
    },
  },
  2: {
    chat: [
      t('Your neighbor is crying AGAIN. All I did was tell him the ENDING.', 'Tu vecino está llorando OTRA vez. Yo solo le conté el FINAL.'),
      t("Put the lamp on, sweetie. Mommy's prepared a SPEECH.", 'Pásame a la lámpara, mi cielo. Mami preparó un DISCURSO.'),
    ],
    noa: [
      t('my theory from last week still stands', 'mi teoría de la semana pasada sigue en pie'),
      t('remind me which one it was', 'recuérdame cuál era'),
      { you: [
        { t: t('The one with the route.', 'La de la ruta.'), back: [t('right. and now she has REGULARS', 'esa. y ahora ya tiene CLIENTES FIJOS')] },
        { t: t('The power company.', 'La de la compañía de luz.'), back: [t('no. i called them. they know me by NAME now', 'no. ya los llamé. ahora me saludan por mi NOMBRE')] },
      ] },
      t('also i finished that article. come by', 'por cierto, ya terminé el artículo. ven'),
    ],
    glows: [
      { t: t('Got back TOGETHER with the 9 bus. We lasted two STOPS.', 'VOLVÍ con el autobús 9. Duramos dos PARADAS.'), pic: { pose: { eyes: 'cross', ant: 'flat', wings: 'open' }, prop: 'cup' } },
      { t: t('Mommy ate the SAME cake again!~ All of it! It keeps so WELL.', '¡Mami repitió del MISMO pastel!~ ¡Entero! Qué bien se CONSERVA.'), at: t('still PARIS', 'PARÍS, todavía'), pic: { pose: { eyes: 'closed', ant: 'up', wings: 'calm' }, prop: 'cake' } },
    ],
    nolights: [
      { t: t('it was three episodes. i cried into his half of the curtain. he said keep it', 'fueron tres episodios. lloré en su mitad de la cortina. me dijo que me la quedara') },
      { t: t("there's a whole shop of lamps on the corner. i've decided not to know that", 'en la esquina hay toda una tienda de lámparas. decidí que no la vi'), at: t('the tree, the side facing the corner', 'el árbol, del lado que da a la esquina') },
    ],
    lights: t('put some light back. found a kiss from last week on the glass. left it there', 'repuse un poco de luz. en el vidrio había un beso de la semana pasada. ahí lo dejé'),
    secret: [
      { trust: 2, post: { t: t('it was dark for four seconds again. i was already looking', 'otra vez estuvo oscuro cuatro segundos. yo ya estaba mirando') } },
    ],
    practised: {
      eyes: { t: t("my eyes practiced being delighted outside the dentist's. a whole family went in", 'mis ojos practicaron emocionarse en la puerta del dentista. entró una familia entera') },
      antennae: { t: t('trained my antennae to stand up for a cauliflower. the grocer had to sit down', 'les enseñé a mis antenas a ponerse de pie ante una coliflor. el verdulero tuvo que sentarse') },
      wings: { t: t('opened my wings for no reason outside the supermarket. the doors believed me', 'abrí las alas sin motivo frente al supermercado. las puertas me creyeron') },
    },
    watt: t('Loyalty card. After ten bulbs, I nod.', 'Tarjeta de cliente frecuente. Al décimo foco, saludo.'),
  },
  3: {
    chat: [
      t('I forgot the umbrella AGAIN. I think it does it on PURPOSE.', 'OTRA vez se me olvidó el paraguas. Creo que lo hace a PROPÓSITO.'),
      t('Is it all right? Did it ask for MOMMY?', '¿Está bien? ¿Preguntó por MAMI?'),
    ],
    noa: [
      t('still waiting for an answer. you or your electricity', 'sigo esperando la respuesta. ¿tú o tu electricidad?'),
      { you: [
        { t: t('Me. I think.', 'Yo. Creo.'), back: [t("that 'i think' took you a WEEK", "ese 'creo' te tomó una SEMANA")] },
        { t: t('She left her umbrella again.', 'Volvió a dejar su paraguas.'), back: [t('an umbrella TWICE is a toothbrush', 'un paraguas DOS veces ya es un cepillo de dientes')] },
      ] },
      t('also did you eat. asking for your mommy', 'otra cosa. ¿ya comiste? pregunto de parte de tu mami'),
      t('come over. i printed ALL her photos', 'ven. imprimí TODAS sus fotos'),
    ],
    glows: [
      { t: t('My artist is in a BOAT period. The sleeve is part of the WORK.', 'Mi artista está en su etapa del YATE. La manga es parte de la OBRA.'), pic: { pose: { eyes: 'happy', ant: 'up', wings: 'open' }, prop: 'sleeve' } },
      { t: t("The moon can't BLUFF. It's all FACE.", 'La luna no sabe MENTIR. Es pura CARA.'), at: t('a CASINO', 'un CASINO'), pic: { pose: { body: 'turn', eyes: 'away', ant: 'flat', wings: 'fold' }, prop: 'card' } },
    ],
    nolights: [
      { t: t("read everything the moon sent me. twenty-eight messages. they all say 'no rush'", "leí todo lo que me mandó la luna. veintiocho mensajes. todos dicen 'cuando puedas'"), at: t('the tree. it was reading along', 'el árbol. iba leyendo conmigo') },
      { t: t("it might rain. the leaf is for the lipstick they drew. i'll dry", 'puede que llueva. la hoja es para que no se moje lo que me dibujaron. yo me seco'), pic: { pose: { eyes: 'calm', ant: 'calm', wings: 'calm' }, prop: 'leaf' } },
    ],
    lights: t('put some light back. nobody asked this time. i had the wind all ready', 'repuse un poco de luz. esta vez nadie preguntó. ya tenía listo lo del viento'),
    secret: [
      { trust: 2, post: { t: t("the wardrobe has a handle on the inside now. i didn't ask for one", 'el ropero ya tiene manija por dentro. yo no la pedí') } },
    ],
    practised: {
      eyes: { t: t('my eyes lied to a statue all day. it has seen better', 'mis ojos pasaron el día contándole mentiras a una estatua. las ha visto mejores') },
      antennae: { t: t('trained my antennae to always pick the wrong door. there was only one. they managed', 'entrené a mis antenas para elegir siempre la puerta equivocada. solo había una. lo lograron') },
      wings: { t: t('practiced opening my wings for nothing. in an umbrella shop. they all joined in', 'practiqué abrir las alas por nada. en una tienda de paraguas. se abrieron todos') },
    },
    watt: t('Fourteen years and change. The change is on the house.', 'Catorce años y fracción. La fracción va por cuenta de la casa.'),
  },
  4: {
    chat: [
      t("Last week's survey was RIGGED. By me. We're doing it again.", 'La encuesta de la semana pasada estaba ARREGLADA. Por mí. La repetimos.'),
      t('Do I GLOW? Yes, very much, or blinding. ONE vote each.', '¿Yo BRILLO? Sí, muchísimo o cegadora. UN voto por persona.'),
    ],
    noa: [
      t('before you ask. YES, check the ceiling', 'antes de que preguntes. SÍ, revisa el techo'),
      t("i'll hold", 'aquí espero'),
      { you: [
        { t: t('Only the duck.', 'Nada más el pato.'), back: [t('the WHAT', '¿el QUÉ?')] },
        { t: t('I put out a cushion for her.', 'Le puse un cojín.'), back: [t("that's not a trap. that's HOSPITALITY", 'eso no es una trampa. eso es HOSPITALIDAD')] },
      ] },
      t('come over. hands where i can see them', 'ven. y con las manos donde las vea'),
    ],
    glows: [
      { t: t('My wings are BRIGHT and airy now. People pay EXTRA for that.', 'Mis alas ahora son LUMINOSAS y ventiladas. Eso se cobra APARTE.'), pic: { pose: { eyes: 'closed', ant: 'droop', wings: 'open' }, prop: 'lamp' } },
      { t: t("Mommy's ceiling RETREAT has a cushion now.~ She landed right ON it.", 'El RETIRO de Mami en el techo ya incluye cojín.~ Cayó justo ENCIMA.'), at: t('right NEXT to it', 'justo al LADO'), pic: { pose: { body: 'flop', eyes: 'sly', ant: 'droop' }, prop: 'cup' } },
    ],
    nolights: [
      { t: t('they put out a cushion for me. i looked at it the whole way down. missed', 'me pusieron un cojín. lo fui mirando todo el camino. caí al lado') },
      { t: t('walked past the lamp shop today. it took four hours', 'hoy pasé de largo frente a la tienda de lámparas. tardé cuatro horas'), at: t('the tree, eventually', 'el árbol, por fin') },
    ],
    lights: t('put your lights back in from above. then i tried the cushion again. missed', 'te volví a poner las luces desde arriba. luego volví a intentar lo del cojín. fallé'),
    secret: [
      { trust: 3, post: { t: t("there's a square missing from the report. i kept that one", 'al informe le falta un cuadrito. ese me lo quedé yo') } },
    ],
    practised: {
      eyes: { t: t("my eyes rehearsed for the second half tonight. in the first half they're in the audience", 'mis ojos ensayaron para el segundo acto de hoy. en el primero están entre el público') },
      antennae: { t: t("my antennae are on the bench until the second half tonight. they've been stretching since nine", 'hoy mis antenas empiezan en la banca. entran en el segundo tiempo. llevan estirándose desde las nueve') },
      wings: { t: t("my wings have a scene in the second half tonight. they've already taken a bow", 'esta noche mis alas tienen una escena en el segundo acto. ya hicieron la reverencia') },
    },
    watt: t('Your mother looked in. Four hours. Paid in leaves.', 'Tu mamá se asomó. Cuatro horas. Pagó con hojas.'),
  },
  5: {
    chat: [
      t("The lights go out and I get CHATTY. It's a medical thing.", 'Se va la luz y me pongo HABLADORA. Es un tema médico.'),
      t('What did I write THIS time?', '¿Qué escribí ESTA vez?'),
    ],
    noa: [
      t('got you the moth guide AGAIN. the librarian winked at me', 'te saqué OTRA vez la guía de polillas. en la biblioteca me guiñaron el ojo'),
      t("same page gone. same lipstick. mommy's not even trying", 'falta la misma página. el mismo labial. mami ya ni disimula'),
      { you: [
        { t: t("It's the same book, Noa.", 'Es el mismo libro, Noa.'), back: [t('...', '...'), t("i don't want to talk about it", 'no quiero hablar del tema')] },
        { t: t('What does the page say?', '¿Qué dice la página?'), back: [t('you KNOW what it says. so does she', 'tú ya SABES qué dice. ella también')] },
      ] },
      t('come by anyway', 'ven de todos modos'),
    ],
    glows: [
      { t: t("I'm completely CALM. This is my CALM thumb.", 'Estoy TRANQUILÍSIMA. Este es mi pulgar TRANQUILO.'), at: t('under TWELVE lamps', 'debajo de DOCE lámparas'), pic: { pose: { eyes: 'wide', ant: 'up', wings: 'open' }, prop: 'thumb' } },
      { t: t("I RETURNED last week's candle and took this one. It's called a LIBRARY.", 'DEVOLVÍ la vela de la semana pasada y me llevé esta. Eso se llama BIBLIOTECA.'), pic: { pose: { eyes: 'away', ant: 'flat', wings: 'fold' }, prop: 'sleeve' } },
    ],
    nolights: [
      { t: t("lumi.glows says she's calm. in capitals", 'lumi.glows dice que está tranquila. en mayúsculas') },
      { t: t('had eleven minutes to say one thing. i started with the onions', 'tuve once minutos para decir una sola cosa. empecé por la cebolla'), at: t('the tree. it wanted details', 'el árbol. me pidió detalles') },
    ],
    lights: t("gave you some more light. in the dark i almost finish my sentences. that's enough excitement", 'te puse más luz. a oscuras casi termino mis frases. ya fue mucha emoción'),
    secret: [
      { trust: 3, post: { t: t('they were waiting with the candle. the lights were still on', 'me estaba esperando con la vela en la mano. todavía no se iba la luz') } },
      { trust: 5, post: { t: t("i can do the end now. it's 'got there'. i always get stuck on the laundry", "el final ya me sale. es 'llegué'. siempre me trabo en lo de la ropa") } },
    ],
    practised: {
      eyes: { t: t('trained my eyes today. the rest of me took it personally. tonight everybody lies', 'hoy entrené los ojos. las demás partes se lo tomaron a pecho. esta noche mienten todas') },
      antennae: { t: t('trained the antennae first, then everything else. tonight even my elbows are acting', 'primero entrené las antenas y luego todo lo demás. esta noche actúo hasta por los codos') },
      wings: { t: t("wings first, then everything. if any part of me tells the truth tonight, it's new here", 'primero las alas, después todo. si hoy alguna parte de mí dice la verdad, es nueva') },
    },
    watt: t('One sale last night. A candle. To me.', 'Anoche hubo una venta. Una vela. La compré yo.'),
  },
  6: {
    chat: [
      t('hi. same question as last week', 'hola. la misma pregunta de la semana pasada'),
      t("you're allowed a different answer. can i come tomorrow?", 'puedes contestar otra cosa. ¿puedo ir mañana?'),
    ],
    noa: [
      t('say hi to her from me', 'salúdala de mi parte'),
      t('casually', 'pero así, casual'),
      { you: [
        { t: t('How casually?', '¿Qué tan casual?'), back: [t("like i HAVEN'T been practicing", 'como si NO lo hubiera ensayado')] },
        { t: t('You like her.', 'Te cae bien.'), back: [t('i like your SPOONS. she happens to be near them', 'me caen bien tus CUCHARAS. ella anda cerca y ya')] },
      ] },
      t('come over. i bought paper', 'ven. compré papel'),
    ],
    glows: [
      { t: t('No new posts. 1 draft.', 'Sin publicaciones nuevas. 1 borrador.') },
    ],
    nolights: [
      { t: t("lumi.glows left one draft. i opened it. it's in lowercase", 'lumi.glows dejó un borrador. lo abrí. está en minúsculas') },
      { t: t('went into the lamp shop. they were all on. i asked for a switch', 'entré a la tienda de lámparas. estaban todas prendidas. pedí un interruptor') },
      { t: t("started an answer to the moon. didn't send it. it saw me typing", 'empecé a contestarle a la luna. no lo mandé. pero ya vio que estaba escribiendo'), at: t("the tree, two branches up. it didn't ask why", 'el árbol, dos ramas más arriba. no me preguntó por qué'), pic: { pose: { eyes: 'calm', ant: 'calm', wings: 'calm' }, prop: 'leaf' } },
    ],
    lights: t("put some light back for tomorrow. you know what it's for. so do i", 'repuse un poco de luz para mañana. tú ya sabes para qué es. yo también'),
    secret: [
      { trust: 3, post: { t: t('forgot to ask about the lamp today. noticed at four', 'hoy se me olvidó preguntar por la lámpara. me di cuenta a las cuatro') } },
      { trust: 5, post: { t: t('the square i kept says: 1:20. hums my song over the dishes. one note wrong. i do it that way now', 'el cuadrito que guardé dice: 1:20. tararea mi canción lavando los platos. una nota mal. ahora yo también la tarareo así') } },
    ],
    practised: {
      eyes: { t: t('my eyes have stopped acting. today they watched a man eat a sandwich. he started in the middle', 'mis ojos ya no actúan. hoy vieron a un señor comerse un sándwich. empezó por el centro') },
      antennae: { t: t('my antennae do what they like now. they met a snail today. it was mutual', 'mis antenas ya hacen lo que quieren. hoy conocieron a un caracol. el gusto fue mutuo') },
      wings: { t: t('let my wings decide today. they chose a clothesline. between two shirts', 'hoy dejé que mis alas decidieran. eligieron un tendedero. entre dos camisas') },
    },
    watt: t('Switches are free. Somebody asked for one today. In writing.', 'Los interruptores son gratis. Hoy alguien pidió uno. Por escrito.'),
  },
};
