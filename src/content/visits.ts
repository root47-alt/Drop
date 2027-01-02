/**
 * How she comes in: one short scene for the first time that a player gets to a night. Later the night just begins.
 *
 * The card game is what this is about, so a scene takes half a minute, tells one joke and can be skipped at any moment.
 * The voices are the ones of docs/WRITING.md: `say` is her painted mouth, `write` is true, `tell` is the narrator.
 * Who plays them: src/table/visit.ts.
 */
import type { T } from '../engine/i18n.ts';
import { t } from './t.ts';
import type { Beat } from './types.ts';

/** She is in love with your lamps, and you come with them. */
const THE_WINDOW: readonly Beat[] = [
  {
    tell: t(
      '3:04 in the morning. Every window in the city is dark. Except yours.',
      'Las 3:04 de la mañana. Todas las ventanas de la ciudad están a oscuras. Menos la tuya.',
    ),
  },
  { fx: 'tap' },
  { pose: { body: 'gone', eyes: 'wide', look: 'lamp', mouth: 'none' } },
  {
    tell: t(
      'Something taps on the glass. You live on the sixth floor.',
      'Algo toca el vidrio. Vives en un sexto piso.',
    ),
  },
  { fx: 'window-open' },
  { fx: 'wind' },
  { pose: { body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } },
  {
    say: t("Hi, GORGEOUS!~ Mommy's HERE.", '¡Hola, PRECIOSAS!~ Ya llegó MAMI.'),
    pose: { eyes: 'wide', look: 'lamp' },
  },
  { tell: t('She is talking to the lamps.', 'Les está hablando a las lámparas.') },
  { say: t('Oh.', 'Ah.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm' } },
  { say: t('You come with them.', 'Tú vienes con ellas.'), pose: { eyes: 'sly', mouth: 'smirk' } },
  { fx: 'window-shut' },
  { show: 'id' },
  {
    tell: t(
      'She leaves her ID as a deposit. In the photo she is holding toast in front of her mouth.',
      'Te deja su credencial en garantía. En la foto sale con un pan tostado tapándole la boca.',
    ),
  },
  { show: null },
  {
    say: t(
      'All that light? EASY.~ Nobody has EVER made Mommy dizzy. Cards?',
      '¿Toda esa luz? FÁCIL.~ A Mami no la ha mareado NADIE. ¿Cartas?',
    ),
    pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'twitch' },
    near: 'grin',
  },
];

/** Your answers to "Cards?", before the very first one. Between her two lines one sees the first page of "How it works". */
export const BEFORE_THE_FIRST_CARD: {
  readonly justDeal: T;
  readonly showMe: T;
  readonly theRules: readonly Beat[];
  readonly andNow: readonly Beat[];
} = {
  justDeal: t('Just deal.', 'Tú reparte.'),
  showMe: t('Show me how.', 'Enséñame cómo.'),
  theRules: [
    {
      say: t('The RULES? Mommy has never NEEDED any.~', '¿Las REGLAS? Mami nunca las ha NECESITADO.~'),
      pose: { eyes: 'away', mouth: 'smirk', ant: 'calm' },
    },
  ],
  andNow: [
    {
      say: t('All clear? GOOD. Now FORGET it.~', '¿Todo claro? QUÉ BIEN. Ahora OLVÍDALO.~'),
      pose: { eyes: 'sly', mouth: 'grin', ant: 'up' },
    },
  ],
};

