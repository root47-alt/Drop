/**
 * She talks in her sleep. It is always true.
 *
 * One sentence each time she has fallen onto the table. They are collected in the notebook by their names:
 * never rename one, and never use a name again for another sentence.
 * Lowercase, as everything that is true about her: her own voice, without lipstick.
 */
import { t } from './t.ts';
import type { T } from '../engine/i18n.ts';

/** What she talks about. The notebook can be sorted by it. */
export const SUBJECTS = {
  moon: t('the moon', 'la luna'),
  street: t('the street', 'la calle'),
  lamps: t('your lamps', 'tus lámparas'),
  neighbor: t('the neighbor', 'el vecino'),
  you: t('you', 'tú'),
  herself: t('herself', 'ella misma'),
  fears: t('what she is afraid of', 'lo que le da miedo'),
  cards: t('the cards', 'las cartas'),
  dreams: t('dreams', 'sueños'),
};

export type Subject = keyof typeof SUBJECTS;

export interface Mumble {
  id: string;
  subject: Subject;
  write: T;
  deep: boolean;
}

/** From so many times over what she can take, the last thing she says in a night is a deep one. */
export const DEEP_FROM = 20;

const SENTENCES: Record<Subject, Record<string, T>> = {
  moon: {
    moonList: t(
      'the moon is on my list. between butter and stamps.',
      'la luna está en mi lista. entre la mantequilla y las estampillas.',
    ),
    moonAsks: t(
      'the moon never asks where i was all night. it could ask once.',
      'la luna nunca me pregunta dónde estuve toda la noche. podría preguntar una vez.',
    ),
    moonSize: t(
      'you can fly at the moon for an hour. it stays the same size.',
      'puedes volar una hora hacia la luna. se queda del mismo tamaño.',
    ),
    moonBack: t(
      'the moon has a back, too. nobody asks if it hurts.',
      'la luna también tiene espalda. nadie le pregunta si le duele.',
    ),
    moonChair: t(
      'from far away your lamp and the moon are the same size. only one of them has a chair.',
      'desde lejos tu lámpara y la luna son del mismo tamaño. solo una tiene silla.',
    ),
    moonSea: t(
      'the moon moves the whole sea twice a day. and they complain about me and one curtain.',
      'la luna mueve todo el mar dos veces al día. y a mí me reclaman por una cortina.',
    ),
    moonHalf: t(
      "when there's half a moon i look for the other half. mostly under things.",
      'cuando hay media luna busco la otra mitad. casi siempre debajo de las cosas.',
    ),
    moonOff: t(
      "some nights there's no moon at all. i don't ask. everybody needs a day off.",
      'hay noches sin luna. no pregunto. a cualquiera le hace falta un día libre.',
    ),
    moonSoup: t(
      "i saw the moon in somebody's soup once. i didn't say anything.",
      'una vez vi la luna en la sopa de alguien. no dije nada.',
    ),
    moonGuest: t(
      'the moon comes in without knocking. i learned from the best.',
      'la luna entra sin tocar. aprendí de la mejor.',
    ),
  },
  street: {
    streetSigh: t(
      'at three they turn the street lamps off. if you stand close, they sigh.',
      'a las tres apagan los faroles. si estás cerca, los oyes suspirar.',
    ),
    trafficLight: t(
      'the traffic light on the corner works all night for nobody. i always wait for green.',
      'el semáforo de la esquina trabaja toda la noche para nadie. yo siempre espero el verde.',
    ),
    puddle: t(
      "there's a puddle at the bus stop with a street lamp in it. i visit.",
      'en la parada del autobús hay un charco con un farol adentro. a veces lo visito.',
    ),
    busDriver: t('the driver of the nine waves first now.', 'el chofer del nueve ya saluda primero.'),
    bicycle: t(
      'a man leaned his bicycle on me once. he thought i was the tree. i held it until six.',
      'una vez un señor recargó en mí la bicicleta. creyó que yo era el árbol. se la cuidé hasta las seis.',
    ),
    leaf: t(
      "if you stand still long enough, people call you a leaf. i've been called worse.",
      'si pasas mucho rato sin moverte, la gente te dice hoja. me han dicho cosas peores.',
    ),
    onions: t(
      'across the street somebody fries onions at three. for one person. i fly by slowly.',
      'enfrente alguien fríe cebolla a las tres. para una sola persona. yo paso volando despacito.',
    ),
    windows: t(
      'there are ninety-one windows on this street. yours is the yellow one.',
      'hay noventa y una ventanas en esta calle. la tuya es la amarilla.',
    ),
    baker: t(
      'the baker gives me the end of the bread at four. i take it to the sparrows. he thinks i like bread.',
      'a las cuatro el panadero me regala un pan. se lo llevo a los gorriones. él cree que me gusta el pan.',
    ),
    dog: t(
      "the dog on the second floor knows what i am. he hasn't told anybody.",
      'el perro del segundo piso sabe lo que soy. no le ha dicho a nadie.',
    ),
    sweeper: t(
      'the man who sweeps the street says good morning to me. i say good night. we are both right.',
      'el señor que barre la calle me dice buenos días. yo le digo buenas noches. los dos tenemos razón.',
    ),
    lostCat: t(
      "somebody lost a cat. i read the poster every night. he looks like he's doing fine.",
      'alguien perdió un gato. leo el cartel todas las noches. se ve que le va bien.',
    ),
    lastBus: t(
      'the last bus is empty, except for the light. that one never gets off.',
      'el último autobús va vacío, menos la luz. esa nunca se baja.',
    ),
  },
  lamps: {
    lampName: t(
      'i gave one of your lamps a name. she knows which one.',
      'le puse nombre a una de tus lámparas. ella sabe cuál es.',
    ),
    lampHum: t(
      'your lamps hum a little flat. i hum the other half.',
      'tus lámparas zumban un poco desafinadas. yo les hago segunda voz.',
    ),
    lampHello: t(
      'i always say hello to your lamp first. so nobody suspects anything.',
      'siempre saludo primero a tu lámpara. para disimular.',
    ),
    lampWarm: t(
      'a bulb stays warm for nine minutes after you turn it off. i counted.',
      'un foco sigue tibio nueve minutos después de apagarlo. los conté.',
    ),
    lampKiss: t(
      'you never wipe the kisses off the glass. i noticed.',
      'nunca limpias los besos del vidrio. me di cuenta.',
    ),
    lampTree: t(
      "the lamps i take home don't light up. a tree has no outlets. i hang them up anyway.",
      'las lámparas que me llevo no prenden. un árbol no tiene enchufes. de todos modos las cuelgo.',
    ),
    lampReturn: t(
      'i always mean to bring them back. then it gets light.',
      'siempre pienso devolverlas. luego amanece.',
    ),
    lampCount: t(
      'i count your lamps when i come in, and when i go. then once more from the tree.',
      'cuento tus lámparas cuando llego y cuando me voy. y otra vez desde el árbol.',
    ),
    lampCord: t(
      'your lamps all hold on to the same cord. like people crossing a street.',
      'tus lámparas van todas agarradas del mismo cable. como cuando se cruza una calle.',
    ),
    lampBox: t(
      "new bulbs tremble a little in the box. i tell them it isn't far.",
      'los focos nuevos tiemblan un poco en la caja. les digo que ya casi llegan.',
    ),
    lampFlicker: t(
      'when a bulb flickers i look the other way. i would want that, too.',
      'cuando un foco parpadea miro para otro lado. a mí también me gustaría que lo hicieran.',
    ),
    lampTalk: t(
      'your lamps talk about you when you go to the kitchen. only good things.',
      'tus lámparas hablan de ti cuando vas a la cocina. puras cosas buenas.',
    ),
  },
  neighbor: {
    broom: t(
      'the neighbor knocks on his ceiling with a broom. i knock back. we have a song now.',
      'el vecino golpea su techo con la escoba. yo le contesto. ya tenemos una canción.',
    ),
    ending: t(
      'the neighbor falls asleep before every ending. i tell the floor who did it.',
      'el vecino siempre se queda dormido antes del final. yo le cuento al piso quién fue.',
    ),
    shoes: t(
      'the neighbor carries his shoes up the stairs, so nobody wakes up. i clap very quietly.',
      'el vecino sube con los zapatos en la mano para no despertar a nadie. yo le aplaudo bajito.',
    ),
    sorryChairs: t(
      "the neighbor says sorry to chairs. he's one of the good ones.",
      'el vecino les pide perdón a las sillas. es de los buenos.',
    ),
    curtain: t(
      "i flew into the neighbor's curtain once. he still says good evening to it.",
      'una vez me estrellé en la cortina del vecino. él todavía le da las buenas noches.',
    ),
    plant: t(
      'the neighbor talks to his plant. the plant has heard about me.',
      'el vecino le habla a su planta. la planta ya sabe de mí.',
    ),
    elevator: t(
      "the neighbor holds the elevator for people who aren't there yet. once it was me.",
      'el vecino detiene el elevador para gente que todavía no llega. una vez fui yo.',
    ),
    soupForTwo: t(
      'the neighbor made soup for two again. he eats it out of two bowls.',
      'el vecino volvió a hacer sopa para dos. se la come en dos platos.',
    ),
    heights: t(
      "the neighbor is afraid of heights. he lives on the fifth floor. he's the bravest man i know.",
      'el vecino les tiene miedo a las alturas. vive en el quinto piso. es el hombre más valiente que conozco.',
    ),
    noiseNote: t(
      'the neighbor wrote you a note about the noise. i fixed the spelling. then i kept it.',
      'el vecino te escribió una nota por el ruido. le corregí las faltas. luego me la quedé.',
    ),
    whoSings: t(
      'the neighbor asked the whole building who sings at night. nobody said it was me. good building.',
      'el vecino preguntó en todo el edificio quién canta de noche. nadie dijo que era yo. qué buen edificio.',
    ),
  },
  you: {
    address: t(
      "i only know one address by heart. it isn't mine.",
      'solo me sé una dirección de memoria. no es la mía.',
    ),
    chairs: t(
      "i've sat on other chairs. i don't remember any of them.",
      'me he sentado en otras sillas. no me acuerdo de ninguna.',
    ),
    lightOff: t(
      'sometimes your light was off. i flew over anyway. i sat on the sill.',
      'a veces tu luz estaba apagada. de todos modos vine. me senté en el marco de la ventana.',
    ),
    window: t(
      "the window isn't hard to open. i just like it when you do it.",
      'la ventana no es difícil de abrir. es que me gusta cuando la abres tú.',
    ),
    stairs: t(
      'i know how you take the stairs. two at a time, then one, then a rest on the fourth floor.',
      'sé cómo subes las escaleras. de dos en dos, luego de una en una, y en el cuarto piso descansas.',
    ),
    stomach: t(
      "you didn't eat tonight. i heard your stomach. it was very polite about it.",
      'hoy no cenaste. oí a tu estómago. fue muy educado.',
    ),
    spoon: t(
      'i have a spoon of yours. i look better in it than in mirrors.',
      'tengo una cuchara tuya. me veo mejor en ella que en los espejos.',
    ),
    fridge: t(
      'the back of your fridge is warm. we have an agreement.',
      'detrás de tu refrigerador hace calorcito. tenemos un acuerdo.',
    ),
    table: t(
      'your table smells of oranges. somebody was kind to it.',
      'tu mesa huele a naranja. alguien fue bueno con ella.',
    ),
    sleepToo: t(
      'you should sleep, too. i can only say that with my eyes shut.',
      'tú también deberías dormir. eso solo lo puedo decir con los ojos cerrados.',
    ),
    breathe: t("you can breathe. i'm a heavy sleeper.", 'puedes respirar. tengo el sueño pesado.'),
    laugh: t(
      "when you laugh, your nose goes first. i've practiced it. i can't do it.",
      'cuando te ríes, primero se te arruga la nariz. lo he ensayado. no me sale.',
    ),
    passingBy: t(
      'i always say i was just passing by. you live on the sixth floor.',
      'siempre digo que pasaba por aquí. vives en un sexto piso.',
    ),
  },
  herself: {
    coat: t(
      'i bought a coat the day before the wings. it still has the tag on.',
      'me compré un abrigo un día antes de las alas. todavía tiene la etiqueta.',
    ),
    cup: t(
      'the wings are new. i still knock things over. sorry about the cup.',
      'las alas son nuevas. todavía tiro cosas. perdón por la taza.',
    ),
    spring: t(
      'i ate the spring once. i thought there was another one right behind it.',
      'una vez me comí la primavera. creí que atrás venía otra.',
    ),
    mouthFirst: t('my mouth gets up before i do.', 'mi boca se levanta antes que yo.'),
    smile: t("the smile is drawn on. the laugh isn't.", 'la sonrisa es pintada. la risa no.'),
    antenna: t(
      'the left antenna likes you. the right one wants to see some paperwork.',
      'a la antena izquierda le caes bien. la derecha quiere ver tus papeles.',
    ),
    landing: t(
      "i practice landing on your windowsill when you're out. it isn't getting better.",
      'practico aterrizar en tu ventana cuando no estás. no voy mejorando.',
    ),
    upsideDown: t(
      'i usually sleep upside down. this is all very flat.',
      'casi siempre duermo de cabeza. aquí todo es muy plano.',
    ),
    dust: t(
      "the sparkle on your floor is me. don't sweep too fast.",
      'lo que brilla en el piso soy yo. no barras tan rápido.',
    ),
    learned: t(
      'i learned it all from windows. the scolding and the blankets.',
      'todo lo aprendí de las ventanas. los regaños y las cobijas.',
    ),
    birthday: t(
      'i turned twenty-six under a street lamp. it flickered. i made a wish.',
      'cumplí veintiséis debajo de un farol. parpadeó. pedí un deseo.',
    ),
    bat: t(
      "my best friend is a bat. i'm on her menu. she never cancels.",
      'mi mejor amiga es un murciélago. estoy en su menú. nunca cancela.',
    ),
    change: t(
      'i pay for everything with leaves. nobody has ever given me change.',
      'todo lo pago con hojas. nunca me han dado cambio.',
    ),
  },
  fears: {
    glass: t(
      "people put a glass over you and say sorry all the way to the window. i say it's fine. nobody hears it.",
      'te ponen un vaso encima y te piden perdón hasta la ventana. yo digo que no pasa nada. no se oye.',
    ),
    click: t(
      "the dark is fine. it's the click before it.",
      'la oscuridad está bien. lo malo es el clic de antes.',
    ),
    polite: t(
      "i'm always a little afraid that somebody will be polite and wake me.",
      'siempre me da miedo que alguien, por amable, me despierte.',
    ),
    vacuum: t(
      "i'm afraid of the vacuum cleaner. we've never been introduced.",
      'le tengo miedo a la aspiradora. nunca nos presentaron.',
    ),
    thickCurtains: t(
      "thick curtains scare me. there's always somebody behind them having a nice evening.",
      'me dan miedo las cortinas gruesas. detrás siempre hay alguien pasando una noche bonita.',
    ),
    morning: t(
      "i'm not afraid of the morning. i just never know where to put my hands.",
      'no le tengo miedo a la mañana. es que nunca sé dónde poner las manos.',
    ),
    clapLamp: t(
      "please don't get one of those lamps you clap at. i clap a lot.",
      'por favor no compres una lámpara de las que se prenden con aplausos. yo aplaudo mucho.',
    ),
    doors: t(
      'automatic doors scare me. they open, and then you have to go in.',
      'me dan miedo las puertas automáticas. se abren, y entonces hay que entrar.',
    ),
    politeLamp: t(
      'sometimes i think the lamp is only being polite.',
      'a veces pienso que la lámpara brilla por pura educación.',
    ),
    snore: t(
      'if i snore, please tell me. nobody has ever stayed long enough to say.',
      'si ronco, dímelo. nunca nadie se ha quedado lo suficiente para decirme.',
    ),
    flypaper: t(
      "i don't trust flypaper. it's yellow and it looks so friendly.",
      'no confío en el papel para moscas. es amarillo y se ve tan amable.',
    ),
  },
  cards: {
    blackoutCard: t(
      "i drew the blackout card myself. it's your window. i ran out of yellow.",
      'el apagón lo dibujé yo. es tu ventana. se me acabó el amarillo.',
    ),
    beforeYouPick: t(
      'my favorite part is before you pick. nobody has lost yet.',
      'lo que más me gusta es antes de que elijas. todavía nadie ha perdido.',
    ),
    onPurpose: t(
      'i never lose on purpose. i thought about it tonight.',
      'nunca pierdo a propósito. hoy lo pensé.',
    ),
    catCard: t(
      "the cat card is soft at one corner. that's where i hold it.",
      'la carta del gato tiene una esquina blandita. de ahí la agarro.',
    ),
    heard: t(
      "i heard everything i said tonight. i'd say it again.",
      'oí todo lo que dije hoy. lo volvería a decir.',
    ),
    fox: t(
      'there used to be a fox in this deck. he found something better.',
      'antes había un zorro en esta baraja. encontró algo mejor.',
    ),
    leaves: t(
      'i learned to shuffle with leaves. it takes a whole autumn.',
      'aprendí a barajar con hojas. se tarda todo un otoño.',
    ),
    closer: t(
      "when you take a card, the others move closer together. i don't tell them to.",
      'cuando tomas una carta, las demás se juntan más. yo no se lo pido.',
    ),
    twoRules: t(
      'i made up two of the rules. you never asked which ones.',
      'dos de las reglas las inventé yo. nunca preguntaste cuáles.',
    ),
    playWell: t(
      'i let you think you play well. you do play well.',
      'te dejo creer que juegas bien. sí juegas bien.',
    ),
  },
  dreams: {
    dreamBus: t(
      "i'm dreaming about a bus with all its lights on. wake me at the last stop.",
      'estoy soñando con un autobús con todas las luces prendidas. despiértame en la última parada.',
    ),
    dreamToast: t(
      'in my dream the toast is talking. it is very kind.',
      'en mi sueño el pan tostado habla. es muy amable.',
    ),
    dreamMoon: t(
      'in my dream the moon sat down and asked who was dealing.',
      'en mi sueño la luna se sentó y preguntó quién reparte.',
    ),
    dreamFridge: t(
      'in my dream the fridge said thank you.',
      'en mi sueño el refrigerador me dio las gracias.',
    ),
    dreamWon: t(
      "in my dream you won. i was very proud. don't tell me.",
      'en mi sueño ganabas tú. yo estaba muy orgullosa. no me digas.',
    ),
    dreamLine: t(
      'in my dream people stand in line for the moon. somebody brought chairs.',
      'en mi sueño hay fila para ver la luna. alguien llevó sillas.',
    ),
    dreamStairs: t(
      'in my dream i take the stairs. every step says good evening.',
      'en mi sueño subo por la escalera. cada escalón me da las buenas noches.',
    ),
    dreamMouth: t(
      'in my dream my mouth said something true by accident. it had to lie down.',
      'en mi sueño mi boca dijo una verdad sin querer. se tuvo que acostar.',
    ),
    dreamBat: t(
      'in my dream the bat works in a library. she says shh to everybody but me.',
      'en mi sueño el murciélago trabaja en una biblioteca. calla a todos menos a mí.',
    ),
  },
};

