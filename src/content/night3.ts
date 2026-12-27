import { t } from './t.ts';
import type { Beat, NightScript } from './types.ts';

/** The house rules, on the back of your electricity bill ({ write: …, on: 'bill' }). Number four is yours. */
export const RULES = {
  one: t('house rules. 1. no clapping.', 'reglas de la casa. 1. prohibido aplaudir.'),
  two: t('2. say hello to me first. then the lamp. 3. toast gets eaten slowly, where i can see it.', '2. primero me saludas a mí. después a la lámpara. 3. el pan tostado se come despacio, donde yo lo vea.'),
  four: { ruleDoor: t('Next time, use the door.', 'La próxima vez usa la puerta.'), ruleClothes: t('No eating my clothes.', 'No te comas mi ropa.'), ruleTomorrow: t('Come back tomorrow.', 'Vuelve mañana.') },
  again: t("house rules, second edition. 1. one clap is allowed. i've warned my wings.", 'reglas de la casa, segunda edición. 1. se permite un aplauso. ya les avisé a mis alas.'),
} as const;
/** After the last hand, won or lost. She keeps the bill: from here on she carries it around. */
const onTheFridge: Beat[] = [
  { fx: 'bill' },
  { tell: t('She hangs the rules on the fridge, remembers how she feels about the fridge, and takes them down again.', 'Ella cuelga las reglas en el refrigerador, se acuerda de lo que opina del refrigerador y las descuelga.'), meanwhile: [{ at: 0.25 }, { fx: 'no-bill' }, { at: 0.5 }, { pose: { eyes: 'cross', ant: 'flat', wings: 'fold' } }, { at: 0.85 }, { fx: 'bill' }] },
  { fx: 'no-bill' },
];

