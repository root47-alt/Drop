/**
 * The fourteen last pictures: their names, two to five short lines, and one sentence that stays under the picture.
 * When a run ends in which one: src/rules/endings.ts. The three voices (say, write, tell): docs/WRITING.md.
 */
import type { T } from '../engine/i18n.ts';
import type { EndingId } from '../rules/endings.ts';
import { t } from './t.ts';

/**
 * Her painted mouth, her own hand, or the one who tells it. `sound` is heard as soon as the line stands there.
 * `flies`: meanwhile she flies out of the painting (only MOONRISE has the layers for it, frame/flight.ts).
 */
export type Line = ({ say: T } | { write: T } | { tell: T }) & { sound?: string; flies?: true };

export interface EndingWords {
  name: T;
  music: string;
  lines: Line[];
  closer: T;
}

export const ENDING_WORDS: Record<EndingId, EndingWords> = {
  // ------------------------------------------------------------------ she takes your lamps
  goodnight: {
    name: t('GOOD NIGHT', 'BUENAS NOCHES'),
    music: 'gone',
    lines: [
      {
        tell: t(
          'Under the blanket you breathe the way sleeping people breathe. You overdo it a little.',
          'Debajo de la cobija respiras como respira la gente dormida. Exageras un poco.',
        ),
      },
      {
        say: t(
          'Somebody in there is very ASLEEP. More lamp for MOMMY.',
          'Ahí adentro alguien ya va por el QUINTO sueño. Más lámpara para MAMI.',
        ),
        sound: 'tap',
      },
      { say: t('Good night, GORGEOUS!~ LOVE you!', '¡Buenas noches, PRECIOSA!~ ¡Te QUIERO!') },
      {
        tell: t(
          'You say "you too" before you can stop yourself. She was talking to the lamp.',
          'Se te escapa un "yo también". Le hablaba a la lámpara.',
        ),
      },
    ],
    closer: t('It was your turn.', 'Te tocaba a ti.'),
  },
  window: {
    name: t("SOMEONE ELSE'S WINDOW", 'LA VENTANA DE ALGUIEN MÁS'),
    music: 'gone',
    lines: [
      {
        tell: t(
          'The next night it is 3:04. Then it is 3:05.',
          'A la noche siguiente son las 3:04. Después son las 3:05.',
        ),
      },
      {
        tell: t(
          'There is a light on across the street. Somebody over there is holding too many cards.',
          'Enfrente hay una luz prendida. Alguien tiene demasiadas cartas en la mano.',
        ),
        sound: 'bulb_on',
      },
      {
        tell: t('They say something. She answers the lamp.', 'Le dicen algo. Ella le contesta a la lámpara.'),
      },
    ],
    closer: t(
      'Fourth floor, across the street. They have a dimmer.',
      'Cuarto piso, enfrente. Tienen dimmer.',
    ),
  },
  sleep: {
    name: t('SLEEP MODE', 'MODO SUEÑO'),
    music: 'candle',
    lines: [
      { tell: t('You close your eyes, only for a second.', 'Cierras los ojos, solo un segundo.') },
      {
        tell: t(
          'You wake up at four in the afternoon. There is a note on the table.',
          'Despiertas a las cuatro de la tarde. Hay una nota en la mesa.',
        ),
      },
      {
        write: t(
          "i played for both of us. you won. i didn't want to wake you.",
          'jugué por mí y por ti. ganaste. no quise despertarte.',
        ),
      },
      {
        tell: t(
          'And on the back of your hand, in lipstick, there is a mouth.',
          'Y en el dorso de tu mano, con labial, hay una boca.',
        ),
        sound: 'lipstick',
      },
    ],
    closer: t(
      'You close your hand and it smiles. You open it and it yawns.',
      'Cierras la mano y sonríe. La abres y bosteza.',
    ),
  },
  stairs: {
    name: t('THE STAIRS', 'LAS ESCALERAS'),
    music: 'gone',
    lines: [
      {
        tell: t(
          'She opens her wings to leave. There is not enough of them left. The rest is in your jar.',
          'Ella abre las alas para irse. Ya no alcanzan. Lo demás está en tu frasco.',
        ),
        sound: 'wing_open',
      },
      { write: t('is there an elevator?', '¿hay elevador?') },
      {
        tell: t(
          'There is, but it has a light in it. She takes the stairs.',
          'Hay, pero tiene una luz adentro. Ella sube por las escaleras.',
        ),
      },
      {
        write: t(
          'sat down halfway. good step. the moon waited. buses never do. see you tomorrow',
          'me senté a la mitad. buen escalón. la luna esperó. los autobuses nunca esperan. hasta mañana',
        ),
      },
    ],
    closer: t(
      'You were asleep before she got to the door.',
      'Antes de que ella llegara a la puerta, ya dormías.',
    ),
  },
  lightsout: {
    name: t('LIGHTS OUT', 'SIN LUZ'),
    music: 'gone',
    lines: [
      {
        tell: t(
          'It goes dark in the middle of one of her sentences.',
          'Se va la luz a la mitad de una de sus frases.',
        ),
        sound: 'power_down',
      },
      {
        tell: t('The sentence does not come back. Two eyes do.', 'La frase no vuelve. Dos ojos, sí.'),
        sound: 'eyes',
      },
    ],
    closer: t(
      'It is dark for one minute. Then you find the switch. There is nothing left for it to switch on.',
      'Todo queda a oscuras un minuto. Después encuentras el interruptor. Ya no hay nada que prender.',
    ),
  },
  // ------------------------------------------------------------------ she sleeps, seven nights in a row
  bzzt: {
    name: t('BZZT', 'BZZT'),
    music: 'fake',
    lines: [
      { say: t("BZZT! Mommy's TOAST!", '¡BZZT! ¡Mami quedó TOSTADA!'), sound: 'lamp_spark' },
      {
        tell: t(
          'Every lamp in the house is out. Every lamp in the street, too. She is still glowing.',
          'En la casa no queda una sola lámpara prendida. En la calle, tampoco. Ella sigue brillando.',
        ),
        sound: 'power_down',
      },
    ],
    closer: t(
      'The electricity company says that it was the weather.',
      'La compañía de luz dice que fue el clima.',
    ),
  },
  moonrise: {
    name: t('MOONRISE', 'SALE LA LUNA'),
    music: 'moonrise',
    lines: [
      {
        tell: t(
          'For the first time in seven nights, she turns around and looks up.',
          'Por primera vez en siete noches, ella se da la vuelta y mira hacia arriba.',
        ),
        sound: 'wing_open',
      },
      {
        tell: t(
          'The moon. It has been there all week, right behind her, being very polite about it.',
          'La luna. Estuvo ahí toda la semana, justo detrás de ella, sin decir nada, por educación.',
        ),
      },
      {
        write: t("sorry i'm late. there was a light on.", 'perdón por la tardanza. había una luz prendida.'),
      },
      {
        tell: t(
          'She gets smaller. She waves until she is the size of a crumb.',
          'Se va haciendo chiquita. Saluda hasta quedar del tamaño de una miga.',
        ),
        sound: 'wing_flap',
        flies: true,
      },
    ],
    closer: t(
      'The moon is 384,400 kilometers away. Your window was on the way.',
      'La luna está a 384 mil kilómetros. Tu ventana quedaba de paso.',
    ),
  },
  specimen: {
    name: t('SPECIMEN', 'EJEMPLAR'),
    music: 'fake',
    lines: [
      {
        tell: t(
          'Hardly a lamp, and still she slept seven nights in a row. The museum sends her a present, behind glass.',
          'Casi sin lámparas, y aun así durmió siete noches seguidas. El museo le manda un regalo, con vidrio y todo.',
        ),
        sound: 'page',
      },
      { say: t('A PORTRAIT!~ Of MOMMY! Let me SEE!', '¡Un RETRATO!~ ¡De MAMI! ¡A VER!') },
      {
        tell: t(
          'It is small and brown. The label says CLOTHES MOTH.',
          'Es chiquito y de color café. La etiqueta dice POLILLA DE LA ROPA.',
        ),
      },
      {
        say: t(
          "CLOTHES moth? I've never even TOUCHED a cardigan!",
          '¿Polilla de la ROPA? ¡Yo jamás he TOCADO un suéter!',
        ),
      },
    ],
    closer: t(
      'There is a hole in your good sweater. You decide not to mention it.',
      'Tu suéter bueno tiene un agujero. Decides no decirle nada.',
    ),
  },
  threadbare: {
    name: t('THREADBARE', 'DESHILACHADA'),
    music: 'candle',
    lines: [
      {
        tell: t(
          "There is something new in Watt's window. A small brush, a pot of glue, and all the dust you ever paid him.",
          'Hay algo nuevo en la vitrina de Watt. Un pincel, un frasco de pegamento y todo el polvo de alas que le pagaste.',
        ),
        sound: 'shop',
      },
      {
        tell: t(
          'Sixteen lamps are on. She has not looked at one of them.',
          'Hay dieciséis lámparas prendidas. Ella no ha mirado ni una.',
        ),
      },
      {
        tell: t(
          '"Thirty years," he says. It is nearly a wing.',
          '"Treinta años", dice Watt. Ya casi es un ala.',
        ),
      },
    ],
    closer: t('A moth has four.', 'Una polilla tiene cuatro.'),
  },
  wrapped: {
    name: t('WRAPPED UP', 'PARA REGALO'),
    music: 'candle',
    lines: [
      {
        tell: t(
          'She takes your blanket first. Then the string, once around everything, all eight lamps.',
          'Primero se lleva tu cobija. Después la serie de luces, una vuelta alrededor de todo, con las ocho lámparas.',
        ),
        sound: 'cord',
      },
      {
        say: t(
          'I spent a whole WINTER in one of these. No landlord. No FRIDGE.',
          'Pasé un INVIERNO entero en uno de estos. Sin casero. Sin REFRIGERADOR.',
        ),
      },
    ],
    closer: t('She asks you not to press any key.', 'Te pide que no toques ninguna tecla.'),
  },
  winner: {
    name: t('WINNER', 'GANASTE'),
    music: 'fake',
    lines: [
      {
        say: t(
          "I LOST!~ Mommy's never had such a good time LOSING!",
          '¡PERDÍ!~ ¡Mami nunca la pasó tan bien PERDIENDO!',
        ),
        sound: 'win',
      },
      {
        tell: t(
          'She holds up the Blackout like a winning ticket. Nobody tells her.',
          'Ella levanta el Apagón como si fuera el boleto ganador. Nadie le dice nada.',
        ),
      },
    ],
    closer: t(
      'The confetti is hers. She had it with her from the first night, just in case.',
      'El confeti es de ella. Lo traía desde la primera noche, por si acaso.',
    ),
  },
  // ------------------------------------------------------------------ one more
  oldmaids: {
    name: t('OLD FRIENDS', 'VIEJAS AMISTADES'),
    music: 'candle',
    lines: [
      {
        tell: t(
          'Round four thousand and something. You both stopped counting around the second fridge.',
          'Ronda cuatro mil y tantas. Dejaron de contar en la época del segundo refrigerador.',
        ),
      },
      {
        tell: t(
          "The cards are so worn that you can see through them. You both pretend you can't.",
          'Las cartas están tan gastadas que se transparentan. Ustedes hacen como que no.',
        ),
        sound: 'card_shuffle',
      },
      {
        write: t(
          "take your time. you've only been looking at it since march.",
          'tómate tu tiempo. solo llevas mirándola desde marzo.',
        ),
      },
    ],
    closer: t(
      'The last bulb went years ago. Neither of you noticed.',
      'El último foco se fundió hace años. Nadie se dio cuenta.',
    ),
  },
  onemore: {
    name: t('ONE MORE GAME', 'UNA PARTIDA MÁS'),
    music: 'gone',
    lines: [
      {
        tell: t(
          'She deals. You lose, you win, you lose. You look at the clock. 3:04.',
          'Ella reparte. Pierdes, ganas, pierdes. Miras el reloj. Las 3:04.',
        ),
        sound: 'card_deal',
      },
      {
        say: t(
          "Don't look at the clock, look at MOMMY!~ It's EARLY!",
          '¡No mires el reloj, mira a MAMI!~ ¡Es TEMPRANO!',
        ),
      },
      {
        tell: t(
          'Much later you look again. 3:04. Your coffee is still too hot.',
          'Mucho después vuelves a mirar. Las 3:04. Tu café sigue demasiado caliente.',
        ),
      },
    ],
    closer: t(
      'The sun will be up any minute. It is always the same minute.',
      'Ya casi sale el sol. Siempre es el mismo casi.',
    ),
  },
  // ------------------------------------------------------------------ the door, not the window
  knock: {
    name: t('KNOCK KNOCK', 'TOC TOC'),
    music: 'knock',
    lines: [
      {
        tell: t(
          'Nine days later. 3:04 in the morning. Every window in the city is dark. Yours is dark on purpose.',
          'Nueve días después. Las 3:04 de la mañana. Todas las ventanas de la ciudad están a oscuras. La tuya, a propósito.',
        ),
      },
      {
        tell: t('A knock. The door, not the window.', 'Tocan. A la puerta, no a la ventana.'),
        sound: 'knock',
      },
      { write: t('your light was off. i knocked anyway.', 'tu luz estaba apagada. toqué de todos modos.') },
      { write: t('can i come in?', '¿puedo pasar?'), sound: 'door' },
    ],
    closer: t(
      'She wipes her feet, twice, and comes in by the door, like a neighbor.',
      'Se limpia los pies, dos veces, y entra por la puerta, como una vecina.',
    ),
  },
};