/** She has to be very far gone for these. They come only with many times the light that she can take. */
const FROM_FAR_DOWN: Partial<Record<Subject, Record<string, T>>> = {
  moon: {
    moonStays: t(
      'i never got to the moon. it never left, though.',
      'nunca llegué a la luna. pero ella nunca se fue.',
    ),
  },
  lamps: {
    lampOn: t(
      'your light never had to be this bright. it only had to be on.',
      'tu luz nunca tuvo que brillar tanto. solo tenía que estar prendida.',
    ),
  },
  you: {
    warmChair: t(
      "when i go in the morning, the chair stays warm for a while. that's me, too.",
      'cuando me voy en la mañana, la silla sigue tibia un rato. esa también soy yo.',
    ),
  },
  fears: {
    shutWindow: t(
      "one night the window will be shut. i've practiced for it. i'm not good at it.",
      'una noche la ventana va a estar cerrada. ya lo ensayé. no me sale bien.',
    ),
  },
  cards: {
    dealForTwo: t(
      'if the string is ever empty, sit down anyway. i still deal for two.',
      'si un día no te queda ni una lámpara, siéntate de todos modos. yo sigo repartiendo para dos.',
    ),
  },
  dreams: {
    dreamNoon: t(
      "in my dream it's noon, and nobody minds me.",
      'en mi sueño es mediodía y a nadie le molesto.',
    ),
    dreamEverybody: t(
      'in my dream every window is lit. i still come to yours.',
      'en mi sueño todas las ventanas tienen luz. de todos modos voy a la tuya.',
    ),
  },
};

const mumblesOf = (subject: Subject, sentences: Record<string, T> = {}, deep = false): Mumble[] =>
  Object.entries(sentences).map(([id, write]) => ({ id, subject, write, deep }));

export const MUMBLES: readonly Mumble[] = (Object.keys(SENTENCES) as Subject[]).flatMap((subject) => [
  ...mumblesOf(subject, SENTENCES[subject]),
  ...mumblesOf(subject, FROM_FAR_DOWN[subject], true),
]);

/**
 * Should the next one be a deep one? Yes if the night was worth it. But nothing comes back as long as there is something
 * new: whoever has heard all of the one kind gets the other.
 */
export function isNextOneDeep(heard: readonly string[], isWorthIt: boolean): boolean {
  const hasNew = (deep: boolean): boolean =>
    MUMBLES.some((one) => one.deep === deep && !heard.includes(one.id));
  return hasNew(isWorthIt) || !hasNew(!isWorthIt) ? isWorthIt : !isWorthIt;
}
