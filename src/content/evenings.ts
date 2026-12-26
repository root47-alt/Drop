import { t } from './t.ts';
import type { Beat, EveningScript, Reply, T } from './types.ts';

/**
 * The phone, days 1 to 6. Evening n lies between night n and night n + 1:
 * "last night" is night n, and the practised post is a hint for the first bright hand of night n + 1.
 * Day 4 therefore speaks about hand 2 (hand 1 is by candle), day 5 says that everything acts, day 6 that nothing does.
 *
 * - A line in `back` that starts with "@nolights: " is a notification from her other account, not a chat message.
 * - The effects of write / visit / fix are inside the beats. Tricks start on night 3, so evening 1 gives dust instead.
 * - Every picture of her has something in front of her mouth. Noa notices on evening 3.
 * - An excuse gains nothing, and she always knows. Until day 5 only @nolights says so. On day 6 she says it to you.
 */
export const evenings: EveningScript[] = [
  {
    day: 1,
    chat: [
      t("HI! It's Lumi, from last night! I was the one with the WINGS.", '¡HOLA! ¡Soy Lumi, la de anoche! Yo era la de las ALAS.'),
      t("Your number was on the electricity bill. I couldn't put it DOWN.", 'Tu número estaba en el recibo de la luz. No pude SOLTARLO.'),
      t("How's the LAMP? Did she ask about me?", '¿Cómo está la LÁMPARA? ¿Preguntó por mí?'),
    ],
    replies: [
      { kind: 'sweet', t: t("She hasn't been the same since.", 'Desde anoche ya no es la misma.'), do: { att: 1 }, back: [
        t('I KNEW it. Did she flicker? Tell me she FLICKERED.', 'Lo SABÍA. ¿Parpadeó? Dime que PARPADEÓ.'),
      ] },
      { kind: 'excuse', t: t("Can't talk. Battery at 1%.", 'No puedo hablar. Batería al 1%.'), do: {}, back: [
        t('Your last ONE percent? And you spent it on ME?', '¿Tu último UNO por ciento? ¿Y lo gastas en MÍ?'),
        t("@nolights: it says 84. you can read it from the tree. i didn't say anything", '@nolights: dice 84. se lee desde el árbol. no dije nada'),
      ] },
      { kind: 'honest', t: t("I'm fine too, thanks.", 'Yo también estoy bien, gracias.'), do: { trust: 1 }, back: [
        t('OH! You! The one who does her TYPING!', '¡Ah! ¡Eres TÚ! ¡Quien le escribe los MENSAJES!'),
        t('And how are YOU? ...Short version.', '¿Y TÚ cómo estás? ...Versión corta.'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t("Two little BLUE lights! For ME? You shouldn't have!", '¡Dos lucecitas AZULES! ¿Para MÍ? ¡No te hubieras molestado!'),
      t('@nolights: i know what the two blue ticks mean', '@nolights: sé lo que significan las dos marquitas azules'),
    ] },
    glows: [
      { t: t('Made a FRIEND last night! Sixty watts. Warm white. Comes with a PERSON.', '¡Anoche hice una AMIGA! Sesenta watts. Luz cálida. Viene con una PERSONA.'), at: t('a ROOFTOP', 'una AZOTEA'), pic: { pose: { eyes: 'away', ant: 'up', wings: 'open' }, prop: 'lamp' } },
      { t: t("This is my ONLY account. There isn't another one. Stop LOOKING.", 'Esta es mi ÚNICA cuenta. No hay otra. Dejen de BUSCAR.'), pic: { pose: { eyes: 'sly', ant: 'twitch', wings: 'calm' }, prop: 'thumb' } },
    ],
    nolights: [
      { t: t('i have one follower. nobody move', 'me sigue una persona. que nadie se mueva') },
      { t: t('was on my way somewhere last night. there was a light on', 'anoche iba camino a otro lado. había una luz encendida'), at: t('a tree', 'un árbol') },
    ],
    secret: [
      { trust: 1, post: { t: t('was rude to a fridge last night. it was only doing its job', 'anoche fui grosera con un refrigerador. solo hacía su trabajo') } },
    ],
    practised: {
      eyes: { t: t('taught my eyes to sparkle at the wrong card. walked into a bus stop. sparkling', 'les enseñé a mis ojos a brillar por la carta equivocada. choqué con una parada de autobús. brillando') },
      antennae: { t: t("trained my left antenna in a spoon for two hours. it can do one thing now. it's the wrong thing", 'dos horas entrenando mi antena izquierda frente a una cuchara. ya sabe hacer una cosa. es la equivocada') },
      wings: { t: t('practised opening my wings for the wrong card. fell off a wall twice. once was on purpose', 'practiqué abrir las alas por la carta equivocada. me caí de un muro dos veces. una fue a propósito') },
    },
    noa: [
      t('wait. through the window. SIXTH floor. is she asking you for money', 'espera. por la ventana. SEXTO piso. ¿te está pidiendo dinero?'),
      t('what do you mean light bulbs. HOW MANY WATTS', '¿cómo que focos? ¿DE CUÁNTOS WATTS?'),
    ],
    write: [
      { tell: t('You write until the last bus goes by. She sends nineteen pictures of the same street lamp.', 'Se escriben hasta que pasa el último autobús. Te manda diecinueve fotos del mismo farol.') },
      { say: t("This one's from the LEFT!", '¡Esta es desde la IZQUIERDA!') },
      { do: { att: 2, dust: 1 } },
    ],
    visit: [
      { tell: t('Noa goes over your jacket with a lint roller and holds it up to the light. It glitters.', 'Noa te pasa un rodillo quitapelusas por el abrigo y lo mira a contraluz. Brilla.') },
      { if: { again: true },
        then: [{ tell: t('It goes into a sandwich bag marked EXHIBIT B. Exhibit A has its own shelf.', 'Termina en una bolsita que dice PRUEBA B. La PRUEBA A ya tiene su propio estante.') }],
        else: [{ tell: t('It goes into a sandwich bag marked EXHIBIT A. You are put in charge of it.', 'Termina en una bolsita que dice PRUEBA A. Queda a tu cargo.') }] },
      { do: { att: -1, trust: 1, dust: 1 } },
    ],
    fix: [
      { if: { again: true },
        then: [{ tell: t('There is a note on the stairs, fifth floor: NOW THE PADLOCK IS GONE TOO. IT IS A VERY NICE LEAF.', 'En la escalera, quinto piso, hay un papel: AHORA TAMBIÉN FALTA EL CANDADO. LA HOJA ES MUY BONITA.') }],
        else: [{ tell: t('There is a note on the stairs, fifth floor: WHO TOOK MY LIGHTS. WHY IS THERE A LEAF.', 'En la escalera, quinto piso, hay un papel: ¿QUIÉN SE LLEVÓ MIS LUCES? ¿POR QUÉ HAY UNA HOJA DE ÁRBOL?') }] },
      { tell: t('You walk past it with a new bulb up your sleeve.', 'Pasas de largo con un foco nuevo en la manga.') },
      { fx: 'bulb' }, { do: { light: 1 } },
    ],
  },
  {
    day: 2,
    chat: [
      t('If your neighbour asks, last night was a pigeon. A very PRETTY one.', 'Si tu vecino pregunta, lo de anoche fue una paloma. Una muy BONITA.'),
      t('Now hold the phone up to the lamp. I have something to SAY.', 'Ahora acércale el teléfono a la lámpara. Tengo algo que DECIRLE.'),
    ],
    replies: [
      { kind: 'sweet', t: t("Okay. She's listening.", 'Ya. Te está escuchando.'), do: { att: 1 }, back: [
        t("Hi, GORGEOUS. It's me. Blink if they never DUST you.", 'Hola, PRECIOSA. Soy yo. Parpadea si nunca te quitan el POLVO.'),
        t('I SAW that.', 'Eso lo VI.'),
      ] },
      { kind: 'excuse', t: t("She's asleep.", 'Está dormida.'), do: {}, back: [
        t('With the light ON? What a PROFESSIONAL.', '¿Con la luz ENCENDIDA? Qué PROFESIONAL.'),
      ] },
      { kind: 'no', t: t("No. She's a lamp.", 'No. Es una lámpara.'), do: { no: 1, trust: 1, att: -1 }, back: [
        t('NO? Fine! I know PLENTY of lamps!', '¿NO? ¡Muy bien! ¡Conozco MUCHAS lámparas!'),
        t('They all went to VOICEMAIL.', 'Todas me mandaron al BUZÓN.'),
        t('@nolights: they said no to me today. nicely. sat in a tree about it. good tree', '@nolights: hoy me dijeron que no. de buena manera. me fui a sentar a un árbol. buen árbol'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t('So QUIET. Oh! You already gave her the phone!', 'Qué SILENCIO. ¡Ah! ¡Ya le diste el teléfono!'),
      t('Hi, gorgeous. Great TALK.', 'Hola, preciosa. Qué buena CHARLA.'),
    ] },
    glows: [
      { t: t("Somebody on the 9 bus called me a BUTTERFLY. I've blocked the BUS.", 'Alguien en el autobús 9 me dijo MARIPOSA. Ya bloqueé al AUTOBÚS.'), pic: { pose: { eyes: 'cross', ant: 'flat', wings: 'open' }, prop: 'cup' } },
      { t: t('Had cake for lunch. The WHOLE cake. Very good. Very ROUND.', 'Almorcé pastel. El pastel ENTERO. Muy rico. Muy REDONDO.'), at: t('PARIS', 'PARÍS'), pic: { pose: { eyes: 'closed', ant: 'up', wings: 'calm' }, prop: 'cake' } },
    ],
    nolights: [
      { t: t("went to another window first. it had a television in it. i'm not proud", 'primero fui a otra ventana. tenía un televisor adentro. no me enorgullece') },
      { t: t('it was dark for four seconds last night. i remember all four', 'anoche estuvo oscuro cuatro segundos. me acuerdo de los cuatro'), at: t('the same tree', 'el mismo árbol') },
    ],
    secret: [
      { trust: 2, post: { t: t("asked about tomorrow last night. it's not a word i use much", 'anoche pregunté por mañana. no es una palabra que use mucho') } },
    ],
    practised: {
      eyes: { t: t('my eyes can be delighted by a brick now. the brick was very nice about it', 'mis ojos ya se emocionan con un ladrillo. el ladrillo se portó muy bien') },
      antennae: { t: t('kept both antennae up for three hours. picked up the weather forecast. it was wrong too', 'tuve las dos antenas levantadas tres horas. capté el pronóstico del tiempo. también se equivocó') },
      wings: { t: t('opened my wings at nothing eighty times. a pigeon applauded, or left. same sound', 'abrí las alas ochenta veces por nada. una paloma aplaudió, o se fue. suena igual') },
    },
    noa: [
      t("so she tried your NEIGHBOUR'S window first", 'o sea que primero probó con la ventana del VECINO'),
      t('ask her if she has a ROUTE', 'pregúntale si tiene una RUTA'),
    ],
    watt: t('Bulbs start at two. Questions start at five.', 'Los focos, desde dos. Las preguntas, desde cinco.'),
    write: [
      { tell: t('At 1:30 she asks what toast sounds like. You make some, to be accurate.', 'A la 1:30 pregunta cómo suena el pan tostado. Haces uno, por rigor científico.') },
      { fx: 'toast' },
      { write: t('again. closer to the phone', 'otra vez. más cerca del teléfono') },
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
        ] },
      { do: { att: -1, trust: 1, trick: 'sweater' } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('On your way up with a new bulb you pass the note on the stairs. One new line: NOBODY TELL ME HOW IT ENDS.', 'Subes con un foco nuevo y pasas junto al papel de la escalera. Un renglón más: QUE NADIE ME CUENTE EL FINAL.') },
          { tell: t('Somebody has answered in pink lipstick: it was the BUTLER.', 'Alguien contestó con labial rosa: fue el MAYORDOMO.') },
        ],
        else: [
          { tell: t('On your way up with a new bulb you pass the note on the stairs. Two new lines: WHO HIT MY WINDOW. WHO STEALS HALF A CURTAIN.', 'Subes con un foco nuevo y pasas junto al papel de la escalera. Dos renglones más: ¿QUIÉN CHOCÓ CON MI VENTANA? ¿QUIÉN SE ROBA MEDIA CORTINA?') },
          { tell: t('Somebody has answered in pink lipstick: a very PRETTY pigeon.', 'Alguien contestó con labial rosa: una paloma muy BONITA.') },
        ] },
      { fx: 'bulb' }, { do: { light: 1 } },
    ],
  },
  {
    day: 3,
    chat: [
      t("I looked into it. Noa doesn't GLOW. What a nice person.", 'Ya investigué. Noa no BRILLA. Qué buena persona.'),
      t('I forgot my umbrella at yours. By ACCIDENT. Is it EATING?', 'Se me olvidó el paraguas en tu casa. Sin QUERER. ¿Está comiendo BIEN?'),
    ],
    replies: [
      { kind: 'sweet', t: t('It has its own hook now.', 'Ya tiene su propio gancho.'), do: { att: 1 }, back: [
        t('A HOOK? I paid four hundred a month for LESS.', '¿Un GANCHO? Yo pagaba cuatrocientos al mes por MENOS.'),
      ] },
      { kind: 'excuse', t: t('What umbrella?', '¿Qué paraguas?'), do: {}, back: [
        t('The one in the MIDDLE of the ROOM.', 'El que está en MEDIO del CUARTO.'),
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
      { t: t('A REAL artist did my lipstick last night. Look at it. LOOK.', 'Anoche me pintó los labios una mano de ARTISTA. Miren. MIREN.'), pic: { pose: { eyes: 'happy', ant: 'up', wings: 'open' }, prop: 'sleeve' } },
      { t: t('The moon has watched ALL my stories. Get a HOBBY.', 'La luna vio TODAS mis historias. Que se busque un PASATIEMPO.'), at: t('VIP area', 'zona VIP'), pic: { pose: { body: 'turn', eyes: 'away', ant: 'flat', wings: 'fold' }, prop: 'card' } },
    ],
    nolights: [
      { t: t("left the moon on read again. it's right outside. it can see i'm home", 'volví a dejar a la luna en visto. está aquí afuera. ve que estoy en casa'), at: t('still the tree', 'sigue siendo el árbol') },
      { t: t("still wearing last night's lipstick. i didn't draw it myself", 'sigo con el labial de anoche. no lo dibujé yo'), pic: { pose: { eyes: 'calm', ant: 'calm', wings: 'calm' }, prop: 'leaf' } },
    ],
    secret: [
      { trust: 2, post: { t: t("left something at someone's place. usually i just leave", 'dejé algo en una casa. normalmente solo dejo la casa') } },
    ],
    practised: {
      eyes: { t: t("practised my eyes on a dog. it ran to look. there was nothing there. it wasn't even angry", 'practiqué los ojos con un perro. corrió a ver. no había nada. ni siquiera se enojó') },
      antennae: { t: t("taught my antennae to get excited about nothing. they'd been waiting years for someone to ask", 'les enseñé a mis antenas a emocionarse por nada. llevaban años esperando que alguien se lo pidiera') },
      wings: { t: t('my wings open for no reason now. learned it on the 9 bus. sorry, everyone on the 9 bus', 'mis alas ya se abren sin motivo. aprendieron en el autobús 9. perdón a todo el autobús 9') },
    },
    noa: [
      t('serious question. does she like you or your electricity', 'pregunta seria. ¿le gustas tú o tu electricidad?'),
      t("you've been typing for four minutes", 'llevas cuatro minutos escribiendo'),
    ],
    watt: t("That one? Fourteen years. That's not the price.", '¿Ese? Catorce años. No es el precio.'),
    write: [
      { tell: t('At 2:40 the capitals stop.', 'A las 2:40 se acaban las mayúsculas.') },
      { write: t("you don't have to write anything. i just like it when it says you're typing", 'no tienes que escribir nada. me gusta cuando dice que estás escribiendo') },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { if: { again: true },
        then: [
          { tell: t("Noa lays this week's photos of her on the table. A cup. A card. A thumb. It looks like a hand of cards.", 'Noa pone en la mesa las fotos de Lumi de esta semana. Una taza. Una carta. Un pulgar. Parece una mano de cartas.') },
          { tell: t('"She\'s bluffing," says Noa, and lends you the camera again.', '"Puro teatro", dice Noa, y te vuelve a prestar la cámara.') },
        ],
        else: [
          { tell: t('Noa wants to see a photo of her. In the first one a card is in the way. In the next one, a sleeve.', 'Noa quiere ver una foto de Lumi. En la primera estorba una carta. En la siguiente, una manga.') },
          { tell: t('"What is she hiding, TEETH?" says Noa, and lends you an old camera.', '"¿Qué esconde, los DIENTES?", dice Noa, y te presta una cámara vieja.') },
        ] },
      { do: { att: -1, trust: 1, trick: 'photo' } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('You stop on the fifth floor with your new bulb. The note up by the ceiling is new: IT IS OPEN.', 'Te detienes en el quinto piso con tu foco nuevo. El papel junto al techo ya dice otra cosa: ESTÁ ABIERTO.') },
          { tell: t('Next to it, three small dents in the wall. They are very neat by now.', 'Al lado, tres abolladuras chiquitas en la pared. Ya le salen muy parejas.') },
        ],
        else: [
          { tell: t('You stop on the fifth floor with your new bulb. A note hangs right up by the ceiling: NEXT TIME, KNOCK.', 'Te detienes en el quinto piso con tu foco nuevo. Hay un papel pegado casi en el techo: LA PRÓXIMA VEZ, TOCA.') },
          { tell: t('Next to it, three small dents in the wall. Somebody has been practising.', 'Al lado, tres abolladuras chiquitas en la pared. Alguien estuvo practicando.') },
        ] },
      { fx: 'bulb' }, { do: { light: 1 } },
    ],
  },
  {
    day: 4,
    chat: [
      t("Quick SURVEY! I'm making a chart.", '¡ENCUESTA rápida! Estoy haciendo una gráfica.'),
      t('Do I GLOW? Yes, very much, or BLINDING?', '¿Yo BRILLO? Opciones: sí, muchísimo o CEGADORA.'),
    ],
    replies: [
      { kind: 'sweet', t: t("Blinding. I'm typing by feel.", 'Cegadora. Escribo a tientas.'), do: { att: 1 }, back: [
        t("That's NINE votes for blinding! Eight are MINE!", '¡Ya van NUEVE votos por cegadora! ¡Ocho son MÍOS!'),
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
      t("No answer. You're SQUINTING.", 'No contestas. Ya te ENCANDILÉ.'),
    ] },
    glows: [
      { t: t('New LOOK! The light goes straight THROUGH my wings now. Very exclusive.', '¡Cambio de LOOK! La luz ya me ATRAVIESA las alas. Muy exclusivo.'), pic: { pose: { eyes: 'closed', ant: 'droop', wings: 'open' }, prop: 'lamp' } },
      { t: t('Back from my ceiling RETREAT. Great view. Lampy never once looked UP.', 'De vuelta de mi RETIRO en el techo. Gran vista. Lamparita nunca miró para ARRIBA.'), at: t('a SPA', 'un SPA'), pic: { pose: { body: 'flop', eyes: 'sly', ant: 'droop' }, prop: 'cup' } },
    ],
    nolights: [
      { t: t('only went up to the ceiling for a minute. came down and it was a different day', 'subí al techo solo un minuto. cuando bajé ya era otro día') },
      { t: t('tried not looking at the window for a while. nine seconds. personal best', 'intenté no mirar la ventana un rato. nueve segundos. récord personal'), at: t('the tree, facing the other way', 'el árbol, mirando para otro lado') },
    ],
    secret: [
      { trust: 3, post: { t: t("you can see the tree through my wing today. luckily it's a good tree", 'hoy se ve el árbol a través de mi ala. por suerte es un buen árbol') } },
    ],
    practised: {
      eyes: { t: t('my eyes lit up at a parking meter today. i felt nothing', 'hoy se me iluminaron los ojos por un parquímetro. no sentí nada') },
      antennae: { t: t('asked my antennae to cheer for a puddle. they did the wave', 'les pedí a mis antenas que animaran a un charco. hicieron la ola') },
      wings: { t: t("my wings were so happy they knocked over four bicycles. i wasn't involved", 'mis alas se pusieron tan contentas que tiraron cuatro bicicletas. yo no tuve nada que ver') },
    },
    noa: [
      t('she was on your CEILING', '¿estaba en tu TECHO?'),
      t('ok new theory. she works for the power company', 'ok, teoría nueva. trabaja para la compañía de luz'),
    ],
    watt: t('Green dust. Same price. I look at it longer.', 'Polvo verde. Mismo precio. Lo miro más rato.'),
    unknown: {
      t: [
        t('Good evening. We hear you have a guest with wings.', 'Buenas noches. Nos cuentan que tienes visita con alas.'),
        t('One display case. Glass. Lady-sized. Label included.', 'Una vitrina. De vidrio. Tamaño dama. Incluye etiqueta.'),
      ],
      offer: t('Buy the display case', 'Comprar la vitrina'), cost: 3, ending: 'specimen',
    },
    write: [
      { tell: t('She wants news of your ceiling.', 'Quiere noticias de tu techo.') },
      { write: t('the crack over the door. does it still look like a duck', 'la grieta de arriba de la puerta. ¿todavía parece un pato?') },
      { tell: t('You lie down on the floor to check. It does.', 'Te acuestas en el piso para revisar. Sí, todavía.') },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { tell: t('Noa gives you a flashlight. "For ceilings."', 'Noa te da una linterna. "Para los techos."') },
      { tell: t("You both look up. It is only Noa's ceiling. You check the corners anyway.", 'Miran hacia arriba. Es el techo de Noa, nada más. Aun así, revisan las esquinas.') },
      { do: { att: -1, trust: 1, trick: 'flashlight' } },
    ],
    fix: [
      { if: { again: true },
        then: [
          { tell: t('A bulb is taped to the wall on the fifth floor. The note says: THE LEFT ONE AGAIN. I BOUGHT A BOX.', 'En el quinto piso hay un foco pegado con cinta. El papel dice: OTRA VEZ EL DE LA IZQUIERDA. YA COMPRÉ UNA CAJA.') },
          { fx: 'bulb' },
          { tell: t('You change the left one. From below, through the floor, one clap.', 'Cambias el de la izquierda. Desde abajo, a través del piso, un aplauso. Uno.') },
        ],
        else: [
          { tell: t("A bulb is taped to the wall on the fifth floor. The note says: YOUR LEFT ONE FLICKERS. IT'S DRIVING ME MAD.", 'En el quinto piso hay un foco pegado con cinta. El papel dice: EL TUYO DE LA IZQUIERDA PARPADEA. ME DESESPERA.') },
          { fx: 'bulb' },
          { tell: t('You change the left one. From below, through the floor: "FINALLY."', 'Cambias el de la izquierda. Desde abajo, a través del piso: "POR FIN."') },
        ] },
      { do: { light: 1 } },
    ],
  },
  {
    day: 5,
    chat: [
      t('About last night. NOTHING happened. It was dark. Nobody SAW.', 'Lo de anoche no PASÓ. Estaba oscuro. Nadie vio NADA.'),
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
        t("That wasn't ME. ...Is it dark YET?", 'Esa no fui YO. ...¿Ya está OSCURO?'),
        t('@nolights: it was back to front. they read it anyway', '@nolights: estaba escrito al revés. lo leyó de todos modos'),
      ] },
    ],
    onRead: { do: { att: -1 }, back: [
      t("Good! EXACTLY! There's nothing to SAY!", '¡Bien! ¡EXACTO! ¡No hay nada que DECIR!'),
      t('Say SOMETHING.', 'Di ALGO.'),
    ] },
    glows: [
      { t: t("I'm GREAT. Never been greater. Slept like a LAMP.", 'Estoy GENIAL. Nunca estuve más genial. Dormí como una LÁMPARA.'), at: t('EVERYWHERE', 'en TODAS partes'), pic: { pose: { eyes: 'wide', ant: 'up', wings: 'open' }, prop: 'thumb' } },
      { t: t('Candles are just lamps with no AMBITION. Anyway, this one FOLLOWED me home.', 'Las velas son lámparas sin AMBICIÓN. En fin, esta me SIGUIÓ a mi casa.'), pic: { pose: { eyes: 'away', ant: 'flat', wings: 'fold' }, prop: 'sleeve' } },
    ],
    nolights: [
      { t: t("muted lumi.glows today. she's a lot", 'hoy silencié a lumi.glows. es muy intensa') },
      { t: t('lights were off for eleven minutes. nothing hurt. not telling them', 'las luces estuvieron apagadas once minutos. no me dolió nada. no se lo voy a contar'), at: t('the tree', 'el árbol') },
    ],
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
    ],
    watt: t('Power cut. No sales. Worth every cent.', 'Se fue la luz. Cero ventas. Valió cada centavo.'),
    unknown: {
      t: [
        t("You didn't take the case. We respect that.", 'No quisiste la vitrina. Lo respetamos.'),
        t('One bug zapper. Silent. The neighbours will not hear a thing.', 'Una lámpara antiinsectos. Silenciosa. Los vecinos no van a oír nada.'),
      ],
      offer: t('Buy the bug zapper', 'Comprar la lámpara antiinsectos'), cost: 3, ending: 'bzzt',
    },
    write: [
      { tell: t('The three dots come and go for eleven minutes.', 'Los tres puntitos aparecen y desaparecen durante once minutos.') },
      { say: t('Nice WEATHER lately!', '¡Qué buen CLIMA últimamente!') },
      { tell: t('It is raining. You talk about the weather until two.', 'Está lloviendo. Hablan del clima hasta las dos.') },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { tell: t('The guide says sugar water. Noa fills a whole jar.', 'La guía dice que agua con azúcar. Noa llena un frasco entero.') },
      { tell: t('The bus home is full. Somebody gives the jar a seat.', 'El autobús de vuelta va lleno. Alguien le cede el asiento al frasco.') },
      { do: { att: -1, trust: 1, trick: 'sugar' } },
    ],
    fix: [
      { if: { again: true },
        then: [{ tell: t('A new note on the stairs: SLEPT AGAIN. TELL NOBODY. KEEP THE LIGHTS.', 'Un papel nuevo en la escalera: VOLVÍ A DORMIR. QUE NADIE SE ENTERE. QUÉDATE CON LAS LUCES.') }],
        else: [{ tell: t('A new note on the stairs: SOMEBODY HUMMED IN THE DARK. I SLEPT. KEEP THE LIGHTS.', 'Un papel nuevo en la escalera: ALGUIEN TARAREÓ A OSCURAS. DORMÍ. QUÉDATE CON LAS LUCES.') }] },
      { fx: 'bulb' }, { fx: 'hum' },
      { tell: t('You change a bulb. After a while you notice what you are humming.', 'Cambias un foco. Al rato te das cuenta de lo que vas tarareando.') },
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
        t("good. i'd only practised for a no", 'qué bueno. solo había practicado para un no'),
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
      { t: t("unmuted lumi.glows. she isn't saying anything. bit worried", 'le quité el silencio a lumi.glows. no dice nada. me preocupa un poco') },
      { t: t("i always went for the brightest one first. i don't think that was thirst", 'siempre empezaba por la luz más brillante. no creo que fuera sed') },
      { t: t('still one follower. you can move now', 'todavía me sigue una persona. ya te puedes mover'), at: t('the tree, higher up', 'el árbol, más arriba'), pic: { pose: { eyes: 'calm', ant: 'calm', wings: 'calm' }, prop: 'leaf' } },
    ],
    secret: [
      { trust: 3, post: { t: t('asked how they were before i asked about the lamp. sorry, lamp', 'primero le pregunté cómo estaba y después por la lámpara. perdón, lámpara') } },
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
    ],
    watt: t('Switches are free. Nobody asks for one.', 'Los interruptores son gratis. Nadie pide uno.'),
    write: [
      { tell: t('By one you have both run out of words. The phone lies next to you, lit.', 'A la una ya se les acabaron las palabras. El teléfono está a tu lado, encendido.') },
      { if: { flag: 'seen' },
        then: [{ write: t('i still have it open. the one where you can see me fine', 'todavía lo tengo abierto. el mensaje donde me ves perfectamente') }],
        else: [{ write: t('the smile is still on my hand. it looks tired. long week', 'la sonrisa sigue en mi mano. se ve cansada. fue una semana larga') }] },
      { write: t("you can turn the screen off. i'll still be around", 'puedes apagar la pantalla. voy a seguir por aquí') },
      { do: { att: 2, trick: 'any' } },
    ],
    visit: [
      { tell: t("You write Lumi a letter at Noa's kitchen table. Three sheets of paper for one line.", 'Le escribes una carta a Lumi en la cocina de Noa. Tres hojas para un renglón.') },
      { tell: t('Noa checks the spelling and does not make a single joke.', 'Noa revisa la ortografía y no hace ni un chiste.') },
      { do: { att: -1, trust: 1, trick: 'letter' } },
    ],
    fix: [
      { tell: t('At your door: one bulb and one candle, side by side. The note says: YOUR PICK. FIFTH FLOOR.', 'En tu puerta hay un foco y una vela, juntos. El papel dice: TÚ ELIGES. QUINTO PISO.') },
      { fx: 'bulb' },
      { tell: t('You put in the bulb. You keep the candle.', 'Pones el foco. Guardas la vela.') },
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

/** Second week: she remembers. The replies are the ones above, so every chat asks the same question again. */
export const eveningsAgain: Partial<Record<number, { chat: T[]; noa: T[] }>> = {
  1: {
    chat: [
      t("HI! It's Lumi, from last week! Still the one with the WINGS.", '¡HOLA! ¡Soy Lumi, la de la semana pasada! Sigo siendo la de las ALAS.'),
      t("I've started your new electricity bill. At last, a SEQUEL.", 'Ya empecé tu nuevo recibo de la luz. Por fin, la SECUELA.'),
      t("How's the LAMP? She looked tired.", '¿Cómo está la LÁMPARA? La vi cansada.'),
    ],
    noa: [
      t('you opened the window AGAIN', '¿le abriste OTRA vez?'),
      t("at this point it's a subscription", 'a estas alturas ya es una suscripción'),
    ],
  },
  2: {
    chat: [
      t('Your neighbour is crying AGAIN. All I did was tell him the ENDING.', 'Tu vecino está llorando OTRA vez. Yo solo le conté el FINAL.'),
      t("Put the lamp on the phone. I've prepared a SPEECH.", 'Pásame a la lámpara. Preparé un DISCURSO.'),
    ],
    noa: [
      t('my theory from last week still stands', 'mi teoría de la semana pasada sigue en pie'),
      t('remind me which one it was', 'recuérdame cuál era'),
    ],
  },
  3: {
    chat: [
      t('I forgot the umbrella AGAIN. I think it does it on PURPOSE.', 'OTRA vez se me olvidó el paraguas. Creo que lo hace a PROPÓSITO.'),
      t('Is it all right? Did it say ANYTHING?', '¿Está bien? ¿Dijo ALGO?'),
    ],
    noa: [
      t('two weeks in. you or your electricity', 'van dos semanas. ¿tú o tu electricidad?'),
      t("and don't type for an hour like last time", 'y no tardes una hora como la otra vez'),
    ],
  },
  4: {
    chat: [
      t("Last week's survey was RIGGED. By me. We're doing it again.", 'La encuesta de la semana pasada estaba ARREGLADA. Por mí. La repetimos.'),
      t('Do I GLOW? Yes, very much, or blinding. ONE vote each.', '¿Yo BRILLO? Sí, muchísimo o cegadora. UN voto por persona.'),
    ],
    noa: [
      t('before you ask. YES, check the ceiling', 'antes de que preguntes. SÍ, revisa el techo'),
      t("i'll hold", 'aquí espero'),
    ],
  },
  5: {
    chat: [
      t("The lights go out and I get CHATTY. It's a medical thing.", 'Se va la luz y me pongo HABLADORA. Es un tema médico.'),
      t('What did I write THIS time?', '¿Qué escribí ESTA vez?'),
    ],
    noa: [
      t('got you the moth guide AGAIN. the librarian winked at me', 'te saqué OTRA vez la guía de polillas. en la biblioteca me guiñaron el ojo'),
      t("same page gone. same lipstick. she's not even trying", 'falta la misma página. el mismo labial. ya ni disimula'),
    ],
  },
  6: {
    chat: [
      t('hi. same question as last week', 'hola. la misma pregunta de la semana pasada'),
      t("you're allowed a different answer. can i come tomorrow?", 'puedes contestar otra cosa. ¿puedo ir mañana?'),
    ],
    noa: [
      t('say hi to her from me', 'salúdala de mi parte'),
      t('casually', 'pero así, casual'),
    ],
  },
};