/** She has never eaten anything. She has questions. */
const THE_TOAST: readonly Beat[] = [
  { fx: 'toast' },
  { pose: { body: 'sit', eyes: 'wide', look: 'window', ant: 'up' } },
  {
    tell: t(
      "In the kitchen the toast pops up. You had forgotten about it. She hadn't.",
      'En la cocina salta el pan del tostador. A ti ya se te había olvidado. A ella no.',
    ),
  },
  { fx: 'plate' },
  {
    say: t(
      'Is that toast? Tell me EVERYTHING. Start with the CRUST.',
      '¿Eso es pan tostado? Cuéntamelo TODO. Empieza por la ORILLA.',
    ),
    pose: { body: 'lean', eyes: 'wide', mouth: 'smile', ant: 'up', wings: 'calm', hands: 'chin' },
  },
  {
    ask: [
      {
        t: t('Golden. Crunchy at the corners.', 'Dorado. Crujiente en las esquinas.'),
        then: [
          {
            say: t(
              'And the butter? What is the BUTTER doing?',
              '¿Y la mantequilla? ¿Qué está haciendo la MANTEQUILLA?',
            ),
            pose: { eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'open', hands: 'chin' },
          },
        ],
      },
      {
        t: t('One side is burnt.', 'Se quemó de un lado.'),
        then: [
          {
            say: t('Good. Toast should have a PAST.', 'Mejor. Me gusta el pan con PASADO.'),
            pose: { eyes: 'sly', mouth: 'smirk', ant: 'up', hands: 'chin' },
          },
        ],
      },
      {
        t: t('Do you want a piece?', '¿Quieres un pedazo?'),
        then: [
          {
            say: t(
              'No, no! YOU eat. Mommy already ate. Mommy had a BOWL.',
              '¡No, no! Come TÚ. Mami ya comió. Se comió un TAZÓN.',
            ),
            pose: { eyes: 'away', mouth: 'grin', ant: 'droop', wings: 'fold', hands: 'chin' },
          },
        ],
      },
    ],
  },
  { fx: 'no-plate' },
  { fx: 'crumbs' },
  {
    say: t(
      "THANK you, lampy!~ Mommy couldn't eat another CRUMB. Deal!",
      '¡GRACIAS, lamparita!~ Mami no puede comer ni una MIGA más. ¡Reparte!',
    ),
    pose: { body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'droop', wings: 'calm' },
  },
];