/**
 * Night 3. She wears the line the player drew from { fx: 'camera' } until she leaves,
 * so after that point no pose in this file names a mouth. The one exception is "Thank you, Mommy.": the drawn line covers it.
 * Mommy or I: through the door she is Mommy. With the smile in the wrong place she says I. The first word out of the new one is Mommy.
 * Body note: ant 'right' means her antennae lean to the window, as on the other nights. Here only at the bulbs and on the way out.
 * The rules: 1 to 3 are hers, 4 is the player's (flags ruleDoor, ruleClothes, ruleTomorrow, read again on night 4),
 * 5 and 6 come after the hands, 7 to 13 are hidden in the barks.
 * The flag thanked (before the fourth hand, in both weeks) is read again on nights 4, 6 and 7.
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
    { say: t('Mommy IS in. Mommy would like to come OUT.', 'Mami ya está ADENTRO. Ahora quisiera SALIR.') },
    { fx: 'door' },
    { show: 'hand' },
    { tell: t('You open the door a crack. A hand comes out. It is holding your electricity bill.', 'Abres la puerta un poquito. Sale una mano. Tiene tu recibo de la luz.') },
    { say: t("There's no handle on this side. Mommy's been very PRODUCTIVE.", 'De este lado no hay manija. Mami estuvo muy PRODUCTIVA.') },
    { fx: 'page' },
    { write: RULES.one, on: 'bill' },
    { write: RULES.two, on: 'bill' },
    { say: t('My lights, MY rules!~ You get ONE.', '¡Mientras vivas bajo mis LUCES, vas a seguir mis REGLAS!~ Te toca UNA.') },
    { tell: t('Number four is blank. The hand offers you a pencil.', 'El número cuatro está en blanco. La mano te ofrece un lápiz.'), meanwhile: [{ four: null }] },
    { ask: [
      { t: RULES.four.ruleDoor, do: { trust: 1, flag: 'ruleDoor' }, then: [
        { four: RULES.four.ruleDoor },
        { say: t('Six floors of STAIRS? What am I, a NEIGHBOR?', '¿Seis pisos de ESCALERAS? ¿Qué soy, una VECINA?') },
      ] },
      { t: RULES.four.ruleClothes, do: { flag: 'ruleClothes' }, then: [
        { four: RULES.four.ruleClothes },
        { say: t("That's CLOTHES moths. We don't speak to that side of the family.", 'Esas son las polillas de la ROPA. Con ese lado de la familia no hablamos.') },
        { tell: t('She says this from between your sweaters.', 'Lo dice metida entre tus suéteres.') },
      ] },
      { t: RULES.four.ruleTomorrow, do: { att: 1, flag: 'ruleTomorrow' }, then: [
        { four: RULES.four.ruleTomorrow },
        { say: t("That isn't a RULE.", 'Eso no es una REGLA.') },
        { tell: t('The hand takes the paper back and underlines it. Twice.', 'La mano recupera el papel y lo subraya. Dos veces.'), meanwhile: [{ at: 0.7 }, { fx: 'underline' }] },
      ] },
    ] },
    { fx: 'no-bill' }, { show: null },
    { pose: { body: 'sit', eyes: 'happy', mouth: 'wobble', ant: 'up', wings: 'open' }, ms: 600 },
    { tell: t('She comes out. The rain has moved her smile. Not far. Far enough. She checks it in a spoon that used to be yours.', 'Ella sale. La lluvia le corrió la sonrisa. No mucho. Lo suficiente. Se la revisa en una cuchara que antes era tuya.'), meanwhile: [{ at: 0.6 }, { show: 'spoon' }] },
    { say: t('A whole BUS saw me like this. I WAVED.', 'Un AUTOBÚS entero me vio así. Y yo SALUDÉ.'), pose: { eyes: 'wide', ant: 'flat', wings: 'fold' }, meanwhile: [{ show: null }] },
    { say: t("I HAD an umbrella. I didn't want it to get WET.", 'SÍ traía paraguas. No quería que se MOJARA.'), pose: { eyes: 'away', wings: 'droop' } },
    { say: t('This spoon has me upside DOWN, lampy. You do it.', 'En esta cuchara salgo de CABEZA, lamparita. Hazlo tú.'), pose: { eyes: 'calm', ant: 'droop', body: 'lean' }, meanwhile: [{ show: 'spoon' }] },
    { show: null }, { fx: 'click' }, { fx: 'near' },
    { pose: { eyes: 'closed', ant: 'calm', wings: 'calm' }, ms: 500 },
    { tell: t('She gives you the lipstick and shuts her eyes. One line. She holds still. You did not know she could.', 'Te da el labial y cierra los ojos. Un solo trazo. Se queda quieta. No sabías que podía.') },
    { fx: 'camera' },
    { fx: 'far' },
    { pose: { body: 'sit', eyes: 'wide', ant: 'twitch' }, ms: 400 },
    { show: 'spoon' },
    { tell: t('She looks in the spoon. Then in the back of the spoon, for a second opinion.', 'Se mira en la cuchara. Luego en la parte de atrás, para tener una segunda opinión.'), meanwhile: [{ at: 0.42 }, { fx: 'spoon-back' }] },
    { show: null },
    { say: t('Mommy looks like someone who sends back SOUP.~', 'Mami tiene cara de señora que regresa la SOPA.~'), near: 'smile', pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
    { fx: 'pat' }, // for the drawing
    { say: t('Your FACE just lit up, lampy!~ Is that for MOMMY?', '¡Se te ILUMINÓ la cara, lamparita!~ ¿Es por MAMI?'), pose: { body: 'lean', eyes: 'sly', ant: 'up', wings: 'open' } },
    { ask: [
      { t: t('That was the lamp.', 'Fue la lámpara.'), then: [
        { say: t('The lamp is further LEFT, sweetie.~', 'La lámpara está más a la IZQUIERDA, mi cielo.~'), pose: { eyes: 'sly', ant: 'twitch' } }, // night 2: her pat went to the wrong one
      ] },
      { t: t('I was concentrating.', 'Me estaba concentrando.'), then: [
        { say: t('Concentrate AGAIN.~ Mommy was getting a TAN.', 'Concéntrate OTRA vez.~ Mami se estaba BRONCEANDO.'), pose: { eyes: 'closed', ant: 'up', wings: 'open' } },
      ] },
    ] },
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
    { write: RULES.again, on: 'bill' },
    { say: t('OUR lights, MY rules!~', '¡Mientras vivamos bajo nuestras LUCES, vamos a seguir MIS reglas!~'), pose: { eyes: 'sly', ant: 'up', wings: 'open' } },
    { fx: 'no-bill' },
    { pose: { eyes: 'closed', ant: 'calm', wings: 'calm', body: 'lean' }, ms: 500 },
    { tell: t('Her umbrella is dry. Her smile is not. She holds out the lipstick and shuts her eyes.', 'El paraguas está seco. La sonrisa no. Te da el labial y cierra los ojos.') },
    { fx: 'camera' },
    { pose: { body: 'sit', eyes: 'wide', ant: 'twitch' }, ms: 400 },
    { show: 'spoon' },
    { tell: t('She looks in the spoon. This time she does not need a second opinion.', 'Se mira en la cuchara. Esta vez no necesita una segunda opinión.') },
    { show: null },
    { say: t('Mommy looks like she owns a BOAT.~', 'Mami tiene cara de tener YATE.~'), near: 'smile', pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
  ],
  before: [
    null,
    [{ if: { again: true }, then: [
      { fx: 'phone' }, { pose: { eyes: 'wide', look: 'phone', ant: 'up' }, ms: 400 },
      { tell: t('Your phone lights up. Noa: "weird question. do you have one of my spoons?"', 'Se prende tu cel. Noa: "pregunta rara. ¿tienes una de mis cucharas?"') },
      { pose: { eyes: 'away', ant: 'flat', wings: 'fold' }, ms: 600 },
      { tell: t('You send a photo of your drawer. Noa: "third from the left."', 'Le mandas una foto de tu cajón. Noa: "la tercera de la izquierda."'), meanwhile: [{ at: 0.5 }, { fx: 'phone' }] },
      { say: t('I left a LEAF! Did Noa mention the leaf?', '¡Dejé una HOJA de árbol! ¿Eso no te lo contó?'), pose: { eyes: 'wide', ant: 'up', wings: 'open' } },
      { tell: t('Noa had not mentioned the leaf.', 'Noa no había dicho nada de la hoja.') }, { fx: 'no-phone' },
    ], else: [
      { fx: 'phone' }, { pose: { eyes: 'wide', look: 'phone', ant: 'up' }, ms: 400 },
      { tell: t('Your phone lights up. Noa: "is she there? count your spoons."', 'Se prende tu cel. Noa: "¿está ahí? cuenta las cucharas."') },
      { pose: { eyes: 'away', ant: 'calm', wings: 'fold' }, ms: 400 },
      { tell: t('Lumi puts the spoon behind her back.', 'Lumi esconde la cuchara detrás de la espalda.') },
      { say: t("Who's Noa? Does Noa GLOW?", '¿Quién es Noa? ¿Noa BRILLA?'), pose: { eyes: 'sly', ant: 'flat' } },
      { ask: [
        { t: t('No. Noa is a person.', 'No. Es una persona.'), then: [
          { say: t('Oh. A PERSON.', 'Ah. Una PERSONA.'), pose: { eyes: 'calm', ant: 'calm' } },
          { tell: t('She loses interest. You can watch it go, antennae first.', 'Ella pierde el interés. Se le va primero de las antenas.') },
        ] },
        { t: t('Only at parties.', 'Solo en las fiestas.'), then: [
          { say: t('How many WATTS?', '¿De cuántos WATTS?'), pose: { eyes: 'wide', ant: 'up', body: 'lean' } },
        ] },
        { t: t("Noa thinks you're a scam.", 'Noa dice que eres una estafa.'), do: { trust: 1 }, then: [
          { say: t('Scams SELL you things. Mommy only TAKES them.', 'Las estafas te VENDEN cosas. Mami solo se las LLEVA.'), pose: { eyes: 'closed', wings: 'open' } },
        ] },
      ] },
      { say: t('No PHONES at the table.~ It can go and glow at its OWN mommy.', 'En la mesa NO se usa el teléfono.~ Que vaya a brillarle a SU mami.'), pose: { eyes: 'cross', look: 'phone', ant: 'flat', body: 'sit', wings: 'fold' } }, { fx: 'no-phone' },
    ] }],
    [{ if: { again: true }, then: [
      { say: t('Did Mommy ever tell you about her LANDLORD?~ You know where to gasp.', '¿Mami ya te contó lo de su CASERO?~ Ya sabes dónde asustarte.'), pose: { body: 'lean', eyes: 'happy', ant: 'up', wings: 'open' } },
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
          { write: t('i know. i put one back. the fourth electrician says it was him.', 'ya sé. le regresé una. el cuarto electricista dice que fue él.'), pose: { eyes: 'sly', ant: 'flat' } },
        ] },
      ] },
    ], else: [
      { pose: { ant: 'left', body: 'lean', eyes: 'closed' }, ms: 700 },
      { tell: t('Her antennae go along your sleeve, down to the cuff. She relaxes.', 'Sus antenas te recorren la manga hasta el puño. Se relaja.') },
      { say: t('My last landlord put out mothballs. I was PAYING him.', 'Mi último casero ponía naftalina. ¡Y yo le PAGABA!'), pose: { eyes: 'cross', ant: 'flat', body: 'sit' } },
      { say: t('Four hundred a month. And I had to share it with SOCKS.', 'Cuatrocientos al mes. Y lo compartía con CALCETINES.'), pose: { eyes: 'wide', wings: 'fold' } },
      { say: t('So Mommy put his lights out. One a night.~ He hired FOUR electricians.', 'Así que Mami le apagó las luces. Una por noche.~ Contrató a CUATRO electricistas.'), pose: { eyes: 'sly', ant: 'up', wings: 'open' } },
      { write: t('it was a nice drawer, though. you could hear the radio.', 'aunque era un buen cajón. se oía la radio.'), pose: { eyes: 'away', ant: 'droop', wings: 'calm' } },
    ] }],
    [{ fx: 'toast' }, { pose: { ant: 'up' } }, { fx: 'plate' }, { if: { again: true }, then: [
      { tell: t('The toaster goes off. You describe it before she can ask. You start at the edges.', 'Salta el pan. Lo describes antes de que te lo pida. Empiezas por los bordes.') },
      { pose: { body: 'lean', eyes: 'closed', ant: 'up', wings: 'open' }, ms: 900 },
      { say: t("SLOWER. Mommy's still at the CRUST.", 'Más DESPACIO. Mami todavía va por la CORTEZA.') },
      { pose: { body: 'turn', eyes: 'sly', ant: 'up', wings: 'fold' }, ms: 400 },
      { fx: 'no-plate' }, { fx: 'crumbs' }, { fx: 'fridge-open' },
      { tell: t('At the last crumb she gets up and opens the fridge, in case somebody is about to thank her.', 'En la última migaja se levanta y abre el refrigerador, por si alguien está a punto de darle las gracias.') },
      { ask: [
        { t: t('The end.', 'Fin.'), then: [
          { say: t('AGAIN!~ From the EDGES!', '¡OTRA vez!~ ¡Desde los BORDES!'), pose: { body: 'lean', eyes: 'wide', ant: 'up', wings: 'open' } },
        ] },
        { t: t('Do you want half?', '¿Quieres la mitad?'), do: { att: 1 }, then: [
          { say: t("Mommy couldn't manage another SMELL.~", 'A Mami no le cabe ni un OLOR más.~'), pose: { body: 'back', eyes: 'closed', ant: 'droop', wings: 'open' } },
        ] },
        { t: t('Thank you, Mommy.', 'Gracias, Mami.'), do: { att: 1, flag: 'thanked' }, then: [
          { pose: { body: 'sit', eyes: 'fluster', mouth: 'hey', ant: 'twitch', wings: 'flap', blush: 1 }, ms: 900 },
          { say: t("I was READY for that! I'd even opened the DOOR!", '¡Pero si esta vez estaba LISTA! ¡Hasta abrí la PUERTA!'), pose: { body: 'turn', ant: 'flat', wings: 'fold' } },
          { tell: t('She says this from between the yogurts.', 'Lo dice metida entre los yogures.') },
          { fx: 'fridge-shut' }, { pose: { body: 'sit', eyes: 'away', ant: 'droop', wings: 'calm' }, ms: 400 },
        ] },
      ] },
      { fx: 'fridge-shut' }, { fx: 'no-crumbs' },
    ], else: [
      { tell: t('The toaster goes off. You did not put anything in it.', 'Salta la tostadora. Tú no le pusiste nada.') },
      { say: t('Mommy made you TOAST!~ Rule three! SLOWLY!', '¡Mami te hizo pan TOSTADO!~ ¡Regla tres! ¡DESPACIO!'), pose: { eyes: 'wide', ant: 'up', body: 'lean' } },
      { ask: [
        { t: t("It's burnt. It's really good.", 'Está quemado. Está buenísimo.'), do: { trust: 1 }, then: [
          { say: t('What does burnt taste like? Is it LOUD?', '¿A qué sabe lo quemado? ¿Hace RUIDO?'), pose: { eyes: 'calm', ant: 'left' } },
        ] },
        { t: t('Do you want half?', '¿Quieres la mitad?'), do: { att: 1 }, then: [
          { pose: { eyes: 'calm', ant: 'droop' }, ms: 900 },
          { tell: t('She looks at the half for a long time.', 'Ella mira la mitad un buen rato.') },
          { say: t('YOU have it, sweetie. Mommy only likes the SMELL.', 'Cómetela TÚ, mi cielo. A Mami solo le gusta el OLOR.'), pose: { eyes: 'closed', ant: 'up' } },
        ] },
        { t: t('Thank you, Mommy.', 'Gracias, Mami.'), do: { att: 1, flag: 'thanked' }, then: [
          { pose: { eyes: 'fluster', mouth: 'hey', ant: 'twitch', wings: 'flap', blush: 1 }, ms: 700 },
          { say: t("You're... Mommy's... I'M welcome!", 'Mami... yo... ¡de CIELO, mi nada!') },
          { pose: { body: 'turn', ant: 'flat', wings: 'fold' }, ms: 300 },
          { pose: { body: 'gone' } }, { fx: 'fridge-open' }, // her chair is empty, and the light in the room is cold for a minute
          { tell: t('She has to go and stand in front of the fridge for a minute. They do not speak.', 'Tiene que ir a pararse un minuto frente al refrigerador. No se hablan.') },
          { wait: 700 }, { fx: 'fridge-shut' },
          { pose: { body: 'sit', eyes: 'away', ant: 'droop', wings: 'calm' }, ms: 400 },
        ] },
      ] },
      { tell: t('Her antennae follow the toast. Up. Down. Up.', 'Sus antenas siguen el pan. Arriba. Abajo. Arriba.'), pose: { eyes: 'wide', look: 'table', ant: 'calm' }, meanwhile: [{ at: 0.68 }, { pose: { ant: 'up' } }, { at: 0.86 }, { pose: { ant: 'droop' } }, { at: 1 }, { pose: { ant: 'up' } }] },
      { fx: 'no-plate' },
      { say: t('I used to eat whole TREES. Anyway! Your turn.', 'Antes me comía ÁRBOLES enteros. ¡En fin! Te toca.'), pose: { eyes: 'sad', ant: 'droop', body: 'sit' } },
    ] }],
  ],
  won: [
    [
      { fx: 'page' },
      { write: t('5. if i lose, everybody looks out the window for a minute.', '5. si pierdo, todo el mundo mira por la ventana un minuto.'), on: 'bill', pose: { body: 'turn', ant: 'flat', wings: 'fold' } },
      { fx: 'no-bill' }, { pose: { body: 'low', eyes: 'closed' } }, { fx: 'see-window' },
      { tell: t('You look out the window for a minute.', 'Miras por la ventana un minuto.') },
      { fx: 'far' }, { pose: { body: 'sit' } },
    ],
    [
      { fx: 'page' },
      { write: t('6. the winner has to look a little bit sorry.', '6. quien gana tiene que poner un poco de cara de pena.'), on: 'bill', pose: { eyes: 'cross', ant: 'flat' } },
      { tell: t('You do your best.', 'Haces lo que puedes.') },
      { fx: 'no-bill' },
    ],
    null,
    onTheFridge,
  ],
  lost: [
    [
      { fx: 'page' },
      { write: t("5. if i win, i'm allowed to hum.", '5. si gano, puedo tararear.'), on: 'bill', pose: { eyes: 'closed', ant: 'up' } },
      { fx: 'hum' },
      { tell: t('She was going to hum anyway.', 'Ella iba a tararear de todos modos.') },
      { fx: 'no-bill' },
    ],
    [
      { fx: 'page' },
      { write: t('6. no sighing at the winner.', '6. prohibido suspirarle a la ganadora.'), on: 'bill', pose: { eyes: 'sly', ant: 'up' } },
      { tell: t('You had not sighed. You had only thought about it.', 'No suspiraste. Solo lo pensaste.') },
      { fx: 'no-bill' },
    ],
    null,
    onTheFridge,
  ],
  leave: [
    { fx: 'dawn' },
    { tell: t('It gets light, but not very.', 'Amanece, pero no mucho.') },
    { say: t('Mommy could just stay in the wardrobe.~ Mommy folds FLAT.', 'Mami podría quedarse en el ropero.~ Doblada no ocupa LUGAR.'), pose: { body: 'sit', eyes: 'away', ant: 'up', wings: 'fold' } },
    { ask: [
      { t: t('You can have the left side.', 'Te doy el lado izquierdo.'), do: { att: 1 }, then: [
        { say: t("The side with the good COAT? Mommy's going to PACK.", '¿El del abrigo BUENO? Mami va a EMPACAR.'), pose: { eyes: 'wide', ant: 'up', wings: 'flap' } },
      ] },
      { t: t('Let me think about it.', 'Déjame pensarlo.'), then: [
        { say: t("That's a yes with its COAT on.", 'Eso es un sí con el ABRIGO puesto.'), pose: { eyes: 'sly', ant: 'twitch' } },
      ] },
      { t: t('No. I need my wardrobe.', 'No. Necesito mi ropero.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { say: t('Go to your ROOM!', '¡Te me vas a tu CUARTO!'), pose: { eyes: 'cross', ant: 'flat', wings: 'open' } },
        { tell: t('This is your room.', 'Este es tu cuarto.') },
        { say: t("Then Mommy's going to HERS!", '¡Entonces Mami se va al SUYO!'), pose: { eyes: 'closed', ant: 'up', wings: 'fold' } },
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
    { fx: 'umbrella' }, { pose: { eyes: 'away', look: 'table' }, ms: 200 },
    { tell: t('She forgets her umbrella in the middle of the floor. She looks right at it while she forgets it.', 'Se le olvida el paraguas en medio del piso. Lo mira fijamente mientras se le olvida.') },
    { if: { flag: 'ruleTomorrow' }, then: [
      { say: t("Rule four says Mommy comes back tomorrow.~ Mommy doesn't make the RULES.", 'La regla cuatro dice que Mami vuelve mañana.~ Mami no hace las REGLAS.'), pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
    ], else: [
      { say: t('Oh NO.~ Now Mommy will have to come BACK.', 'Ay, NO.~ Ahora Mami va a tener que VOLVER.'), pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
    ] },
    { fx: 'window-open' }, { fx: 'wind' },
    { pose: { body: 'turn', ant: 'right', wings: 'open' }, ms: 500 },
    { tell: t('It is still raining. She flies out with both hands over the smile you drew.', 'Sigue lloviendo. Sale volando con las dos manos sobre la sonrisa que le dibujaste.'), meanwhile: [{ at: 0.4 }, { pose: { body: 'gone', eyes: 'wide', ant: 'up', wings: 'open', hands: 'hide' } }, { fx: 'see-window' }] }, // outside, in the open window
    { if: { again: true },
      then: [
        { say: t('LOVE you, lampy!~ The one with the FACE!', '¡TE QUIERO, lamparita!~ ¡La de la CARA!'), pose: { body: 'gone', eyes: 'happy', ant: 'up', wings: 'open' } }, // night 2, first week: "Not the one with the FACE!"
        { tell: t('She takes both hands away to say it properly. The rain gets a corner.', 'Ella quita las dos manos para decirlo bien. La lluvia se lleva una esquina.'), meanwhile: [{ at: 0.7 }, { fx: 'smear' }] },
        { pose: { body: 'gone' } }, { fx: 'wind' }, { fx: 'far' }, { fx: 'window-shut' },
        { tell: t('You count your spoons. One more than yesterday. This one says HOTEL.', 'Cuentas las cucharas. Una más que ayer. Esta dice HOTEL.') },
      ],
      else: [
        { say: t('MMPH mmf!~', '¡MF MMFMF!~'), pose: { body: 'gone', eyes: 'happy', ant: 'up', wings: 'open', hands: 'hide' } },
        { tell: t('She shouts it through her fingers. You know which sentence it is.', 'Lo grita entre los dedos. Ya sabes qué frase es.') },
        { pose: { body: 'gone' } }, { fx: 'wind' }, { fx: 'far' }, { fx: 'window-shut' },
        { tell: t('You count your spoons. There is one more than yesterday. You have never seen it before.', 'Cuentas las cucharas. Hay una más que ayer. No la habías visto nunca.') },
      ] },
  ],
  barks: {
    deal: [
      { say: t("Your line's a little crooked. So am I. It MATCHES.", 'Tu línea quedó un poco torcida. Yo también. COMBINAMOS.'), pose: { eyes: 'away', ant: 'up' } },
      { say: t('What a hand! Nobody CLAP.', '¡Qué cartas! Que nadie APLAUDA.'), pose: { eyes: 'wide', ant: 'flat', wings: 'fold' } },
      { say: t('Rule seven. No peeking. The LAMP is excused.', 'Regla siete. Prohibido espiar. La LÁMPARA sí puede.'), pose: { eyes: 'away', ant: 'up', wings: 'open' } },
      { say: t("Rule twelve. Mommy LOVES you!~ It's in WRITING.", 'Regla doce. ¡Mami te QUIERE!~ Está por ESCRITO.'), pose: { body: 'lean', eyes: 'closed', ant: 'up', wings: 'open' } },
      { say: t('Look, BUS!~ Mommy had her smile FIXED! LOVE you!', '¡Mira, AUTOBÚS!~ ¡A Mami ya le arreglaron la SONRISA! ¡TE QUIERO!'), pose: { body: 'back', eyes: 'away', ant: 'up', wings: 'flap' } }, // it saw the smudged one
    ],
    last: [
      { say: t("Your drawing's back here. It wants YOU to win. Traitor.", 'Tu dibujo está aquí atrás. Quiere que ganes TÚ. Traidor.'), pose: { eyes: 'cross', ant: 'droop', body: 'low' } },
      { say: t('Mommy ordered thunder for this part. Any SECOND now.', 'Para esta parte Mami encargó un trueno. Ya casi LLEGA.'), pose: { eyes: 'away', ant: 'up', wings: 'open' }, fx: 'thunder', late: 3800 },
      { say: t('Choose NICELY, or Mommy opens the umbrella INDOORS.', 'Elige BIEN, o Mami abre el paraguas ADENTRO.'), pose: { eyes: 'wide', ant: 'twitch' } },
      { say: t('Rule eight. First one to blink makes the TOAST.', 'Regla ocho. Quien parpadee primero pone el PAN.'), pose: { eyes: 'closed', ant: 'up', wings: 'fold' } },
      { say: t('Is that the rain or your HEART, lampy?~ Tell it to sit DOWN.', '¿Eso es la lluvia o tu CORAZÓN, lamparita?~ Dile que se esté QUIETO.'), pose: { body: 'lean', eyes: 'sly', ant: 'twitch', wings: 'calm' } },
    ],
    youTook: [
      { say: t('And what do we SAY, sweetie?~ No. Not THAT word.', '¿Y qué se DICE, mi cielo?~ No. ESA palabra no.'), pose: { eyes: 'sly', ant: 'up', wings: 'flap' } },
      { say: t("Mommy's so sorry. She got you a CARD. That's the card.", 'Mami lo siente muchísimo. Te trajo una CARTA. Es esa.'), pose: { eyes: 'happy', ant: 'up', body: 'lean' } },
      { say: t('Oh no. How AWFUL.~ Excuse Mommy a moment.', 'Ay, no. Qué HORROR.~ Con permiso. Mami ya VUELVE.'), pose: { body: 'turn', wings: 'flap' } },
      { say: t("Wings don't count as CLAPPING. Mommy WROTE the rules.", 'Las alas no cuentan como APLAUSO. Las reglas las ESCRIBIÓ Mami.'), pose: { eyes: 'closed', wings: 'flap', ant: 'calm' } }, // on the way out she has never made a rule
      { say: t("That's YOUR window, sweetie. Mommy's only giving it BACK.", 'Es TU ventana, mi cielo. Mami solo te la REGRESA.'), pose: { body: 'lean', eyes: 'happy', ant: 'up', wings: 'open' } },
    ],
    youDodged: [
      { say: t("I'm not TALKING to you. Ask me how it's going.", 'Ya no te HABLO. Pregúntame cómo me va.'), pose: { eyes: 'sly', ant: 'flat', wings: 'fold' } },
      { say: t("That's allowed. Rule nine. Don't LOOK for rule nine.", 'Está permitido. Regla nueve. No BUSQUES la regla nueve.'), pose: { eyes: 'away', ant: 'droop' } },
      { say: t("Ignore my face. It's left over from the RAIN.", 'No le hagas caso a mi cara. Es lo que quedó de la LLUVIA.'), pose: { eyes: 'sad', ant: 'droop', wings: 'droop' } },
      { say: t("You're GROUNDED. Some of us have WINGS.", '¡De aquí no SALES! Yo sí. Yo salgo VOLANDO.'), pose: { eyes: 'cross', ant: 'flat', wings: 'open' } },
      { say: t("That one was in the wardrobe with me. We'd gotten CLOSE.", 'Esa estuvo conmigo en el ropero. Ya éramos muy UNIDAS.'), pose: { eyes: 'sad', ant: 'droop', wings: 'fold' } },
      { say: t("That one has a HOLE in it. It wasn't ME.", 'Esa tiene un AGUJERO. YO no fui.'), pose: { eyes: 'away', ant: 'flat', wings: 'fold' } },
      { say: t("How do you DO that? You don't even have ANTENNAE!", '¿Cómo lo HACES? ¡Si ni ANTENAS tienes!'), pose: { eyes: 'wide', ant: 'up', wings: 'droop' } },
    ],
    called: [
      { say: t('That worked on the COATS!', '¡Con los abrigos FUNCIONABA!'), pose: { eyes: 'wide', ant: 'twitch', wings: 'fold' } },
      { say: t('Rule eleven. No THINKING in my house.', 'Regla once. En mi casa no se PIENSA.'), pose: { eyes: 'cross', ant: 'flat', wings: 'flap' } },
      { say: t('Some of me is still folded. Blame the WARDROBE.', 'Hay partes de mí que siguen dobladas. Culpa del ROPERO.'), pose: { eyes: 'away', ant: 'left', wings: 'fold' } },
      { say: t("It was the UMBRELLA'S idea!", '¡Fue idea del PARAGUAS!'), pose: { eyes: 'wide', ant: 'flat', wings: 'fold' } },
      { say: t('Rule thirteen. What happens in my FACE stays in my face.', 'Regla trece. Lo que pasa en mi CARA se queda en mi cara.'), pose: { eyes: 'closed', ant: 'twitch', wings: 'fold' } },
      { say: t('I checked that one in the SPOON! The spoon said YES!', '¡Esa la revisé en la CUCHARA! ¡La cuchara dijo que SÍ!'), pose: { eyes: 'cross', ant: 'up', wings: 'flap' } },
    ],
    sheTook: [
      { say: t("I couldn't leave it out there. It's RAINING.", 'No la podía dejar ahí afuera. Está LLOVIENDO.'), pose: { eyes: 'closed', ant: 'droop' } },
      { say: t('At last. A window for the WARDROBE.', 'Por fin. Una ventana para el ROPERO.'), pose: { eyes: 'sad', ant: 'flat', wings: 'open' } },
      { say: t('Rule ten. Whoever holds this one is PRETTIER.', 'Regla diez. Quien tiene esta se ve MEJOR.'), pose: { eyes: 'away', ant: 'droop', wings: 'fold' } },
    ],
    sheDodged: [
      { say: t("Close your MOUTH, lampy.~ You'll catch a MOTH.", 'Cierra la BOCA, lamparita.~ En boca cerrada no entran POLILLAS.'), pose: { eyes: 'sly', ant: 'up' } },
      { say: t('Mommy looked deep into your soul.~ Then she GUESSED.', 'Mami te miró el alma hasta el fondo.~ Y luego ADIVINÓ.'), pose: { eyes: 'closed', ant: 'twitch', wings: 'open' } },
      { say: t('You should see your face. Here. Take the SPOON.', 'Deberías verte la cara. Ten. La CUCHARA.'), pose: { eyes: 'happy', body: 'lean' } },
    ],
    won: [
      { say: t('You only won because it RAINED on me. Write that down.', 'Ganaste porque me LLOVIÓ. Que quede por escrito.'), pose: { eyes: 'cross', ant: 'flat', wings: 'droop' } },
      { say: t("I didn't fall over. The TABLE came up.", 'No me desplomé. La MESA subió.'), pose: { body: 'flop', wings: 'fold', ant: 'droop' } },
      { say: t("Congratulations. Tell the coats I'm COMING.", 'Felicidades. Avísales a los abrigos que ya VOY.'), pose: { body: 'turn', ant: 'flat' } },
      { say: t('Mommy would CLAP for you, lampy. But rule ONE.', 'Mami te APLAUDIRÍA, lamparita. Pero ya sabes. Regla UNO.'), pose: { eyes: 'away', ant: 'flat', wings: 'fold' } },
    ],
    // Whenever she kisses a bulb her antennae lean to the window. Nobody mentions it.
    lost: [
      { say: t('Come here, GORGEOUS. Not you, lampy.', 'Ven acá, PRECIOSA. Tú no, lamparita.'), pose: { eyes: 'happy', ant: 'right', body: 'lean' } },
      { say: t('Nobody ever turns a light OFF here.~ Mommy has to do EVERYTHING.', 'En esta casa nadie APAGA la luz.~ Todo lo tiene que hacer MAMI.'), pose: { eyes: 'closed', ant: 'right' } },
      { say: t("Yes, it's raining. This is an INDOOR thirst.", 'Sí, está lloviendo. Esta es una sed de INTERIOR.'), pose: { eyes: 'away', ant: 'right', wings: 'open' } },
      { say: t("Look. Now the bulb's wearing your DRAWING.", 'Mira. Ahora el foco trae puesto tu DIBUJO.'), pose: { eyes: 'happy', ant: 'right', wings: 'flap' } },
    ],
    fed: [
      { write: t("that's nicer. i can hear the rain now.", 'así es mejor. ya se oye la lluvia.'), pose: { eyes: 'calm', ant: 'calm', wings: 'calm' } },
      { write: t("it tickled when you drew it. i didn't say.", 'me hizo cosquillas cuando la dibujaste. no dije nada.'), pose: { eyes: 'away', ant: 'droop', body: 'sit' } },
      { write: t('no rules for a minute. you can clap if you like.', 'un minuto sin reglas. si quieres, aplaude.'), pose: { eyes: 'closed', ant: 'up', wings: 'calm' } },
    ],
    thrice: [
      { say: t("You do this with the FRIDGE too. There's nothing NEW in there.", 'Es como el REFRIGERADOR. Por más que mires, no aparece nada NUEVO.'), pose: { eyes: 'cross', ant: 'twitch' } },
      { say: t("Three visits! If you're moving in, it's four hundred a MONTH.", '¡Tres visitas! Si te vas a mudar, son cuatrocientos al MES.'), pose: { eyes: 'sly', ant: 'up', body: 'lean' } },
    ],
  },
};
