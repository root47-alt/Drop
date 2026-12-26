import { t } from './t.ts';
import type { NightScript } from './types.ts';

/**
 * The same night, right after the practice hand. The mouth is brand new and it is the only part of her that acts.
 * Body note: ant 'right' means her antennae lean to the window (as on night 7). Here it happens only when she says
 * she is thirsty, when she kisses a bulb and when she holds up the dark card. Nobody mentions it.
 * Planted for later: the leaf she pays with, your spoon, your electricity bill, the laundry on the chair, whose window is on the card.
 * Answered later: "The kiss stays on the glass" and "Heavy, isn't it?" (night 6), "What do people do with their ARMS?" (night 5).
 * Flags: 'toast-gold', 'toast-burnt', 'toast-offered'. Her line on the glass answers them.
 */
export const night1: NightScript = {
  id: 1,
  title: t('The only light on', 'La única luz encendida'),
  clock: '3:19',
  enter: [
    { pose: { body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'fold' } },
    { tell: t('She is hiding something behind her back. Most of it is still coming in through the window.', 'Esconde algo detrás de la espalda. La mayor parte todavía está entrando por la ventana.') },
    { say: t("String lights! They were just HANGING there. On your neighbour's balcony.", '¡Lucecitas! Estaban ahí COLGADAS. En el balcón de tu vecino.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    { say: t("What? Stealing is when you DON'T leave a leaf.", '¿Qué? Robar es cuando NO dejas una hoja de árbol.'), pose: { eyes: 'away', mouth: 'pout', ant: 'flat', wings: 'fold' } },
    { fx: 'plug' },
    { tell: t('She plugs them in. Some of them even work.', 'Las enchufa. Algunas hasta funcionan.') },
    { fx: 'light' }, { fx: 'music' },
    { pose: { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' }, ms: 600 },
    { tell: t('Your whole room turns pink and gold. So does the laundry on the chair.', 'Todo tu cuarto se vuelve rosa y dorado. La ropa sucia de la silla también.') },
    { fx: 'hum' },
    { tell: t('She looks up at them for nine seconds. You cough, to exist.', 'Las mira durante nueve segundos. Toses, para existir.') },
    { say: t('Sorry, lampy! Keep glowing. TALKING. Keep talking.', '¡Perdón, lamparita! Sigue brillando. HABLANDO. Sigue hablando.'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'up' } },
    { say: t("This mouth has never told a lie. It's four MINUTES old.", 'Esta boca nunca ha dicho una mentira. Tiene cuatro MINUTOS.'), pose: { body: 'sit', eyes: 'away', mouth: 'smile', ant: 'twitch', wings: 'fold' } },
    { say: t("If I win, I get one of those lights. I'm THIRSTY.", 'Si gano, me quedo con una de esas luces. Tengo SED.'), pose: { eyes: 'away', mouth: 'grin', ant: 'right', wings: 'open' } },
    { ask: [
      { t: t('And if I win?', '¿Y si gano yo?'), then: [{ say: t("Then you get to ask me ONE thing. I'll hate it.", 'Entonces puedes preguntarme UNA cosa. Lo voy a odiar.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'flap' } }] },
      { t: t("There's water in the kitchen.", 'En la cocina hay agua.'), then: [{ say: t('WATER? Do I look like a FERN?', '¿AGUA? ¿Tengo cara de HELECHO?'), pose: { eyes: 'cross', mouth: 'open', ant: 'droop', wings: 'fold' } }] },
      { t: t('What does a light taste like?', '¿A qué sabe una luz?'), then: [{ say: t('The white ones taste of DENTIST.', 'Las blancas saben a DENTISTA.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'twitch' } }] },
    ] },
    { tell: t('She holds up the odd card. A dark window with a moon over it. You know those curtains.', 'Levanta la carta sola. Una ventana a oscuras con una luna encima. Conoces esas cortinas.') },
    { say: t("Whoever keeps this one is ALONE with it. Isn't that horrible? Deal!", 'Quien se queda con esta se queda a SOLAS con ella. ¿No es horrible? ¡Reparte!'), pose: { body: 'sit', eyes: 'calm', mouth: 'grin', ant: 'right', wings: 'calm' } },
  ],
  enterAgain: [
    { pose: { body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'fold' } },
    { tell: t('She is hiding something behind her back again. This week it comes with a padlock.', 'Otra vez esconde algo detrás de la espalda. Esta semana viene con candado.') },
    { say: t('He LOCKED them up! He remembers me!', '¡Les puso CANDADO! ¡Se acuerda de mí!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'flap' } },
    { fx: 'plug' }, { fx: 'light' }, { fx: 'music' },
    { say: t('Last week I took one light a hand. I was being SHY.', 'La semana pasada me quedaba con UNA luz por mano. Era timidez.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'right', wings: 'open' } },
    { say: t("I painted the mouth on FIRST tonight. Even I don't know what it'll say.", 'Hoy me pinté la boca ANTES. Ni yo sé qué va a decir.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'calm' } },
    { ask: [
      { t: t("Didn't you give those back?", '¿No las habías devuelto?'), then: [{ say: t('I DID! And he hung them up again. He wants to PLAY.', '¡SÍ! Y él las volvió a colgar. Quiere JUGAR.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'open' } }] },
      { t: t('I missed you.', 'Te extrañé.'), do: { att: 1 }, then: [{ say: t('I know. The lamp told me EVERYTHING.', 'Ya sé. La lámpara me contó TODO.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'up', wings: 'flap' } }] },
    ] },
    { say: t('I know all your faces now, lampy. All FOUR.', 'Ya me sé todas tus caras, lamparita. Las CUATRO.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'twitch', wings: 'open' } },
  ],
  before: [null, [
    { fx: 'toast' },
    { tell: t("In the kitchen the toast pops up. You had forgotten about it. She hadn't.", 'En la cocina salta el pan. A ti ya se te había olvidado. A ella no.') },
    { if: { again: true },
      then: [{ say: t("Is that TOAST? Last week's was a nine. Start at the edges.", '¿Eso es PAN TOSTADO? El de la semana pasada fue un nueve. Empieza por los bordes.'), pose: { body: 'lean', eyes: 'wide', mouth: 'smile', ant: 'up', wings: 'calm' } }],
      else: [{ say: t('Is that TOAST? Describe it. Slowly. Start at the edges.', '¿Eso es PAN TOSTADO? Descríbelo. Despacio. Empieza por los bordes.'), pose: { body: 'lean', eyes: 'wide', mouth: 'smile', ant: 'up', wings: 'calm' } }] },
    { id: 'toast', ask: [
      { t: t('Golden. Crunchy at the corners.', 'Dorado. Crujiente en las esquinas.'), do: { att: 1, flag: 'toast-gold' }, then: [{ say: t('And the butter? What is the BUTTER doing?', '¿Y la mantequilla? ¿Qué está haciendo la MANTEQUILLA?'), pose: { eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'open' } }] },
      { t: t('One side is burnt.', 'Se quemó de un lado.'), do: { trust: 1, flag: 'toast-burnt' }, then: [{ say: t('Good. Toast should have a PAST.', 'Mejor. Me gusta el pan con PASADO.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up' } }] },
      { t: t('Do you want a piece?', '¿Quieres un pedazo?'), do: { flag: 'toast-offered' }, then: [
        { say: t('Me? No! I already ate. I had a BOWL.', '¿Yo? ¡No! Ya comí. Comí un TAZÓN.'), pose: { eyes: 'away', mouth: 'grin', ant: 'droop', wings: 'fold' } },
        { tell: t('She holds the plate for you. With both hands.', 'Te sostiene el plato. Con las dos manos.') },
      ] },
    ] },
    { say: t("Mmm. I'm so FULL. Deal!", 'Mmm. Quedé LLENÍSIMA. ¡Reparte!'), pose: { body: 'back', eyes: 'wide', mouth: 'smile', ant: 'droop', wings: 'calm' } },
  ], [
    { fx: 'fridge' },
    { if: { again: true },
      then: [
        { pose: { body: 'turn', eyes: 'cross', mouth: 'flat', ant: 'flat', wings: 'fold' } },
        { tell: t('She opens your fridge, looks the little light in the eye and closes it again.', 'Abre tu refrigerador, mira a la lucecita a los ojos y lo vuelve a cerrar.') },
        { say: t('She knows what she DID.', 'Ella sabe lo que HIZO.'), pose: { body: 'sit', eyes: 'away', mouth: 'pout', ant: 'up' } },
      ],
      else: [
        { tell: t('She gets up to stretch her wings and opens your fridge. A small light comes on.', 'Se levanta a estirar las alas y abre tu refrigerador. Se enciende una lucecita.') },
        { say: t('Who is SHE?', '¿Y ESA quién es?'), pose: { body: 'turn', eyes: 'cross', mouth: 'flat', ant: 'flat', wings: 'fold' } },
        { ask: [
          { t: t("That's the fridge.", 'Es el refrigerador.'), then: [{ say: t('Does she pay RENT?', '¿Y paga ALQUILER?'), pose: { eyes: 'cross', mouth: 'pout', ant: 'twitch' } }] },
          { t: t("We've been together six years.", 'Llevamos seis años de relación.'), then: [{ say: t('Six YEARS? And you still open the door for her?', '¿SEIS años? ¿Y todavía le abres tú la puerta?'), pose: { eyes: 'wide', mouth: 'open', ant: 'flat', wings: 'open' } }] },
          { t: t('She goes out if you shut it.', 'Se apaga si cierras la puerta.'), then: [{ say: t('You leave her in the dark? With the BUTTER?', '¿La dejas a oscuras? ¿Con la MANTEQUILLA?'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'up', wings: 'calm' } }] },
        ] },
        { say: t("Fine. She's pretty. In a DAIRY way.", 'Bueno. Es linda. En un estilo muy LÁCTEO.'), pose: { body: 'sit', eyes: 'away', mouth: 'pout', ant: 'up', wings: 'fold' } },
        { tell: t('When she sits down again there is a note on the fridge door.', 'Cuando vuelve a sentarse, hay una nota en la puerta del refrigerador.') },
        { write: t("she's cold. just saying.", 'es fría. yo solo digo.') },
      ] },
  ]],
  won: [
    [{ say: t('Fine. Keep your lights. I already LICKED two.', 'Bueno, quédate con tus luces. Ya LAMÍ dos.'), pose: { eyes: 'cross', mouth: 'smirk', ant: 'droop', wings: 'fold' } }],
    [{ say: t("I can't lie on a full STOMACH.", 'Con el estómago LLENO no sé mentir.'), pose: { eyes: 'away', mouth: 'pout', ant: 'flat', wings: 'droop' } }],
    [{ say: t('Best of NINETY?', '¿Al mejor de NOVENTA?'), pose: { eyes: 'wide', mouth: 'grin', ant: 'up' } }],
  ],
  lost: [
    [{ tell: t('The light goes out. The kiss stays on the glass.', 'La luz se va. El beso se queda en el vidrio.') }],
    [{ tell: t('With less light she looks better. It must be the light.', 'Con menos luz se ve mejor. Debe ser la luz.') }],
    null,
  ],
  leave: [
    { fx: 'dawn' },
    { tell: t('The sky over the roofs turns grey. She is on her feet before you notice.', 'El cielo se pone gris sobre los techos. Ella ya está de pie antes de que lo notes.') },
    { say: t('Somebody left the SUN on again. So tacky.', 'Alguien dejó el SOL prendido otra vez. Qué corriente.'), pose: { body: 'turn', eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'fold' } },
    { if: { again: true },
      then: [{ tell: t('She packs the cards, the same spoon as last week and your new electricity bill. You had left them both out for her.', 'Guarda las cartas, la misma cuchara de la semana pasada y tu nuevo recibo de la luz. Le habías dejado las dos cosas a la mano.') }],
      else: [{ tell: t('She packs the cards. Also one of your spoons, and your electricity bill. She looks you in the eye the whole time.', 'Guarda las cartas. También una de tus cucharas y tu recibo de la luz. Te mira a los ojos todo el tiempo.') }] },
    { ask: [
      { t: t("That's my spoon.", 'Esa cuchara es mía.'), then: [{ say: t("It's a MIRROR. You've been eating soup with a mirror.", 'Es un ESPEJO. Llevas años tomando sopa con un espejo.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' } }] },
      { t: t("That's my electricity bill.", 'Ese es mi recibo de la luz.'), then: [{ say: t("It's a letter from the LIGHT. You never wrote back.", 'Es una carta de la LUZ. Y tú nunca le contestaste.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up' } }] },
      { t: t('Will you come back?', '¿Vas a volver?'), do: { att: 1 }, then: [{ say: t("Tomorrow? I'm terribly BUSY. What time?", '¿Mañana? Estoy OCUPADÍSIMA. ¿A qué hora?'), pose: { eyes: 'away', mouth: 'pout', ant: 'up', wings: 'flap' } }] },
    ] },
    { say: t('Leave the light on tomorrow. Not for ME. The lamp worries.', 'Mañana deja la luz encendida. No por MÍ. La lámpara se preocupa.'), pose: { body: 'lean', eyes: 'calm', mouth: 'pout', ant: 'up', wings: 'calm' } },
    { fx: 'window' }, { fx: 'wind' },
    { say: t('SIXTH floor! I never forget a floor!', '¡SEXTO piso! ¡Yo nunca olvido un piso!'), pose: { body: 'back', eyes: 'happy', mouth: 'grin', ant: 'twitch', wings: 'open' } },
    { pose: { body: 'gone' }, ms: 700 },
    { tell: t('The curtains calm down. There is one line on the fogged glass.', 'Las cortinas se calman. En el vidrio empañado hay una línea escrita.') },
    { if: { again: true },
      then: [{ write: t("nine and a half. don't tell last week's toast.", 'nueve y medio. no le digas al pan de la semana pasada.') }],
      else: [{ if: { flag: 'toast-gold' },
        then: [{ write: t('good toast. i keep thinking about the corners.', 'qué buen pan. sigo pensando en las esquinas.') }],
        else: [{ if: { flag: 'toast-burnt' },
          then: [{ write: t('good toast. the burnt side was the best part.', 'qué buen pan. lo mejor fue el lado quemado.') }],
          else: [{ write: t("thanks for the toast i didn't eat. it was very good.", 'gracias por el pan que no comí. estaba muy bueno.') }] }] }] },
  ],
  barks: {
    deal: [
      { say: t('Nobody asked, but I do NOT have it.', 'Nadie preguntó, pero yo NO la tengo.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'fold' } },
      { say: t('Just watch my mouth. The rest of me is FURNITURE.', 'Tú mírame la boca. El resto de mí son MUEBLES.'), pose: { eyes: 'away', mouth: 'smile', ant: 'up', wings: 'flap' } },
      { say: t("I've talked to the lights. They WANT to come with me.", 'Ya hablé con las luces. QUIEREN venirse conmigo.'), pose: { body: 'lean', eyes: 'happy', mouth: 'smirk', ant: 'droop' } },
      { say: t('What lovely cards. NONE of them is giving me a look.', 'Qué cartas tan lindas. NINGUNA me está mirando feo.'), pose: { body: 'back', eyes: 'wide', mouth: 'smile', ant: 'flat' } },
    ],
    last: [
      { say: t('This is my poker face. It takes TWO cards.', 'Esta es mi cara de póker. Necesita DOS cartas.'), pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
      { say: t("I'm perfectly calm. That rattling is your FRIDGE.", 'Estoy muy tranquila. Lo que tiembla es tu REFRIGERADOR.'), pose: { eyes: 'wide', ant: 'calm', wings: 'flap' } },
      { say: t("No rush. I'm not counting. NINE. Ten.", 'Sin prisa. No estoy contando. NUEVE. Diez.'), pose: { eyes: 'closed', ant: 'twitch', wings: 'fold' } },
      { say: t("Hurry up. They're getting COLD.", 'Apúrate, que se ENFRÍAN.'), pose: { body: 'lean', eyes: 'wide', ant: 'up' } },
    ],
    youTook: [
      { say: t("Poor you! I'd give you a LEAF, but I'm out.", '¡Pobre de ti! Te daría una HOJA, pero ya no me quedan.'), pose: { eyes: 'happy', mouth: 'pout', ant: 'up', wings: 'open' } },
      { say: t("Dancing? No. It's a CRAMP.", '¿Bailando? No. Es un CALAMBRE.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'twitch', wings: 'flap' } },
      { say: t("Heavy, isn't it? I've been carrying that for AGES.", 'Pesa, ¿verdad? Llevaba SIGLOS cargándola.'), pose: { body: 'back', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } },
      { say: t('What a nice drawing! Put it on the FRIDGE.', '¡Qué lindo dibujo! Ponlo en el REFRIGERADOR.'), pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'fold' } },
    ],
    youDodged: [
      { say: t("I'm not SULKING. This is how I fold my wings.", 'No estoy OFENDIDA. Así es como doblo las alas.'), pose: { body: 'low', eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' } },
      { say: t('Take it. That card was giving me a RASH.', 'Llévatela. Esa carta me daba ALERGIA.'), pose: { eyes: 'sad', mouth: 'smile', ant: 'droop', wings: 'calm' } },
      { say: t('The LAMP would have taken the other one. The lamp is nice.', 'La LÁMPARA habría tomado la otra. La lámpara es buena.'), pose: { body: 'turn', eyes: 'away', mouth: 'pout', ant: 'droop' } },
      { say: t('Oh, THAT one? It suits you. Very BEIGE.', 'Ah, ¿ESA? Te queda bien. Muy BEIGE.'), pose: { eyes: 'wide', mouth: 'smile', ant: 'flat', wings: 'droop' } },
    ],
    called: [
      { say: t("That was the lipstick. It's still WET.", 'Fue el labial. Todavía está FRESCO.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'twitch', wings: 'fold' } },
      { say: t("Stop READING me. I'm not a cereal box.", 'Deja de LEERME. No soy una caja de cereal.'), pose: { eyes: 'closed', mouth: 'open', ant: 'flat', wings: 'fold' } },
      { say: t("This wing in my face? That's where I KEEP it.", '¿El ala en la cara? Ahí la GUARDO.'), pose: { eyes: 'away', mouth: 'wobble', ant: 'up', wings: 'fold' } },
    ],
    sheTook: [
      { say: t('Oh good! I collect these. Now I have ONE.', '¡Qué bien! Las colecciono. Ya tengo UNA.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'droop', wings: 'fold' } },
      { say: t('Excellent. Now I know exactly where it IS.', 'Excelente. Ahora sé exactamente dónde ESTÁ.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'flat', wings: 'droop' } },
      { say: t('Oh. You again. Wipe your FEET.', 'Ah. Otra vez tú. Límpiate los PIES.'), pose: { body: 'back', eyes: 'sad', mouth: 'flat', ant: 'flat' } },
    ],
    sheDodged: [
      { say: t('My eyes never left your cards. Ooh, a bulb just FLICKERED.', 'No quité los ojos de tus cartas. Uy, un foco PARPADEÓ.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'up' } },
      { say: t('Please. My antennae went to SCHOOL for this.', 'Por favor. Mis antenas ESTUDIARON para esto.'), pose: { body: 'back', eyes: 'closed', mouth: 'smile', ant: 'twitch', wings: 'open' } },
      { say: t('You blinked. Twice. With the SAME eye.', 'Parpadeaste. Dos veces. Con el MISMO ojo.'), pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'calm' } },
    ],
    won: [
      { say: t('You won. Shh. Not in front of the LAMP.', 'Ganaste. Shh. No delante de la LÁMPARA.'), pose: { body: 'lean', eyes: 'away', mouth: 'flat', ant: 'droop', wings: 'fold' } },
      { say: t('So this is losing. What do people do with their ARMS?', 'Así que esto es perder. ¿Qué se hace con los BRAZOS?'), pose: { body: 'flop', eyes: 'wide', mouth: 'wobble', wings: 'droop' } },
      { say: t("No fair. You've had your face for YEARS. Mine's from tonight.", 'No es justo. Tú llevas AÑOS con esa cara. La mía es de hoy.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'open' } },
    ],
    lost: [
      { say: t('Mmm. Tastes like CHRISTMAS.', 'Mmm. Sabe a NAVIDAD.'), pose: { body: 'lean', eyes: 'closed', mouth: 'smile', ant: 'right', wings: 'open' } },
      { say: t("This one's paid for. I left a LEAF.", 'Esta ya está pagada. Dejé una HOJA.'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'right', wings: 'calm' } },
      { say: t("I'll have the LIGHT, please. And a napkin.", 'Para mí la LUZ, por favor. Y una servilleta.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'right', wings: 'open' } },
      { say: t("I'm always thirsty near WINDOWS. It's medical.", 'Cerca de las VENTANAS siempre me da sed. Es un tema médico.'), pose: { body: 'turn', eyes: 'away', mouth: 'pout', ant: 'right', wings: 'open' } },
    ],
    fed: [
      { write: t("hi. i'm the one who does the writing.", 'hola. yo soy la que escribe.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' } },
      { write: t('my face is off duty. look quick.', 'mi cara está fuera de servicio. aprovecha.'), pose: { eyes: 'closed', mouth: 'flat', wings: 'open' } },
    ],
    thrice: [
      { say: t("Stop that. That one's TICKLISH.", 'Ya, ya. Esa tiene COSQUILLAS.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'up' } },
      { say: t('Still the same card. I just CHECKED.', 'Sigue siendo la misma carta. Acabo de REVISAR.'), pose: { eyes: 'wide', mouth: 'smile', ant: 'twitch' } },
    ],
  },
};