/**
 * She loses a whole week once more. The picture is one that you know, and she holds up the Blackout in it. But what she
 * says about it is new.
 */
export const WON_AGAIN: readonly T[] = [
  t(
    "Mommy lost AGAIN!~ She's getting really GOOD at it.",
    '¡Mami perdió OTRA vez!~ Ya le sale de MARAVILLA.',
  ),
  t('More confetti! Mommy bought the BIG bag.', '¡Más confeti! Mami compró la bolsa GRANDE.'),
  t(
    "I've got the Blackout! ...That's the GOOD one, right?",
    '¡Me quedé con el Apagón! ...Ese es el BUENO, ¿no?',
  ),
  t(
    'Seven nights! Mommy wants a MEDAL. For the table.',
    '¡Siete noches! Mami quiere una MEDALLA. Para la mesa.',
  ),
  t('Mommy demands a recount. Of the CONFETTI.', 'Mami exige un recuento. Del CONFETI.'),
  t("We're about even, sweetie.~ Don't COUNT.", 'Vamos casi parejos, mi cielo.~ No CUENTES.'),
  t(
    "Mommy wrote a speech for this. It's only about MOMMY.",
    'Mami escribió un discurso. Habla solo de MAMI.',
  ),
  t(
    "Who taught you to play like that? ...ME, that's who.",
    '¿Quién te enseñó a jugar así? ...YO, quién más.',
  ),
  t("Losing to you is Mommy's favorite SPORT.~", 'Perder contra ti es el DEPORTE favorito de Mami.~'),
  t('One photo, sweetie! From my WINNING side.', '¡Una foto, mi cielo! De mi lado GANADOR.'),
  t('I let you win. Ask the LAMPS.', 'Te dejé ganar. Pregúntales a las LÁMPARAS.'),
  t("Confetti turns up for months. That's what it's FOR.", 'El confeti aparece durante meses. Para eso ES.'),
  t(
    'If this is losing, Mommy never wants to WIN again.',
    'Si esto es perder, Mami no quiere volver a GANAR.',
  ),
  t(
    'You won! Now ask me how I FEEL. ...Sleepy. I feel SLEEPY.',
    '¡Ganaste! Ahora pregúntame cómo ESTOY. ...Con sueño. Estoy con SUEÑO.',
  ),
  t(
    "That was so close! ...It WASN'T? Mommy had her eyes shut.",
    '¡Por tan poquito! ...¿NO? Es que Mami tenía los ojos cerrados.',
  ),
  t('Mommy is keeping this card.~ She WON it.', 'Mami se queda con esta carta.~ Se la GANÓ.'),
];