/** Four seconds without light, and she is somebody else. */
const THE_SOCKET: readonly Beat[] = [
  { pose: { body: 'sit', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' }, ms: 500 },
  { fx: 'flicker' },
  {
    tell: t(
      'All your lamps share one old outlet. It quits.',
      'Todas tus lámparas comparten un enchufe viejo. El enchufe renuncia.',
    ),
  },
  { fx: 'power-off' },
  { fx: 'silence' },
  { pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' }, ms: 500 },
  {
    tell: t(
      'Dark. Her wings stop. One finger moves through the dust on the table.',
      'Oscuridad. Sus alas se detienen. Un dedo se mueve por el polvo de la mesa.',
    ),
  },
  {
    write: t("oh. you have a face. it's a good one.", 'ah. sí tienes cara. y es de las bonitas.'),
    on: 'table',
  },
  { wait: 1200 },
  { tell: t('It lasts four seconds.', 'La oscuridad dura cuatro segundos.') },
  { fx: 'power-on' },
  { fx: 'music' },
  {
    say: t(
      "DARK! Horrible! What did I write? I didn't write ANYTHING!",
      '¡Qué OSCURO! ¡Qué horror! ¿Qué escribí? ¡No escribí NADA!',
    ),
    pose: { eyes: 'wide', mouth: 'laugh', ant: 'twitch', wings: 'flap', blush: 0.7 },
  },
  {
    tell: t('She wipes the table with her whole arm.', 'Ella limpia la mesa con todo el brazo.'),
    meanwhile: [{ at: 0.3 }, { fx: 'wipe' }],
  },
  {
    ask: [
      {
        t: t('You wrote that I have a face.', 'Escribiste que tengo cara.'),
        then: [
          {
            say: t(
              "EVERYBODY has a face. Don't let it go to your head.",
              'TODO el mundo tiene cara. Que no se te suba a la cabeza.',
            ),
            pose: { eyes: 'away', mouth: 'pout', ant: 'up', wings: 'fold' },
          },
        ],
      },
      {
        t: t('You looked calm.', 'Te veías tranquila.'),
        then: [
          {
            say: t(
              'Calm? I was FROZEN with terror. Look at me shake.',
              '¿Tranquila? Estaba PARALIZADA de terror. Mira cómo tiemblo.',
            ),
            pose: { eyes: 'calm', mouth: 'wobble', ant: 'calm', wings: 'calm' },
          },
        ],
      },
      {
        t: t('Unplug the lamps again?', '¿Desconecto las lámparas otra vez?'),
        then: [
          {
            say: t("Don't you DARE.", 'Ni se te OCURRA.'),
            pose: { eyes: 'away', mouth: 'open', ant: 'up', wings: 'open' },
          },
          { tell: t('Her foot is on the cable.', 'Está pisando el cable.') },
        ],
      },
    ],
  },
];

/** The rain has moved her smile, and you paint the new one. */
const THE_WARDROBE: readonly Beat[] = [
  { pose: { body: 'gone' } },
  { fx: 'rain' },
  { fx: 'thunder' },
  {
    tell: t(
      '3:04. It is raining. You have locked the window. It is an experiment.',
      'Las 3:04. Está lloviendo. Le pusiste el seguro a la ventana. Es un experimento.',
    ),
  },
  { fx: 'knock' },
  { fx: 'knock' },
  { fx: 'knock' },
  {
    tell: t(
      'Three polite knocks, from inside your wardrobe. "Come in," you say, out of habit.',
      'Tres golpes muy educados, desde adentro de tu ropero. "Adelante", dices, por costumbre.',
    ),
  },
  {
    say: t("Mommy isn't knocking to come IN.", '¿Cuál adelante? ¡Mami quiere SALIR!'),
    from: 'wardrobe',
  },
  { fx: 'door' },
  { fx: 'smear' },
  { pose: { body: 'sit', eyes: 'happy', mouth: 'wobble', ant: 'up', wings: 'open' }, ms: 600 },
  {
    tell: t(
      'She comes out. The rain has moved her smile. Not far. Far enough.',
      'Ella sale. La lluvia le corrió la sonrisa. No mucho. Lo suficiente.',
    ),
  },
  {
    say: t('A whole BUS saw me like this. I WAVED.', 'Un AUTOBÚS entero me vio así. Y yo SALUDÉ.'),
    pose: { eyes: 'wide', ant: 'flat', wings: 'fold' },
  },
  { fx: 'click' },
  { fx: 'lipstick' },
  {
    tell: t(
      'She gives you the lipstick. The color is called MOMMY.',
      'Te da el labial. El color se llama MAMI.',
    ),
    pose: { eyes: 'away', hands: 'dangle' },
  },
  { fx: 'no-lipstick' },
  {
    write: t(
      'they had two left. the other one was called accountant.',
      'solo quedaban dos. el otro se llamaba contadora.',
    ),
  },
  { fx: 'near' },
  { pose: { eyes: 'closed', ant: 'calm', wings: 'calm' }, ms: 500 },
  {
    tell: t(
      'She shuts her eyes. One line. She holds still. You did not know she could.',
      'Ella cierra los ojos. Un solo trazo. Se queda quieta. No sabías que podía.',
    ),
  },
  { fx: 'camera' },
  { fx: 'far' },
  { pose: { body: 'sit', eyes: 'wide', ant: 'twitch' }, ms: 400 },
  { show: 'spoon' },
  {
    tell: t(
      'She looks in your spoon. Then in the back of the spoon, for a second opinion.',
      'Se mira en tu cuchara. Luego la voltea, para tener una segunda opinión.',
    ),
  },
  {
    say: t(
      'Mommy looks like someone who sends back SOUP.~',
      'Mami tiene cara de señora que regresa la SOPA.~',
    ),
    pose: { eyes: 'happy', ant: 'up', wings: 'open' },
    near: 'smile',
  },
  { show: null },
];

/** She has been here for a while. */
const THE_CEILING: readonly Beat[] = [
  { pose: { body: 'gone' } },
  { fx: 'window-open' },
  {
    tell: t(
      '3:03. The window is open. You opened it for the air.',
      'Las 3:03. La ventana está abierta. La abriste para que entre aire.',
    ),
  },
  { fx: 'dust' },
  {
    tell: t(
      'A little dust lands on your shoulder. Then two pats on your head. They come from the ceiling.',
      'Te cae un poco de polvo en el hombro. Luego, dos palmaditas en la cabeza. Vienen del techo.',
    ),
    meanwhile: [{ at: 0.55 }, { fx: 'pat' }],
  },
  {
    say: t(
      "LAMPY!~ ...Don't turn around. Mommy's making an ENTRANCE.",
      '¡LAMPARITA!~ ...No voltees. Mami está haciendo su ENTRADA.',
    ),
    from: 'ceiling',
  },
  { fx: 'hang' },
  { pose: { body: 'sit', eyes: 'sly', mouth: 'smile', ant: 'droop', wings: 'droop' }, ms: 900 },
  {
    tell: t(
      'You turn around. Upside down, her smile looks like a complaint. "How long were you up there?"',
      'Volteas. De cabeza, su sonrisa parece una queja. "¿Cuánto tiempo llevas ahí arriba?"',
    ),
  },
  { say: t('What DAY is it?', '¿Qué DÍA es hoy?'), pose: { eyes: 'wide' } },
  { wait: 500 },
  { fx: 'thud' },
  { pose: { body: 'flop', eyes: 'closed', mouth: 'smile', ant: 'twitch', wings: 'flap' }, ms: 700 },
  { pose: { body: 'sit', eyes: 'away', ant: 'flat', wings: 'fold' }, ms: 300 },
  {
    ask: [
      {
        t: t('What did you do up there?', '¿Qué hiciste ahí arriba?'),
        then: [
          {
            say: t(
              "There's a crack that looks like a GIRAFFE. We got to talking.",
              'Hay una grieta que parece una JIRAFA. Nos pusimos a platicar.',
            ),
            pose: { eyes: 'away', mouth: 'smile', ant: 'droop' },
          },
        ],
      },
      {
        t: t('You could have said hello.', 'Hubieras saludado.'),
        then: [
          {
            say: t(
              "I told the LAMP. I thought she'd pass it on.",
              'Le avisé a la LÁMPARA. Pensé que te iba a decir.',
            ),
            pose: { eyes: 'calm', mouth: 'pout', ant: 'twitch' },
          },
        ],
      },
    ],
  },
];

/** The other one, who only comes when it is dark. */
const THE_CANDLE: readonly Beat[] = [
  { pose: { body: 'gone' } },
  { fx: 'thunder' },
  { fx: 'power-off' },
  { fx: 'silence' },
  {
    tell: t(
      '3:04 in the morning. Every window in the city is dark. Yours too.',
      'Las 3:04 de la mañana. Todas las ventanas de la ciudad están a oscuras. La tuya también.',
    ),
  },
  { fx: 'candle' },
  { fx: 'match' },
  {
    tell: t(
      'The only candle you own came off a birthday cake. It is a 9.',
      'La única vela que tienes es de un pastel de cumpleaños. Es un 9.',
    ),
  },
  { pose: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' }, ms: 600 },
  {
    tell: t(
      'She comes in without a word and walks straight past the lamps.',
      'Ella entra sin decir nada y pasa de largo junto a las lámparas.',
    ),
  },
  { fx: 'shed' },
  { write: t('i saw a 9. i thought you were the bus.', 'vi un 9. pensé que eras el autobús.'), on: 'table' },
  {
    write: t("acting is a lot of work. i'm on my break.", 'actuar cansa mucho. estoy en mi descanso.'),
    pose: { eyes: 'closed' },
    on: 'table',
  },
  { write: t('i was going to the moon.', 'yo iba a la luna.'), pose: { eyes: 'calm' }, on: 'table' },
  { wait: 700 },
  { write: t('i stopped for a minute.', 'me detuve un minuto.'), on: 'table' },
  {
    ask: [
      {
        t: t('How long is a minute?', '¿Cuánto dura un minuto?'),
        then: [
          {
            write: t(
              'this one has been six nights. it had toast in it.',
              'este lleva seis noches. hubo pan tostado.',
            ),
            pose: { eyes: 'happy' },
            on: 'table',
          },
        ],
      },
      {
        t: t("What's on the moon?", '¿Qué hay en la luna?'),
        then: [
          {
            write: t('no landlords.', 'ningún casero.'),
            pose: { eyes: 'closed', wings: 'open' },
            on: 'table',
          },
        ],
      },
    ],
  },
  {
    write: t(
      'every evening i think: tonight, the moon. then it is 3:04 and',
      'todas las tardes pienso: hoy sí, la luna. y luego son las 3:04 y',
    ),
    pose: { eyes: 'calm', body: 'lean' },
    on: 'table',
  },
  { fx: 'power-on' },
  { fx: 'no-candle' },
  { fx: 'music' },
  { pose: { body: 'sit', eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'open' }, ms: 300 },
  {
    say: t(
      "OH!~ So BRIGHT! Mommy's BACK! Deal, lampy!",
      '¡AH!~ ¡Cuánta LUZ! ¡Volvió MAMI! ¡Reparte, lamparita!',
    ),
    near: 'grin',
  },
  { tell: t('She is smiling. You did not see it start.', 'Está sonriendo. No viste cuándo empezó.') },
];

/** The last night. The lamps are off, she comes all the same, and she asks first. */
const THE_LAST_NIGHT: readonly Beat[] = [
  { pose: { body: 'gone', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' } },
  { fx: 'moonlight' },
  { fx: 'window-open' },
  { fx: 'wind' },
  {
    tell: t(
      '3:04. The lamps are off tonight. She is here anyway.',
      'Las 3:04. Hoy las lámparas están apagadas. Ella vino de todos modos.',
    ),
    meanwhile: [{ fx: 'near' }],
  },
  {
    tell: t(
      'The moon fills the whole window behind her. She does not turn around.',
      'La luna ocupa toda la ventana detrás de ella. Ella no voltea.',
    ),
  },
  { write: t('can i?', '¿puedo?') },
  {
    ask: [
      {
        t: t('Yes.', 'Sí.'),
        then: [
          {
            tell: t(
              'She comes in so quietly that the curtain does not notice.',
              'Ella entra con tan poco ruido que la cortina no se entera.',
            ),
            pose: { body: 'sit' },
          },
        ],
      },
      {
        t: t('You can always come in.', 'Siempre puedes entrar.'),
        then: [
          {
            write: t('no, let me ask. i practiced all day.', 'no, déjame preguntar. practiqué todo el día.'),
            pose: { eyes: 'wide', ant: 'up' },
          },
          {
            tell: t(
              'She asks again. You say yes again. It goes even better the second time.',
              'Ella pregunta otra vez. Le dices que sí otra vez. La segunda sale todavía mejor.',
            ),
          },
        ],
      },
    ],
  },
  { fx: 'far' },
  { pose: { body: 'sit', eyes: 'calm', ant: 'calm', wings: 'calm' }, ms: 400 },
  {
    write: t(
      "it's the last night. i'd like to be loud for it. on purpose this time.",
      'es la última noche. quiero hacer ruido. esta vez a propósito.',
    ),
  },
  { fx: 'click' },
  { fx: 'power-on' },
  { fx: 'no-moon' },
  { fx: 'music' },
  { pose: { body: 'sit', eyes: 'wide', mouth: 'laugh', ant: 'up', wings: 'open' }, ms: 300 },
  {
    say: t(
      'Mommy trained ALL week for this, lampy!~ Every lamp ON!',
      '¡Mami entrenó TODA la semana para esto!~ ¡Que brille TODO, lamparita!',
    ),
    near: 'laugh',
  },
];

/** By the night of a run, from 0 on. */
export const VISITS: readonly (readonly Beat[])[] = [
  THE_WINDOW,
  THE_TOAST,
  THE_SOCKET,
  THE_WARDROBE,
  THE_CEILING,
  THE_CANDLE,
  THE_LAST_NIGHT,
];
