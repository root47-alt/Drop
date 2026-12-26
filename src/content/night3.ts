import { t } from './t.ts';
import type { Beat, NightScript } from './types.ts';

/** After the last hand, won or lost. She keeps the bill: from here on she carries it around. */
const onTheFridge: Beat = { tell: t('She hangs the rules on the fridge, remembers how she feels about the fridge, and takes them down again.', 'Cuelga las reglas en el refrigerador, se acuerda de lo que opina del refrigerador y las descuelga.') };

/**
 * Night 3. She wears the line the player drew from { fx: 'camera' } until she leaves,
 * so after that point no pose in this file names a mouth.
 * Body note: ant 'right' means her antennae lean to the window, as on the other nights. Here only at the bulbs and on the way out.
 * The rules: 1 to 3 are hers, 4 is the player's (flags ruleDoor, ruleClothes, ruleTomorrow, read again on night 4),
 * 5 and 6 come after the hands, 7 to 11 are hidden in the barks, one for each kind.
 */
export const night3: NightScript = {
  id: 3,
  title: t('House rules', 'Reglas de la casa'),
  clock: '3:04',
  enter: [
    { pose: { body: 'gone' } },
    { fx: 'thunder' },
    { tell: t('3:04. Rain. You have locked the window. It is an experiment.', 'Las 3:04. Llueve. Le pusiste el seguro a la ventana. Es un experimento.') },
    { fx: 'knock' }, { fx: 'knock' }, { fx: 'knock' },
    { tell: t('Three polite knocks, from inside your wardrobe. "Come in," you say, out of habit.', 'Tres golpes muy educados, desde adentro de tu ropero. "Adelante", dices, por costumbre.') },
    { say: t("I AM in. I'd like to come OUT.", 'Ya estoy ADENTRO. Quisiera SALIR.') },
    { fx: 'door' },
    { show: 'hand' },
    { tell: t('You open the door a crack. A hand comes out. It is holding your electricity bill.', 'Abres la puerta un poquito. Sale una mano. Trae tu recibo de la luz.') },
    { say: t("There's no handle on this side. I've been very PRODUCTIVE.", 'De este lado no hay manija. Estuve muy PRODUCTIVA.') },
    { fx: 'page' },
    { write: t('house rules. 1. no clapping.', 'reglas de la casa. 1. prohibido aplaudir.') },
    { write: t('2. say hello to me first. then the lamp. 3. toast gets eaten slowly, where i can see it.', '2. primero me saludas a mí. después a la lámpara. 3. el pan tostado se come despacio, donde yo lo vea.') },
    { tell: t('Number four is blank. The hand offers you a pencil.', 'El número cuatro está en blanco. La mano te ofrece un lápiz.') },
    { ask: [
      { t: t('Next time, use the door.', 'La próxima vez usa la puerta.'), do: { trust: 1, flag: 'ruleDoor' }, then: [
        { say: t('Six floors of STAIRS? What am I, a NEIGHBOUR?', '¿Seis pisos de ESCALERAS? ¿Qué soy, una VECINA?') },
      ] },
      { t: t('No eating my clothes.', 'No te comas mi ropa.'), do: { flag: 'ruleClothes' }, then: [
        { say: t("That's CLOTHES moths. We don't speak to that side of the family.", 'Esas son las polillas de la ROPA. Con ese lado de la familia no hablamos.') },
        { tell: t('She says this from between your sweaters.', 'Lo dice metida entre tus suéteres.') },
      ] },
      { t: t('Come back tomorrow.', 'Vuelve mañana.'), do: { att: 1, flag: 'ruleTomorrow' }, then: [
        { say: t("That isn't a RULE.", 'Eso no es una REGLA.') },
        { tell: t('The hand takes the paper back and underlines it. Twice.', 'La mano recupera el papel y lo subraya. Dos veces.') },
      ] },
    ] },
    { show: null },
    { pose: { body: 'sit', eyes: 'happy', mouth: 'wobble', ant: 'up', wings: 'open' }, ms: 600 },
    { tell: t('She comes out. The rain has moved her smile. Not far. Far enough. She checks it in a spoon that used to be yours.', 'Sale. La lluvia le movió la sonrisa. No mucho. Lo suficiente. Se la revisa en una cuchara que antes era tuya.') },
    { say: t('A whole BUS saw me like this. I WAVED.', 'Un AUTOBÚS entero me vio así. Y yo SALUDÉ.'), pose: { eyes: 'wide', ant: 'flat', wings: 'fold' } },
    { say: t("I HAD an umbrella. I didn't want it to get WET.", 'SÍ traía paraguas. No quería que se MOJARA.'), pose: { eyes: 'away', wings: 'droop' } },
    { say: t('This spoon has me upside DOWN, lampy. You do it.', 'En esta cuchara salgo de CABEZA, lamparita. Hazlo tú.'), pose: { eyes: 'calm', ant: 'droop', body: 'lean' } },
    { fx: 'click' }, { fx: 'near' },
    { pose: { eyes: 'closed', ant: 'calm', wings: 'calm' }, ms: 500 },
    { tell: t('She gives you the lipstick and shuts her eyes. One line. She holds still. You did not know she could.', 'Te da el labial y cierra los ojos. Un solo trazo. Se queda quieta. No sabías que podía.') },
    { fx: 'camera' },
    { fx: 'far' },
    { pose: { body: 'sit', eyes: 'wide', ant: 'twitch' }, ms: 400 },
    { show: 'spoon' },
    { tell: t('She looks in the spoon. Then in the back of the spoon, for a second opinion.', 'Se mira en la cuchara. Luego en la parte de atrás, para tener una segunda opinión.') },
    { say: t('I look like someone who sends back SOUP.', 'Tengo cara de alguien que devuelve la SOPA.'), near: 'smile', pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
  ],
  enterAgain: [
    { pose: { body: 'gone' } },
    { fx: 'thunder' },
    { fx: 'knock' }, { fx: 'knock' }, { fx: 'knock' },
    { tell: t('Three polite knocks from the wardrobe. You act surprised, as agreed.', 'Tres golpes muy educados desde el ropero. Finges sorpresa, como habían quedado.') },
    { tell: t('There is a handle on the inside now. You put it there. She knocks anyway.', 'Ahora hay manija por dentro. La pusiste tú. Ella toca de todos modos.') },
    { fx: 'door' },
    { pose: { body: 'sit', eyes: 'happy', mouth: 'wobble', ant: 'up', wings: 'open' }, ms: 500 },
    { say: t('I could have come OUT at any time. This is called MANNERS.', 'Podía SALIR cuando quisiera. Esto se llama EDUCACIÓN.') },
    { fx: 'page' },
    { write: t("house rules, second edition. 1. one clap is allowed. i've warned my wings.", 'reglas de la casa, segunda edición. 1. se permite un aplauso. ya les avisé a mis alas.') },
    { pose: { eyes: 'closed', ant: 'calm', wings: 'calm', body: 'lean' }, ms: 500 },
    { tell: t('Her umbrella is dry. Her smile is not. She holds out the lipstick and shuts her eyes.', 'El paraguas está seco. La sonrisa no. Te da el labial y cierra los ojos.') },
    { fx: 'camera' },
    { pose: { body: 'sit', eyes: 'wide', ant: 'twitch' }, ms: 400 },
    { show: 'spoon' },
    { tell: t('She looks in the spoon. This time she does not need a second opinion.', 'Se mira en la cuchara. Esta vez no necesita una segunda opinión.') },
    { say: t('I look like I own a BOAT.', 'Tengo cara de tener un YATE.'), near: 'smile', pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
  ],
  before: [
    null,
    [{ if: { again: true }, then: [
      { pose: { eyes: 'wide', ant: 'up' }, ms: 400 },
      { tell: t('Your phone lights up. Noa: "weird question. do you have one of my spoons?"', 'Se enciende tu teléfono. Noa: "pregunta rara. ¿tienes una de mis cucharas?"') },
      { pose: { eyes: 'away', ant: 'flat', wings: 'fold' }, ms: 600 },
      { tell: t('You send a photo of your drawer. Noa: "third from the left."', 'Le mandas una foto de tu cajón. Noa: "la tercera de la izquierda."') },
      { say: t('I left a LEAF! Did Noa mention the leaf?', '¡Dejé una HOJA de árbol! ¿Eso no te lo contó?'), pose: { eyes: 'wide', ant: 'up', wings: 'open' } },
      { tell: t('Noa had not mentioned the leaf.', 'Noa no había dicho nada de la hoja.') },
    ], else: [
      { pose: { eyes: 'wide', ant: 'up' }, ms: 400 },
      { tell: t('Your phone lights up. Noa: "is she there? count your spoons."', 'Se enciende tu teléfono. Noa: "¿está ahí? cuenta las cucharas."') },
      { pose: { eyes: 'away', ant: 'calm', wings: 'fold' }, ms: 400 },
      { tell: t('Lumi puts the spoon behind her back.', 'Lumi esconde la cuchara detrás de la espalda.') },
      { say: t("Who's Noa? Does Noa GLOW?", '¿Quién es Noa? ¿Noa BRILLA?'), pose: { eyes: 'sly', ant: 'flat' } },
      { ask: [
        { t: t('No. Noa is a person.', 'No. Es una persona.'), then: [
          { say: t('Oh. A PERSON.', 'Ah. Una PERSONA.'), pose: { eyes: 'calm', ant: 'calm' } },
          { tell: t('She loses interest. You can watch it go, antennae first.', 'Pierde el interés. Se le va primero de las antenas.') },
        ] },
        { t: t('Only at parties.', 'Solo en las fiestas.'), then: [
          { say: t('How many WATTS?', '¿De cuántos WATTS?'), pose: { eyes: 'wide', ant: 'up', body: 'lean' } },
        ] },
        { t: t("Noa thinks you're a scam.", 'Noa dice que eres una estafa.'), do: { trust: 1 }, then: [
          { say: t('Scams SELL you things. I only TAKE them.', 'Las estafas te VENDEN cosas. Yo solo me las LLEVO.'), pose: { eyes: 'closed', wings: 'open' } },
        ] },
      ] },
      { say: t("Turn that phone face DOWN. It's been staring at me.", 'Pon ese teléfono boca ABAJO. No deja de mirarme.'), pose: { eyes: 'away', ant: 'flat', body: 'sit', wings: 'fold' } },
    ] }],
    [{ if: { again: true }, then: [
      { say: t('This is the part about my LANDLORD. You know where to gasp.', 'Ahora viene lo de mi CASERO. Ya sabes dónde asustarte.'), pose: { body: 'lean', eyes: 'happy', ant: 'up', wings: 'open' } },
      { tell: t('You gasp at the socks. You gasp at the four electricians.', 'Te asustas con los calcetines. Te asustas con los cuatro electricistas.') },
      { write: t('i flew past his window this week. no lights.', 'esta semana pasé volando por su ventana. ninguna luz.'), pose: { body: 'sit', eyes: 'away', ant: 'droop', wings: 'calm' } },
      { write: t('he was just sitting there with the radio on. i stayed for a song.', 'estaba sentado nada más, con la radio puesta. me quedé una canción.'), pose: { eyes: 'calm', ant: 'calm' } },
      { ask: [
        { t: t('Which song?', '¿Qué canción?'), do: { att: 1 }, then: [
          { write: t('one with whistling in it. he whistled along. badly.', 'una con silbidos. él también silbaba. mal.'), pose: { eyes: 'closed', ant: 'up' } },
        ] },
        { t: t('Did he see you?', '¿Te vio?'), then: [
          { write: t("he turned it up a little. he didn't say who for.", 'le subió un poquito al volumen. no dijo para quién.'), pose: { eyes: 'away', ant: 'droop' } },
        ] },
        { t: t('You put his lights out.', 'Tú le apagaste las luces.'), do: { trust: 1 }, then: [
          { write: t('i know. i put one back. the fourth electrician says it was him.', 'ya sé. le devolví una. el cuarto electricista dice que fue él.'), pose: { eyes: 'sly', ant: 'flat' } },
        ] },
      ] },
    ], else: [
      { pose: { ant: 'left', body: 'lean', eyes: 'closed' }, ms: 700 },
      { tell: t('Her antennae go along your sleeve, down to the cuff. She relaxes.', 'Sus antenas te recorren la manga hasta el puño. Se relaja.') },
      { say: t('My last landlord put out mothballs. I was PAYING him.', 'Mi último casero ponía naftalina. ¡Y yo le PAGABA!'), pose: { eyes: 'cross', ant: 'flat', body: 'sit' } },
      { say: t('Four hundred a month. And I had to share it with SOCKS.', 'Cuatrocientos al mes. Y lo compartía con CALCETINES.'), pose: { eyes: 'wide', wings: 'fold' } },
      { say: t('So I put his lights out. One a night. He hired FOUR electricians.', 'Así que le apagué las luces. Una por noche. Contrató a CUATRO electricistas.'), pose: { eyes: 'sly', ant: 'up', wings: 'open' } },
      { write: t('it was a nice drawer, though. you could hear the radio.', 'aunque era un buen cajón. se oía la radio.'), pose: { eyes: 'away', ant: 'droop', wings: 'calm' } },
    ] }],
    [{ fx: 'toast' }, { if: { again: true }, then: [
      { tell: t('The toaster goes off. You describe it before she can ask. You start at the edges.', 'Salta el pan. Lo describes antes de que te lo pida. Empiezas por los bordes.') },
      { pose: { body: 'lean', eyes: 'closed', ant: 'up', wings: 'open' }, ms: 900 },
      { say: t("SLOWER. I'm still at the crust.", 'Más DESPACIO. Todavía voy por la corteza.') },
    ], else: [
      { tell: t('The toaster goes off. You did not put anything in it.', 'Salta la tostadora. Tú no le pusiste nada.') },
      { say: t('I made you TOAST. Rule three! SLOWLY!', 'Te hice pan TOSTADO. ¡Regla tres! ¡DESPACIO!'), pose: { eyes: 'wide', ant: 'up', body: 'lean' } },
      { ask: [
        { t: t("It's really good.", 'Está muy bueno.'), then: [
          { say: t('Good like a hug, or good like a DISCOUNT?', '¿Bueno como un abrazo o bueno como un DESCUENTO?'), pose: { eyes: 'happy', ant: 'twitch' } },
        ] },
        { t: t("It's burnt.", 'Está quemado.'), do: { trust: 1 }, then: [
          { say: t('What does burnt taste like? Is it LOUD?', '¿A qué sabe lo quemado? ¿Es RUIDOSO?'), pose: { eyes: 'calm', ant: 'left' } },
        ] },
        { t: t('Do you want half?', '¿Quieres la mitad?'), do: { att: 1 }, then: [
          { pose: { eyes: 'calm', ant: 'droop' }, ms: 900 },
          { tell: t('She looks at the half for a long time.', 'Mira la mitad un buen rato.') },
          { say: t("You have it. I'll have the SMELL.", 'Cómetela tú. Yo me quedo con el OLOR.'), pose: { eyes: 'closed', ant: 'up' } },
        ] },
      ] },
      { tell: t('Her antennae follow the toast. Up. Down. Up.', 'Sus antenas siguen el pan. Arriba. Abajo. Arriba.') },
      { say: t('I used to eat whole TREES. Anyway! Your turn.', 'Antes me comía ÁRBOLES enteros. ¡En fin! Te toca.'), pose: { eyes: 'sad', ant: 'droop', body: 'sit' } },
    ] }],
  ],
  won: [
    [
      { fx: 'page' },
      { write: t('5. if i lose, everybody looks out of the window for a minute.', '5. si pierdo, todo el mundo mira por la ventana un minuto.'), pose: { body: 'turn', ant: 'flat', wings: 'fold' } },
      { tell: t('You look out of the window for a minute.', 'Miras por la ventana un minuto.') },
    ],
    [
      { fx: 'page' },
      { write: t('6. the winner has to look a little bit sorry.', '6. quien gana tiene que poner un poco de cara de pena.'), pose: { eyes: 'cross', ant: 'flat' } },
      { tell: t('You do your best.', 'Haces lo que puedes.') },
    ],
    null,
    [onTheFridge],
  ],
  lost: [
    [
      { fx: 'page' },
      { write: t("5. if i win, i'm allowed to hum.", '5. si gano, puedo tararear.'), pose: { eyes: 'closed', ant: 'up' } },
      { fx: 'hum' },
      { tell: t('She was going to hum anyway.', 'Iba a tararear de todos modos.') },
    ],
    [
      { fx: 'page' },
      { write: t('6. no sighing at the winner.', '6. prohibido suspirarle a la ganadora.'), pose: { eyes: 'sly', ant: 'up' } },
      { tell: t('You had not sighed. You had only thought about it.', 'No suspiraste. Solo lo pensaste.') },
    ],
    null,
    [onTheFridge],
  ],
  leave: [
    { fx: 'dawn' },
    { tell: t('It gets light, but not very.', 'Amanece, pero no mucho.') },
    { say: t('I could just stay in the wardrobe. I fold FLAT.', 'Podría quedarme en el ropero. Doblada no ocupo LUGAR.'), pose: { body: 'sit', eyes: 'away', ant: 'up', wings: 'fold' } },
    { ask: [
      { t: t('You can have the left side.', 'Te doy el lado izquierdo.'), do: { att: 1 }, then: [
        { say: t("The side with the good COAT? I'll go and PACK.", '¿El del abrigo BUENO? Voy a EMPACAR.'), pose: { eyes: 'wide', ant: 'up', wings: 'flap' } },
      ] },
      { t: t('Let me think about it.', 'Déjame pensarlo.'), then: [
        { say: t("That's a yes with its COAT on.", 'Eso es un sí con el ABRIGO puesto.'), pose: { eyes: 'sly', ant: 'twitch' } },
      ] },
      { t: t('No. I need my wardrobe.', 'No. Necesito mi ropero.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { say: t("Good! I don't even LIKE it in there.", '¡Mejor! Ni me GUSTA estar ahí.'), pose: { eyes: 'cross', ant: 'flat', wings: 'fold' } },
        { fx: 'door' }, { pose: { body: 'gone' } },
        { tell: t('She walks into the wardrobe and pulls the door shut.', 'Se mete en el ropero y cierra la puerta.') },
        { say: t("Don't mind me. I'm BROWSING.", 'No me hagas caso. Solo estoy MIRANDO.') },
        { wait: 1600 },
        { fx: 'knock' }, { fx: 'knock' }, { fx: 'knock' },
        { tell: t('You let her out. Nobody mentions the handle.', 'La dejas salir. Nadie menciona la manija.') },
        { pose: { body: 'sit', eyes: 'closed', ant: 'droop', wings: 'fold' }, ms: 500 },
      ] },
    ] },
    { pose: { body: 'sit', eyes: 'sly', ant: 'twitch', wings: 'calm' }, ms: 400 },
    { tell: t('She forgets her umbrella in the middle of the floor. She looks right at it while she forgets it.', 'Olvida el paraguas en medio del piso. Lo mira fijamente mientras lo olvida.') },
    { if: { flag: 'ruleTomorrow' }, then: [
      { say: t("Rule four says I come back tomorrow. I don't make the RULES.", 'La regla cuatro dice que vuelva mañana. Yo no hago las REGLAS.'), pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
    ], else: [
      { say: t("Oh NO. Now I'll have to come BACK.", 'Ay, NO. Voy a tener que VOLVER.'), pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
    ] },
    { fx: 'window' }, { fx: 'wind' },
    { pose: { body: 'turn', ant: 'right', wings: 'open' }, ms: 500 },
    { tell: t('It is still raining. She flies out with both hands over the smile you drew.', 'Sigue lloviendo. Sale volando con las dos manos sobre la sonrisa que le dibujaste.') },
    { pose: { body: 'gone' } },
    { if: { again: true },
      then: [{ tell: t('You count your spoons. One more than yesterday. This one says HOTEL.', 'Cuentas las cucharas. Una más que ayer. Esta dice HOTEL.') }],
      else: [{ tell: t('You count your spoons. There is one more than yesterday. You have never seen it before.', 'Cuentas las cucharas. Hay una más que ayer. No la habías visto nunca.') }] },
  ],
  barks: {
    deal: [
      { say: t("Your line's a little crooked. So am I. It MATCHES.", 'Tu línea quedó un poco torcida. Yo también. COMBINAMOS.'), pose: { eyes: 'away', ant: 'up' } },
      { say: t('What a hand! Nobody CLAP.', '¡Qué cartas! Que nadie APLAUDA.'), pose: { eyes: 'wide', ant: 'flat', wings: 'fold' } },
      { say: t('Rule seven. No peeking. The LAMP is excused.', 'Regla siete. Prohibido espiar. La LÁMPARA sí puede.'), pose: { eyes: 'away', ant: 'up', wings: 'open' } },
      { say: t("I can smell your cards from here. They're NERVOUS.", 'Huelo tus cartas desde aquí. Están NERVIOSAS.'), pose: { eyes: 'sly', ant: 'twitch', wings: 'fold' } },
    ],
    last: [
      { say: t("Your drawing's back here. It wants YOU to win. Traitor.", 'Tu dibujo está aquí atrás. Quiere que ganes TÚ. Traidor.'), pose: { eyes: 'cross', ant: 'droop', body: 'low' } },
      { say: t('I ordered thunder for this part. Any SECOND now.', 'Para esta parte encargué un trueno. Ya casi LLEGA.'), pose: { eyes: 'away', ant: 'up', wings: 'open' }, fx: 'thunder', late: 3800 },
      { say: t('Choose nicely or I open the umbrella INDOORS.', 'Elige bien o abro el paraguas ADENTRO.'), pose: { eyes: 'wide', ant: 'twitch' } },
      { say: t('Rule eight. First one to blink makes the TOAST.', 'Regla ocho. Quien parpadee primero pone el PAN.'), pose: { eyes: 'closed', ant: 'up', wings: 'fold' } },
    ],
    youTook: [
      { say: t("That's a picture of YOUR window. I'm only giving it BACK.", 'Es un dibujo de TU ventana. Yo solo te la DEVUELVO.'), pose: { eyes: 'away', ant: 'up', wings: 'flap' } },
      { say: t("I'm so sorry. I got you a CARD. That's the card.", 'Lo siento muchísimo. Te traje una CARTA. Es esa.'), pose: { eyes: 'happy', ant: 'up', body: 'lean' } },
      { say: t('Oh no. How AWFUL. Excuse me a moment.', 'Ay, no. Qué HORROR. Discúlpame un momento.'), pose: { body: 'turn', wings: 'flap' } },
      { say: t("Wings don't count as CLAPPING. I checked.", 'Las alas no cuentan como APLAUSO. Ya revisé.'), pose: { eyes: 'closed', wings: 'flap', ant: 'calm' } },
    ],
    youDodged: [
      { say: t("I'm not TALKING to you. Ask me how it's going.", 'No te estoy HABLANDO. Pregúntame cómo me va.'), pose: { eyes: 'sly', ant: 'flat', wings: 'fold' } },
      { say: t("That's allowed. Rule nine. Don't LOOK for rule nine.", 'Está permitido. Regla nueve. No BUSQUES la regla nueve.'), pose: { eyes: 'away', ant: 'droop' } },
      { say: t("Ignore my face. It's left over from the RAIN.", 'No le hagas caso a mi cara. Es lo que quedó de la LLUVIA.'), pose: { eyes: 'sad', ant: 'droop', wings: 'droop' } },
      { say: t("That one was in the wardrobe with me. We'd got CLOSE.", 'Esa estuvo conmigo en el ropero. Ya éramos muy UNIDAS.'), pose: { eyes: 'cross', ant: 'flat', body: 'back' } },
    ],
    called: [
      { say: t('That worked on the COATS!', '¡Con los abrigos FUNCIONABA!'), pose: { eyes: 'wide', ant: 'twitch', wings: 'fold' } },
      { say: t('Rule eleven. No THINKING in my house.', 'Regla once. En mi casa no se PIENSA.'), pose: { eyes: 'cross', ant: 'flat', wings: 'flap' } },
      { say: t('Some of me is still folded. Blame the WARDROBE.', 'Hay partes de mí que siguen dobladas. Culpa del ROPERO.'), pose: { eyes: 'away', ant: 'left', wings: 'fold' } },
    ],
    sheTook: [
      { say: t("I couldn't leave it out there. It's RAINING.", 'No la podía dejar ahí afuera. Está LLOVIENDO.'), pose: { eyes: 'closed', ant: 'droop' } },
      { say: t('At last. A window for the WARDROBE.', 'Por fin. Una ventana para el ROPERO.'), pose: { eyes: 'sad', ant: 'flat', wings: 'open' } },
      { say: t('Rule ten. Whoever holds this one is PRETTIER.', 'Regla diez. Quien tiene esta se ve MEJOR.'), pose: { eyes: 'away', ant: 'droop', wings: 'fold' } },
    ],
    sheDodged: [
      { say: t('The other one felt cold. Like a LANDLORD.', 'La otra se sentía fría. Como un CASERO.'), pose: { eyes: 'sly', ant: 'up' } },
      { say: t('I looked deep into your soul. Then I GUESSED.', 'Te miré el alma hasta el fondo. Y luego ADIVINÉ.'), pose: { eyes: 'closed', ant: 'twitch', wings: 'open' } },
      { say: t('You should see your face. Here. Take the SPOON.', 'Deberías verte la cara. Ten. La CUCHARA.'), pose: { eyes: 'happy', body: 'lean' } },
    ],
    won: [
      { say: t('You only won because it RAINED on me. Write that down.', 'Ganaste porque me LLOVIÓ. Que quede por escrito.'), pose: { eyes: 'cross', ant: 'flat', wings: 'droop' } },
      { say: t("I didn't fall over. The TABLE came up.", 'No me desplomé. La MESA subió.'), pose: { body: 'flop', wings: 'fold', ant: 'droop' } },
      { say: t("Congratulations. Tell the coats I'm COMING.", 'Felicidades. Avísales a los abrigos que ya VOY.'), pose: { body: 'turn', ant: 'flat' } },
    ],
    // Whenever she kisses a bulb her antennae lean to the window. Nobody mentions it.
    lost: [
      { say: t('Come here, GORGEOUS. Not you, lampy.', 'Ven acá, PRECIOSA. Tú no, lamparita.'), pose: { eyes: 'happy', ant: 'right', body: 'lean' } },
      { say: t("You're welcome. That's money off your BILL.", 'De nada. Eso te ahorras en el RECIBO.'), pose: { eyes: 'closed', ant: 'right' } },
      { say: t("Yes, it's raining. I'm thirsty for the INDOOR kind.", 'Sí, está lloviendo. Pero mi sed es de INTERIOR.'), pose: { eyes: 'away', ant: 'right', wings: 'open' } },
      { say: t("Look. Now the bulb's wearing your DRAWING.", 'Mira. Ahora el foco lleva puesto tu DIBUJO.'), pose: { eyes: 'happy', ant: 'right', wings: 'flap' } },
    ],
    fed: [
      { write: t("that's nicer. i can hear the rain now.", 'así es mejor. ya se oye la lluvia.'), pose: { eyes: 'calm', ant: 'calm', wings: 'calm' } },
      { write: t("it tickled when you drew it. i didn't say.", 'me hizo cosquillas cuando la dibujaste. no dije nada.'), pose: { eyes: 'away', ant: 'droop', body: 'sit' } },
    ],
    thrice: [
      { say: t("You keep going back to it like it's the FRIDGE.", 'Vuelves a esa como si fuera el REFRIGERADOR.'), pose: { eyes: 'cross', ant: 'twitch' } },
      { say: t("Three visits! If you're moving in, it's four hundred a MONTH.", '¡Tres visitas! Si te vas a mudar, son cuatrocientos al MES.'), pose: { eyes: 'sly', ant: 'up', body: 'lean' } },
    ],
  },
};
