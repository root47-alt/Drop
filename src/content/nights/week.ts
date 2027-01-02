/**
 * The seven nights of the week. Five versions for every night, and ten for the first one: everybody hears it most.
 * There she is not all Mommy yet, one has only just met her.
 */
import { t } from '../t.ts';
import type { NightText } from '../nights.ts';

export const WEEK: readonly (readonly NightText[])[] = [
  // ---- night 1
  [
    {
      training: t('A fridge, with the door open.', 'Un refrigerador con la puerta abierta.'),
      arrival: t(
        'Her hands are ice cold. She blames the lettuce.',
        'Tiene las manos heladas. Le echa la culpa a la lechuga.',
      ),
      hello: t(
        'Mommy held the door for a fridge all day. Not one THANK you.',
        'Mami le sostuvo la puerta a un refrigerador. Ni las GRACIAS dio.',
      ),
    },
    {
      training: t(
        'The little light in an oven, all through a lasagna.',
        'La lucecita de un horno, durante toda una lasaña.',
      ),
      arrival: t(
        'She smells of lasagna and will not talk about it.',
        'Huele a lasaña y no quiere hablar de eso.',
      ),
      hello: t(
        'Mommy watched a whole lasagna.~ She CRIED at the cheese.',
        'Mami vio una lasaña completa.~ LLORÓ en la parte del queso.',
      ),
    },
    {
      training: t(
        "Somebody's phone on the night bus. She read along.",
        'El teléfono de alguien en el autobús nocturno. Ella también leyó.',
      ),
      arrival: t('She got off eleven stops too late.', 'Se bajó once paradas después.'),
      hello: t(
        "Eleven stops, and he didn't press SEND.~ So Mommy DID.",
        'En todo el camino no mandó el mensaje.~ Lo mandó MAMI.',
      ),
    },
    {
      training: t('The lamp above an aquarium.', 'La lámpara de una pecera.'),
      arrival: t(
        'She opens and closes her mouth. No sound comes out.',
        'Abre y cierra la boca. No sale ningún sonido.',
      ),
      hello: t(
        'Mommy had a staring contest with a fish.~ It CHEATED.',
        'Mami jugó con un pez a no parpadear.~ Hizo TRAMPA.',
      ),
    },
    {
      training: t(
        "Somebody's reading lamp. The book was good.",
        'La lámpara de alguien que leía. El libro estaba bueno.',
      ),
      arrival: t(
        'She read to the end. She can hardly keep it to herself.',
        'Lo leyó hasta el final. Se le nota que quiere contarlo.',
      ),
      hello: t(
        'It was the butler! ...Were you still READING that?',
        '¡Fue el mayordomo! ...¿Todavía lo estabas LEYENDO?',
      ),
    },
    {
      training: t(
        'Thirty-four birthday candles. On one cake.',
        'Treinta y cuatro velas de cumpleaños. En un solo pastel.',
      ),
      arrival: t(
        "She is humming a song with somebody else's name in it.",
        'Viene tarareando una canción con el nombre de otra persona.',
      ),
      sound: 'humming',
      hello: t(
        'Somebody blew them all OUT. And everybody CLAPPED.',
        'Alguien las apagó TODAS. Y los demás APLAUDIERON.',
      ),
    },
    {
      training: t('The buttons of an elevator. All of them.', 'Los botones de un elevador. Todos.'),
      arrival: t(
        'Somewhere a man is still on his way to the fourth floor.',
        'En algún lado un señor sigue subiendo al cuarto piso.',
      ),
      hello: t('Every floor, sweetie.~ Nobody got OUT.', 'Todos los pisos, mi cielo.~ No se bajó NADIE.'),
    },
    {
      training: t('The little green light on a router.', 'La lucecita verde de un módem.'),
      arrival: t(
        'The internet in this building has been slow since noon.',
        'En este edificio el internet anda lento desde el mediodía.',
      ),
      hello: t('It blinked at me all day. What does it WANT?', 'Me parpadeó todo el día. ¿Qué QUIERE?'),
    },
    {
      training: t(
        'The light in a microwave, around and around.',
        'La luz de un microondas, vuelta tras vuelta.',
      ),
      arrival: t('Every three minutes she says ding.', 'Cada tres minutos dice ding.'),
      hello: t(
        'Three hundred times around.~ And then it was SOUP.',
        'Trescientas vueltas.~ Y al final era SOPA.',
      ),
    },
    {
      training: t(
        'The screen of an ATM. It said welcome.',
        'La pantalla de un cajero. Le dio la bienvenida.',
      ),
      arrival: t(
        'She keeps saying a number. It is not hers.',
        'Repite un número todo el tiempo. No es suyo.',
      ),
      hello: t(
        'The ATM asked for FOUR numbers. I gave it NINE.',
        'El cajero me pidió CUATRO números. Le di NUEVE.',
      ),
    },
  ],
  // ---- night 2
  [
    {
      training: t(
        'A street lamp. She looked up at it for nine hours.',
        'Un farol de la calle. Lo miró nueve horas.',
      ),
      arrival: t(
        'Three small moths are waiting outside for an autograph.',
        'Afuera, tres polillas chiquitas esperan un autógrafo.',
      ),
      hello: t('The street lamp blinked FIRST.~', 'El farol parpadeó PRIMERO.~'),
    },
    {
      training: t('The vending machine at the bus stop.', 'La máquina expendedora de la parada.'),
      arrival: t(
        'Her pockets rattle with coins. They are not hers.',
        'Le suenan monedas en los bolsillos. No son suyas.',
      ),
      hello: t('Mommy waited for B4 all day. It never FELL.', 'Mami esperó el B4 todo el día. Nunca CAYÓ.'),
    },
    {
      training: t('A copy machine, with the lid open.', 'Una fotocopiadora con la tapa abierta.'),
      arrival: t(
        'Sixty pictures of her own face are lying on the stairs.',
        'En la escalera quedaron sesenta copias de su cara.',
      ),
      hello: t('Sixty Mommies.~ And not one of them can SHUFFLE.', 'Sesenta Mamis.~ Y ninguna sabe BARAJAR.'),
    },
    {
      training: t(
        'A photo booth. Four flashes for one coin.',
        'Una cabina de fotos. Cuatro flashes por una moneda.',
      ),
      arrival: t(
        'Four pictures of a curtain are hanging on your fridge now.',
        'En tu refrigerador hay ahora cuatro fotos de una cortina.',
      ),
      hello: t(
        "Mommy looks best in the third one.~ That's her ELBOW.",
        'En la tercera Mami salió divina.~ Es su CODO.',
      ),
    },
    {
      training: t(
        'The jukebox in the diner. It knows one song.',
        'La rocola de la cafetería. Se sabe una canción.',
      ),
      arrival: t(
        'She is humming. Soon you will be humming it, too.',
        'Viene tarareando. En un rato vas a tararear tú.',
      ),
      sound: 'humming',
      hello: t(
        'Mommy knows all the words now.~ There are TWO.',
        'Mami ya se sabe toda la letra.~ Son DOS palabras.',
      ),
    },
    {
      training: t(
        'A bicycle light. It went all over town.',
        'La luz de una bicicleta. Recorrió toda la ciudad.',
      ),
      arrival: t(
        'There are leaves from six different parks on your stairs.',
        'En tu escalera hay hojas de seis parques.',
      ),
      hello: t(
        'Mommy rode all over town.~ She never touched a PEDAL.',
        'Mami paseó por toda la ciudad.~ No tocó ni un PEDAL.',
      ),
    },
    {
      training: t('The sign of a bakery. It said OPEN.', 'El letrero de una panadería. Decía ABIERTO.'),
      arrival: t(
        'Ten fresh rolls are lying on your doormat. Nobody ordered any.',
        'En tu tapete hay diez panes recién hechos. Nadie los pidió.',
      ),
      hello: t(
        'It said OPEN all day.~ Mommy never found the LID.',
        'Todo el día dijo ABIERTO.~ Mami nunca le encontró la TAPA.',
      ),
    },
    {
      training: t('A traffic light on an empty corner.', 'Un semáforo en una esquina vacía.'),
      arrival: t(
        'Downstairs three cars are waiting. Nobody knows for what.',
        'Allá abajo hay tres autos esperando. Nadie sabe qué.',
      ),
      hello: t(
        'It turned red when it saw Mommy.~ She has that EFFECT.',
        'Se puso rojo cuando vio a Mami.~ Es que causa ese EFECTO.',
      ),
    },
  ],
  // ---- night 3
  [
    {
      training: t('A shop window. She held very still.', 'Una vitrina. Se quedó quietecita.'),
      arrival: t(
        'They dusted her twice. She is still offended.',
        'Le pasaron el plumero dos veces. Sigue ofendida.',
      ),
      hello: t(
        'Three people waved at Mommy.~ Two were PLASTIC.',
        'Tres personas saludaron a Mami.~ Dos eran de PLÁSTICO.',
      ),
    },
    {
      training: t(
        "A dentist's lamp. She kept her mouth open.",
        'La lámpara de un dentista. No cerró la boca.',
      ),
      arrival: t(
        'In her pocket there is a sticker. It says VERY BRAVE.',
        'En el bolsillo trae una calcomanía. Dice MUY VALIENTE.',
      ),
      hello: t(
        "The dentist looked for Mommy's teeth.~ For an HOUR.",
        'El dentista le buscó los dientes a Mami.~ Una HORA.',
      ),
    },
    {
      training: t(
        'A parked car that had left its lights on.',
        'Un coche estacionado con las luces prendidas.',
      ),
      arrival: t('Downstairs a man is calling a tow truck.', 'Allá abajo un señor está llamando a la grúa.'),
      hello: t(
        "His lights were on. Mommy stayed until they WEREN'T.",
        'Dejó las luces prendidas. Mami se quedó hasta que se APAGARON.',
      ),
    },
    {
      training: t(
        'A claw machine at the arcade. From the inside.',
        'Una máquina de peluches. Desde adentro.',
      ),
      arrival: t(
        'A plush elephant is sitting on your stairs. It came with her.',
        'En tu escalera hay un elefante de peluche. Vino con ella.',
      ),
      hello: t(
        'The claw came down eleven times.~ Mommy kept the ELEPHANT.',
        'La garra bajó once veces.~ Mami se quedó con el ELEFANTE.',
      ),
    },
    {
      training: t('The big clock at the train station.', 'El reloj grande de la estación.'),
      arrival: t(
        'It is 3:04. It has been 3:04 for quite a while now.',
        'Son las 3:04. Ya llevan un buen rato siendo las 3:04.',
      ),
      hello: t(
        "Mommy hung from the clock's hand.~ Everybody was LATE.",
        'Mami se colgó de la manecilla.~ Todos llegaron TARDE.',
      ),
    },
    {
      training: t(
        'The bowling alley. The lamp above the pins.',
        'El boliche. La lámpara que alumbra los pinos.',
      ),
      arrival: t(
        'There is a bowling pin in your kitchen. It looks relieved.',
        'En tu cocina hay un pino de boliche. Se ve aliviado.',
      ),
      hello: t(
        'Mommy knocked over all ten.~ From the WRONG side.',
        'Mami tumbó los diez.~ Desde el lado EQUIVOCADO.',
      ),
    },
    {
      training: t('The laundromat. Twelve round windows.', 'La lavandería. Doce ventanitas redondas.'),
      arrival: t(
        'One of your socks is back. It does not say where it was.',
        'Regresó uno de tus calcetines. No dice dónde andaba.',
      ),
      hello: t(
        'Mommy watched twelve shows at once.~ All about SOCKS.',
        'Mami vio doce programas a la vez.~ Todos de CALCETINES.',
      ),
    },
    {
      training: t(
        'The frozen food aisle. Forty doors, forty lamps.',
        'El pasillo de congelados. Cuarenta puertas, cuarenta lámparas.',
      ),
      arrival: t(
        'There is a frozen pizza in your mailbox. It has a stamp on it.',
        'En tu buzón hay una pizza congelada. Trae estampilla.',
      ),
      hello: t(
        'Everything in there is frozen.~ Now even the CUSTOMERS.',
        'Ahí todo está congelado.~ Ahora hasta los CLIENTES.',
      ),
    },
  ],
  // ---- night 4
  [
    {
      training: t('The movies. She sat very close.', 'El cine. Se sentó muy cerca.'),
      arrival: t(
        'She knows the whole movie by heart. Even the coughing.',
        'Se sabe la película de memoria. Hasta las toses.',
      ),
      hello: t(
        'Mommy flew past the projector.~ The film got WINGS.',
        'Mami voló frente al proyector.~ A la película le salieron ALAS.',
      ),
    },
    {
      training: t(
        'A spotlight in a theater. Nobody had asked her.',
        'El reflector de un teatro. Nadie la había llamado.',
      ),
      arrival: t(
        'There are flowers in your sink. The card says Hamlet.',
        'En tu fregadero hay flores. La tarjeta dice Hamlet.',
      ),
      hello: t(
        'A standing ovation for Mommy!~ She was in the WAY.',
        '¡Ovación de pie para Mami!~ Es que TAPABA.',
      ),
    },
    {
      training: t('A carousel, nineteen times around.', 'Un carrusel, diecinueve vueltas.'),
      arrival: t('She still sways a little.', 'Todavía se mece un poquito.'),
      hello: t(
        "Nineteen rounds.~ Mommy's horse came in FOURTH.",
        'Diecinueve vueltas.~ El caballo de Mami llegó CUARTO.',
      ),
    },
    {
      training: t('The ice rink. The light comes from below.', 'La pista de hielo. La luz viene de abajo.'),
      arrival: t(
        'Her shoes are wet, and she is very proud of them.',
        'Trae los zapatos mojados y está muy orgullosa.',
      ),
      hello: t(
        'Mommy did one spin.~ The ice did the other NINE.',
        'Mami dio una vuelta.~ Las otras nueve las dio el HIELO.',
      ),
    },
    {
      training: t(
        'The sign of the all-night pharmacy. All three colors.',
        'El letrero de la farmacia de 24 horas. Los tres colores.',
      ),
      arrival: t(
        'They gave her a prescription. She says it says: more light.',
        'Le dieron una receta. Según ella dice: más luz.',
      ),
      hello: t(
        'They asked where it hurts. Mommy said on TUESDAYS.',
        'Le preguntaron dónde le duele. Mami dijo que los MARTES.',
      ),
    },
    {
      training: t(
        'A bingo hall. The big board with the numbers.',
        'Un salón de bingo. El tablero grande de los números.',
      ),
      arrival: t(
        'She keeps calling out numbers. Somebody upstairs has three of them.',
        'Canta números todo el tiempo. Arriba alguien ya lleva tres.',
      ),
      hello: t(
        'Mommy shouted BINGO nine times.~ She just likes the WORD.',
        'Mami gritó BINGO nueve veces.~ Es que le gusta la PALABRA.',
      ),
    },
    {
      training: t(
        'The museum. The small lights above the paintings.',
        'El museo. Las lucecitas que alumbran los cuadros.',
      ),
      arrival: t(
        'Far away an alarm is ringing. She says it is nothing.',
        'A lo lejos suena una alarma. Ella dice que no es nada.',
      ),
      hello: t(
        'Two people studied Mommy.~ They say she stands for AUTUMN.',
        'Dos personas estudiaron a Mami.~ Dicen que representa el OTOÑO.',
      ),
    },
    {
      training: t(
        'A wedding. Four hundred little lights in one tree.',
        'Una boda. Cuatrocientas lucecitas en un solo árbol.',
      ),
      arrival: t(
        'There is rice in the hall. Somebody has married somebody.',
        'En el pasillo hay arroz. Alguien se casó con alguien.',
      ),
      hello: t(
        'Mommy caught the bouquet.~ Nobody had THROWN it.',
        'Mami atrapó el ramo.~ Nadie lo había LANZADO.',
      ),
    },
  ],
  // ---- night 5
  [
    {
      training: t('The stadium. All four towers of it.', 'El estadio. Las cuatro torres.'),
      arrival: t(
        'She owns a whistle now. The neighbor knows it already.',
        'Ahora tiene un silbato. El vecino ya se enteró.',
      ),
      hello: t(
        'Twenty-two people came to watch Mommy.~ They brought a BALL.',
        'Veintidós personas fueron a ver a Mami.~ Llevaron una PELOTA.',
      ),
    },
    {
      training: t(
        'A film crew that was making daylight at midnight.',
        'Una filmación que hacía luz de día a medianoche.',
      ),
      arrival: t('Somebody has put blush on her blush.', 'Alguien le puso rubor sobre el rubor.'),
      hello: t(
        'They shouted CUT. Mommy had only just started.~',
        'Gritaron CORTE. Y Mami apenas iba empezando.~',
      ),
    },
    {
      training: t(
        'A greenhouse. The tomatoes are up late too.',
        'Un invernadero. Los tomates tampoco duermen.',
      ),
      arrival: t(
        'There is a tomato in your kitchen. It is exhausted.',
        'En tu cocina hay un tomate. Está agotado.',
      ),
      hello: t(
        "The tomatoes think it's noon.~ Mommy didn't SAY anything.",
        'Los tomates creen que es mediodía.~ Mami no DIJO nada.',
      ),
    },
    {
      training: t('The Ferris wheel. Every single bulb.', 'La rueda de la fortuna. Foco por foco.'),
      arrival: t(
        "The room smells of cotton candy. So does the neighbor's.",
        'El cuarto huele a algodón de azúcar. El del vecino también.',
      ),
      hello: t(
        "From up there Mommy can see everybody's KITCHEN.~",
        'Desde allá arriba Mami les ve la COCINA a todos.~',
      ),
    },
    {
      training: t(
        'The night market. Two hundred bulbs and a man with corn.',
        'El mercado nocturno. Doscientos focos y el señor de los elotes.',
      ),
      arrival: t('She has bought everything. She paid with leaves.', 'Lo compró todo. Pagó con hojas.'),
      hello: t('Mommy haggled like a tiger.~ She paid DOUBLE.', 'Mami regateó como fiera.~ Pagó el DOBLE.'),
    },
    {
      training: t('The fountain downtown. It changes colors.', 'La fuente del centro. Cambia de color.'),
      arrival: t(
        'There are wet coins on your stairs. She says that is forty wishes.',
        'En tu escalera hay monedas mojadas. Dice que son cuarenta deseos.',
      ),
      hello: t(
        'Mommy read every wish.~ Half of them are about PARKING.',
        'Mami leyó todos los deseos.~ La mitad piden ESTACIONAMIENTO.',
      ),
    },
    {
      training: t(
        'The night train. Two hundred windows, all of them lit.',
        'El tren nocturno. Doscientas ventanas, todas con luz.',
      ),
      arrival: t(
        'There is a conductor downstairs. He would like to see a ticket.',
        'Abajo está el revisor. Quiere ver un boleto.',
      ),
      hello: t(
        'Mommy beat the night train.~ It had to stop for PEOPLE.',
        'Mami le ganó al tren nocturno.~ Él tenía que recoger GENTE.',
      ),
    },
    {
      training: t(
        'An office tower. Everybody had gone home, except the lights.',
        'Una torre de oficinas. Todos se habían ido, menos las luces.',
      ),
      arrival: t(
        'She has been promoted twice. There is a potted plant in your hall.',
        'Ya la ascendieron dos veces. En tu pasillo hay una planta.',
      ),
      hello: t('Mommy works there now.~ Nobody knows as WHAT.', 'Mami ya trabaja ahí.~ Nadie sabe de QUÉ.'),
    },
  ],
  // ---- night 6
  [
    {
      training: t('The lighthouse.', 'El faro.'),
      arrival: t('Every ten seconds she looks at the wall.', 'Cada diez segundos mira la pared.'),
      hello: t(
        'It looks away every ten seconds. Mommy WON.~',
        'Cada diez segundos voltea para otro lado. GANÓ Mami.~',
      ),
    },
    {
      training: t(
        'The fireworks over the harbor, from the inside.',
        'Los fuegos artificiales del puerto, desde adentro.',
      ),
      arrival: t('She smells of smoke and applause.', 'Huele a humo y a aplausos.'),
      hello: t("They all said 'ooh.'~ Mommy took a BOW.", 'Todos dijeron "ooh".~ Mami hizo una REVERENCIA.'),
    },
    {
      training: t('The moon. She says it was an accident.', 'La luna. Dice que fue un accidente.'),
      arrival: t(
        'There are white footprints in your kitchen. She says it is flour.',
        'En tu cocina hay huellas blancas. Dice que es harina.',
      ),
      hello: t(
        'Moon? WHAT moon? Mommy was at the dentist.',
        '¿Luna? ¿CUÁL luna? Mami estaba en el dentista.',
      ),
    },
    {
      training: t('A concert. She was up with the lights.', 'Un concierto. Lo vio desde los reflectores.'),
      arrival: t('She is talking much too loudly.', 'Está hablando demasiado fuerte.'),
      hello: t("WHAT? Mommy can't HEAR you!", '¿QUÉ? ¡Mami no te OYE!'),
    },
    {
      training: t('The harbor. They unload the ships at night.', 'El puerto. De noche descargan los barcos.'),
      arrival: t(
        'There is a seagull outside. It says it is with her.',
        'Afuera hay una gaviota. Dice que viene con ella.',
      ),
      hello: t('Mommy waved at a ship.~ It PARKED.', 'Mami saludó a un barco.~ Se ESTACIONÓ.'),
    },
    {
      training: t(
        'The northern lights. They started when she sat down.',
        'La aurora boreal. Empezó cuando ella se sentó.',
      ),
      arrival: t(
        'There is a snowball in your freezer. It has a name.',
        'En tu congelador hay una bola de nieve. Tiene nombre.',
      ),
      hello: t(
        'Green with a little pink.~ They COPIED Mommy.',
        'Verde con un poco de rosa.~ Le COPIARON a Mami.',
      ),
    },
    {
      training: t('A bridge. Nine hundred and four lamps.', 'Un puente. Novecientas cuatro lámparas.'),
      arrival: t(
        'She is still counting. She is at six hundred and twelve.',
        'Todavía va contando. Va en seiscientas doce.',
      ),
      hello: t(
        'Six hundred and thirteen... Oh! Were we PLAYING?',
        'Seiscientas trece... ¡Ah! ¿Estábamos JUGANDO?',
      ),
    },
    {
      training: t(
        'A telescope. All the stars come out at the small end.',
        'Un telescopio. Todas las estrellas salen por el lado chiquito.',
      ),
      arrival: t(
        'On the radio they talk about a new planet. It has antennae.',
        'En la radio hablan de un planeta nuevo. Tiene antenas.',
      ),
      hello: t(
        'They named a planet after Mommy.~ Then they wiped the LENS.',
        'A un planeta le pusieron Mami.~ Luego limpiaron el LENTE.',
      ),
    },
  ],
  // ---- night 7
  [
    {
      training: t('The airport. Both runways.', 'El aeropuerto. Las dos pistas.'),
      arrival: t(
        'There is a suitcase in the hall. It was going to Lima.',
        'En el pasillo hay una maleta. Iba para Lima.',
      ),
      hello: t(
        'All those lights are for Mommy.~ The planes are just LOST.',
        'Todas esas luces son para Mami.~ Los aviones andan PERDIDOS.',
      ),
    },
    {
      training: t('A power plant. They asked her to leave.', 'Una planta de luz. Le pidieron que se fuera.'),
      arrival: t('Your electricity meter is running backwards.', 'Tu medidor de luz está girando al revés.'),
      hello: t(
        'Mommy leaned on a switch.~ It was the TOWN.',
        'Mami se recargó en un interruptor.~ Era el PUEBLO.',
      ),
    },
    {
      training: t(
        'Lightning. She waited on the roof with her arms up.',
        'Un rayo. Lo esperó en la azotea con los brazos arriba.',
      ),
      arrival: t(
        'Now comes the thunder. She says it is always late.',
        'Ahora llega el trueno. Ella dice que siempre se tarda.',
      ),
      sound: 'thunder',
      hello: t('Lightning never strikes twice. SNOB.', 'El rayo nunca cae dos veces. Qué CREÍDO.'),
    },
    {
      training: t(
        'A house with Christmas lights. The pilots know it.',
        'Una casa con luces de Navidad. Los pilotos ya la conocen.',
      ),
      arrival: t(
        'There is a plastic reindeer in the hall. It is staying.',
        'En el pasillo hay un reno de plástico. Se queda.',
      ),
      hello: t(
        'Mommy held still for an hour.~ They put a STAR on her.',
        'Mami se quedó quieta una hora.~ Le pusieron una ESTRELLA.',
      ),
    },
    {
      training: t('A rocket. She says that it started it.', 'Un cohete. Dice que él empezó.'),
      arrival: t(
        'Her eyebrows are a little shorter than yesterday.',
        'Trae las cejas un poco más cortas que ayer.',
      ),
      hello: t(
        'Mommy did the whole countdown. And it left WITHOUT her.',
        'Mami hizo toda la cuenta regresiva. Y se fue SIN ella.',
      ),
    },
    {
      training: t(
        'A comet. It comes by every seventy-six years.',
        'Un cometa. Pasa cada setenta y seis años.',
      ),
      arrival: t(
        'There is ice on your light switch. It is older than the moon.',
        'Tu interruptor tiene hielo. Es más viejo que la luna.',
      ),
      hello: t(
        "Back in seventy-six years.~ Mommy said: don't be LATE.",
        'Regresa en setenta y seis años.~ Mami le dijo: no llegues TARDE.',
      ),
    },
    {
      training: t(
        'The space station. It has sixteen mornings a day.',
        'La estación espacial. Tiene dieciséis mañanas al día.',
      ),
      arrival: t(
        'A spoon is floating in your kitchen. Then it remembers.',
        'En tu cocina flota una cuchara. Luego se acuerda.',
      ),
      hello: t(
        'Sixteen mornings in ONE day!~ Mommy had sixteen BREAKFASTS.',
        '¡Dieciséis mañanas en UN día!~ Mami tuvo dieciséis DESAYUNOS.',
      ),
    },
    {
      training: t(
        'The TV tower, up to the last red light.',
        'La torre de televisión, hasta la última luz roja.',
      ),
      arrival: t(
        'All over the building the TVs are whispering hello.',
        'En todo el edificio los televisores susurran hola.',
      ),
      hello: t(
        'Mommy was on every channel today.~ Even in the WEATHER.',
        'Hoy Mami salió en todos los canales.~ Hasta en el CLIMA.',
      ),
    },
  ],
];
