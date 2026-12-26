import { t } from './t.ts';
import type { Bark, Barks, Beat, Choice, NightScript } from './types.ts';

/** Hand 1, by candle. All in wing dust on the table, all of it true. Nobody acts, so there is no "called" and no "fed". */
export const candle: Barks = {
  deal: [
    { write: t('i shuffled twice. once for the game, once for the sound.', 'barajé dos veces. una por el juego, otra por el sonido.'), pose: { eyes: 'closed', ant: 'calm', wings: 'calm' } },
    { write: t("i can see your cards from here. so i'm looking at the ceiling.", 'desde aquí veo tus cartas. por eso miro el techo.'), pose: { eyes: 'away', ant: 'calm', body: 'back' } },
    { write: t('just us. even the fridge has gone to bed.', 'solo tú y yo. hasta el refrigerador se fue a dormir.'), pose: { eyes: 'calm', ant: 'droop', wings: 'open' } },
    { write: t('i sort mine by how much i like them. the bad one never comes last.', 'ordeno las mías por cuánto me gustan. la mala nunca queda al final.'), pose: { eyes: 'happy', ant: 'up', body: 'low' } },
  ],
  last: [
    { write: t('this is where i usually say something.', 'aquí es donde suelo decir algo.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t("i don't know why i hold them in front of my face. habit.", 'no sé por qué me las pongo delante de la cara. costumbre.'), pose: { eyes: 'away', ant: 'twitch' } },
    { write: t('take your time. the power company is.', 'tómate tu tiempo. la compañía de luz se está tomando el suyo.'), pose: { eyes: 'closed', wings: 'calm' } },
    { write: t("two left. it's still the one i said.", 'quedan dos. sigue siendo la que te dije.'), pose: { eyes: 'wide', ant: 'up' } },
  ],
  youTook: [
    { write: t('i did say it was that one.', 'te dije que era esa.'), pose: { eyes: 'wide', ant: 'calm' } },
    { write: t("you thought i was lying. fair. it's been that sort of week.", 'pensaste que mentía. es justo, con la semana que llevamos.'), pose: { eyes: 'away', ant: 'droop' } },
    { write: t("don't look like that. it's only a picture of a window.", 'no pongas esa cara. solo es el dibujo de una ventana.'), pose: { eyes: 'calm', body: 'lean' } },
    { write: t("it's yours now. i'll have to ask you things.", 'ahora la tienes tú. voy a tener que preguntarte cosas.'), pose: { eyes: 'calm', ant: 'up', wings: 'fold' } },
  ],
  youDodged: [
    { write: t('yes. that was the idea.', 'sí. esa era la idea.'), pose: { eyes: 'calm', wings: 'open' } },
    { write: t('you believed me.', 'me creíste.'), pose: { eyes: 'wide', ant: 'up' } },
    { write: t("so i can be helpful. don't tell anyone.", 'resulta que puedo ser útil. no se lo cuentes a nadie.'), pose: { eyes: 'sly', ant: 'calm' } },
    { write: t("that one's harmless. so am i, tonight.", 'esa es inofensiva. esta noche, yo también.'), pose: { eyes: 'closed', ant: 'droop', body: 'low' } },
  ],
  // By candle she only ever takes it when you said it was somewhere else.
  sheTook: [
    { write: t('oh. it was this one.', 'ah. sí era esta.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t("you didn't even blink. i've been practising that all week.", 'ni parpadeaste. llevo toda la semana practicando eso.'), pose: { eyes: 'wide', ant: 'up' } },
    { write: t("right. it's a game. i forgot.", 'cierto. es un juego. se me había olvidado.'), pose: { eyes: 'away', wings: 'fold' } },
  ],
  sheDodged: [
    { write: t('thank you.', 'gracias.'), pose: { eyes: 'closed', ant: 'calm' } },
    { write: t('you could have lied just then. it would have worked.', 'podías haber mentido. habría funcionado.'), pose: { eyes: 'wide', ant: 'up', wings: 'open' } },
    { write: t("you do know that's how people lose.", 'sabes que así es como se pierde, ¿no?'), pose: { eyes: 'sly', body: 'lean' } },
  ],
  won: [
    { write: t("well played. don't clap, you'll blow the candle out.", 'bien jugado. no aplaudas, que se apaga la vela.'), pose: { eyes: 'happy', wings: 'calm' } },
    { write: t('so this is losing. you just let your arms hang.', 'así que esto es perder. dejas colgar los brazos y ya.'), pose: { eyes: 'calm', ant: 'droop', wings: 'droop' } },
    { write: t("you win. that's the whole prize.", 'ganaste. ese es todo el premio.'), pose: { eyes: 'closed', ant: 'droop', body: 'back' } },
  ],
  lost: [
    { write: t('i win. do you want half?', 'gané. ¿quieres la mitad?'), pose: { eyes: 'calm', ant: 'up' } },
    { write: t("i looked for something to put out. there's nothing on.", 'busqué algo que apagar. no hay nada encendido.'), pose: { eyes: 'away', ant: 'calm' } },
    { write: t('you lose. nothing happens. i like that.', 'perdiste. no pasa nada. eso me gusta.'), pose: { eyes: 'happy', wings: 'open' } },
    { write: t("it's less fun to win when you're nice about it.", 'ganar es menos divertido si te lo tomas bien.'), pose: { eyes: 'sly', ant: 'droop', body: 'lean' } },
  ],
  thrice: [
    { write: t("it's the same card as before. i don't move them.", 'es la misma carta de antes. yo no las muevo.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t("that's three times you've checked. it was true all three.", 'la revisaste tres veces. las tres era verdad.'), pose: { eyes: 'closed', wings: 'fold' } },
  ],
  asks: [
    { write: t('is it this one?', '¿es esta?'), pose: { eyes: 'calm', ant: 'up' } },
    { write: t("is it this one? i'm looking at the candle.", '¿es esta? estoy mirando la vela.'), pose: { eyes: 'away', ant: 'calm' } },
    { write: t("is it this one? i'll believe you.", '¿es esta? te voy a creer.'), pose: { eyes: 'wide', ant: 'calm', wings: 'fold' } },
  ],
};

/** By candle, on your draws: she shows you where the Blackout is. Her finger rests on it. */
export const tells: Bark[] = [
  { write: t("this one. i'd leave it.", 'es esta. yo la dejaría ahí.'), pose: { eyes: 'calm', ant: 'up' } },
  { write: t('the bad one is here. under my thumb.', 'la mala está aquí. debajo de mi pulgar.'), pose: { eyes: 'away', body: 'lean' } },
  { write: t("it's this one. i thought you should know.", 'es esta. pensé que debías saberlo.'), pose: { eyes: 'closed', ant: 'calm' } },
];

/** After the candle hand, if the player lied to her at least once. Fits a false no and a false yes. Books the Trust itself. */
export const lied: Beat[] = [
  { pose: { eyes: 'calm', ant: 'droop', wings: 'fold' }, ms: 500 },
  { tell: t('She picks up the Blackout and looks at it for a while.', 'Recoge el Apagón y se queda mirándolo un rato.') },
  { write: t('you said it was somewhere else.', 'dijiste que estaba en otro lado.') },
  { do: { trust: -1, flag: 'liedByCandle' } },
  { ask: [
    { t: t('Sorry.', 'Perdón.'), then: [{ write: t("it's all right. next time cough or something.", 'no pasa nada. la próxima vez tose o algo.'), pose: { eyes: 'calm', ant: 'calm' } }] },
    { t: t("It's a card game.", 'Es un juego de cartas.'), then: [{ write: t("i know. you're good at it.", 'ya sé. juegas muy bien.'), pose: { eyes: 'away', ant: 'calm' } }] },
    { t: t("You'd have done the same.", 'Tú habrías hecho lo mismo.'), then: [{ write: t('with the lights on, yes.', 'con la luz encendida, sí.'), pose: { eyes: 'calm', ant: 'up' } }] },
  ] },
];

/** After the candle hand, if the player never lied. Also true when she never had to ask. Books the Trust itself. */
export const toldTruth: Beat[] = [
  { pose: { eyes: 'calm', ant: 'calm', wings: 'calm' }, ms: 400 },
  { write: t("a whole hand and nobody lied. it's a much shorter game.", 'una mano entera y nadie mintió. es un juego mucho más corto.') },
  { tell: t('Her antennae are level. You did not know they had a level.', 'Tiene las antenas niveladas. No sabías que se podían nivelar.') },
  { do: { trust: 1, flag: 'toldByCandle' } },
];

const justDeal: Choice = { t: t('Deal the cards', 'Repartir las cartas'), then: [
  { pose: { eyes: 'away', ant: 'droop' }, ms: 300 },
  { tell: t('You deal. She keeps looking at the table as if she had put something down there.', 'Repartes. Ella mira la mesa como si hubiera dejado algo ahí.') },
] };

export const night5: NightScript = {
  id: 5,
  title: t('Power cut', 'Se fue la luz'),
  clock: '3:04',
  // { fx: 'light' } is the match: the candle burns from there until { fx: 'power-on' }.
  enter: [
    { pose: { body: 'gone' }, ms: 1000 }, { fx: 'thunder' }, { fx: 'power-off' }, { fx: 'silence' },
    { tell: t('3:04 in the morning. Every window in the city is dark. Yours too.', 'Las 3:04 de la mañana. Todas las ventanas de la ciudad están a oscuras. La tuya también.') },
    { tell: t('The fridge stops humming in the middle of a note.', 'El refrigerador deja de zumbar a mitad de una nota.') },
    { fx: 'thud' },
    { tell: t('Outside, something flies into a window. Not yours.', 'Afuera, algo choca contra una ventana. No es la tuya.') },
    { fx: 'thud' },
    { tell: t('Then into the one below. You can tell by the shouting.', 'Luego contra la de abajo. Se sabe por los gritos.') },
    { fx: 'thud' }, // she hears this one: see "somebody said sorry to a chair"
    { tell: t('The third one is you, finding the chair. Until this week it was for laundry. You tell it you are sorry.', 'El tercer golpe es tuyo: encontraste la silla. Hasta esta semana era de la ropa sucia. Le pides perdón.') },
    { fx: 'light' },
    { tell: t('The only candle you own came off a birthday cake. It is a 9.', 'La única vela que tienes es de un pastel de cumpleaños. Es un 9.') },
    { ask: [
      { t: t('Lumi.', 'Lumi.'), then: [{ tell: t('You say it no louder than across the table. The bumping stops.', 'Lo dices sin levantar la voz, como si la tuvieras enfrente. Los golpes paran.') }] },
      { t: t('Hold the candle to the glass', 'Acercar la vela al vidrio'), then: [{ tell: t('You hold a burning 9 up to the glass. Out in the dark, something changes direction.', 'Levantas un 9 encendido frente al vidrio. Afuera, a oscuras, algo cambia de rumbo.') }] },
      { t: t('Whistle the tune she hums', 'Silbar lo que ella tararea'), then: [
        { tell: t('You get one note wrong. From somewhere near the drainpipe, somebody corrects you.', 'Te sale mal una nota. Desde algún lugar cerca de la cañería, alguien te corrige.') }, { fx: 'hum' },
      ] },
    ] },
    { fx: 'window' }, { fx: 'wind' },
    { pose: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' }, ms: 600 },
    { tell: t('She comes in without a word and walks straight past the lamp.', 'Entra sin decir nada y pasa de largo junto a la lámpara.') },
    { tell: t('The candle finds her eyes, her hands, both antennae. No smile. It is not a very good candle.', 'La vela encuentra sus ojos, sus manos, las dos antenas. Ninguna sonrisa. No es una gran vela.') },
    { fx: 'dust' },
    { tell: t('She shakes some dust off one wing onto the table. She writes in it with her finger.', 'Se sacude un ala sobre la mesa y cae un poco de polvo. Escribe en él con el dedo.') },
    { write: t('hi.', 'hola.') },
    { wait: 700 },
    { tell: t('The lamp is off. She means you.', 'La lámpara está apagada. Te lo dice a ti.') },
    { write: t('i saw a 9. i thought you were the bus.', 'vi un 9. pensé que eras el autobús.'), pose: { eyes: 'calm', ant: 'up' } },
    { write: t("there's nothing to win in the dark. do you want to play anyway?", 'a oscuras no hay nada que ganar. ¿quieres jugar de todos modos?'), pose: { ant: 'calm' } },
    { ask: [
      { t: t('Yes.', 'Sí.'), then: [{ write: t("good. i'll tell you when to be careful.", 'bien. yo te aviso cuándo tener cuidado.'), pose: { wings: 'open' } }] },
      { t: t('Can you see the cards?', '¿Ves las cartas?'), then: [
        { write: t('better than you. you have toothpaste on your chin.', 'mejor que tú. tienes pasta de dientes en la barbilla.'), pose: { eyes: 'sly' } },
        { tell: t('You do.', 'Es cierto.') },
      ] },
      { t: t("Don't you want a light?", '¿No quieres una luz?'), then: [{ write: t("you haven't got one. i looked.", 'no tienes ninguna. ya miré.'), pose: { eyes: 'away' } }] },
    ] },
    { write: t("acting is a lot of work. i'm on my break.", 'actuar da mucho trabajo. estoy en mi descanso.'), pose: { eyes: 'closed', body: 'back' } },
    { tell: t('She looks better than she has all week. Maybe it is a good candle after all.', 'Se ve mejor que en toda la semana. A lo mejor sí es una gran vela.') },
    { pose: { body: 'sit', eyes: 'calm' } },
  ],
  enterAgain: [
    { pose: { body: 'gone' }, ms: 700 }, { fx: 'thunder' }, { fx: 'power-off' }, { fx: 'silence' }, { fx: 'light' },
    { tell: t('3:04. The city goes dark. You already have the candle in your hand. This one is an 8.', 'Las 3:04. La ciudad se queda a oscuras. Ya tienes la vela en la mano. Esta es un 8.') },
    { pose: { body: 'gone', eyes: 'cross', mouth: 'none', ant: 'up', wings: 'fold' }, ms: 400 },
    { tell: t('Nothing flies into anything. She is right outside with her arms folded, listening.', 'Nada choca contra nada. Ella está justo afuera, de brazos cruzados, escuchando.') },
    { write: t('you forgot the chair.', 'te faltó la silla.') },
    { fx: 'thud' },
    { tell: t('You go back and walk into the chair. You tell it you are sorry.', 'Regresas y chocas con la silla. Le pides perdón.') },
    { fx: 'window' }, { pose: { body: 'sit', eyes: 'happy', mouth: 'none', ant: 'calm', wings: 'open' }, ms: 500 },
    { write: t('there. hi.', 'ahora sí. hola.') },
    { write: t('nothing to win again. my favourite kind.', 'otra vez no hay nada que ganar. mi tipo preferido.'), pose: { eyes: 'closed' } },
    { write: t("i'm on my break again. you'll have to be the interesting one.", 'otra vez estoy en mi descanso. te toca a ti hacer lo interesante.'), pose: { eyes: 'sly', body: 'back' } },
  ],
  // Still by candle, until the power comes back in the middle of her sentence.
  before: [null, [
    { pose: { body: 'sit', eyes: 'closed', mouth: 'none', ant: 'calm', wings: 'calm' }, ms: 300 },
    { fx: 'near' }, { fx: 'hum' }, // the neighbour writes about this hum on evening 5
    { if: { again: true },
      then: [{ tell: t('She hums and counts the cards back into the tin. The 8 has burned down to a 0.', 'Tararea y cuenta las cartas mientras las guarda en la lata. El 8 ya se derritió hasta quedar en 0.') }],
      else: [{ tell: t('She hums and counts the cards back into the tin. The 9 has burned down to a 1.', 'Tararea y cuenta las cartas mientras las guarda en la lata. El 9 ya se derritió hasta quedar en 1.') }] },
    { tell: t('The green is back in her wings. You had not seen it go.', 'Le volvió el verde a las alas. No habías visto que se le fuera.') },
    { write: t('i can smell the whole street like this. somebody is frying onions.', 'así huelo toda la calle. alguien está friendo cebolla.'), pose: { eyes: 'closed', ant: 'up', wings: 'open' } },
    { write: t('at three in the morning. i respect that.', 'a las tres de la mañana. eso lo respeto.') },
    { wait: 600 },
    { write: t('i was going to the moon.', 'yo iba a la luna.'), pose: { eyes: 'calm', ant: 'calm' } },
    { wait: 900 },
    { write: t('i stopped for a minute.', 'paré un minuto.') },
    { ask: [
      { t: t('How long is a minute?', '¿Cuánto dura un minuto?'), then: [{ write: t('this one has been five nights. it had toast in it.', 'este lleva cinco noches. hubo pan tostado.'), pose: { eyes: 'happy' } }] },
      { t: t("What's on the moon?", '¿Qué hay en la luna?'), then: [{ write: t('no landlords.', 'ningún casero.'), pose: { eyes: 'closed', wings: 'open' } }] },
      { t: t('When does the next one go?', '¿Cuándo sale la próxima?'), then: [{ write: t("it goes every night. it's very punctual. i'm the one who's late.", 'sale todas las noches. es muy puntual. la que va tarde soy yo.'), pose: { eyes: 'away' } }] },
    ] },
    { write: t('in the light i know where to go. in the dark i have to pick.', 'con luz sé adónde ir. a oscuras tengo que elegir.'), pose: { eyes: 'calm', ant: 'calm' } },
    { if: { again: true },
      then: [{ write: t('tonight i came straight here. then i waited for the thud and the sorry.', 'hoy vine directo. después esperé el golpe y el perdón.'), pose: { ant: 'up' } }],
      else: [{ write: t('tonight i picked wrong six times. then somebody said sorry to a chair.', 'hoy elegí mal seis veces. hasta que alguien le pidió perdón a una silla.'), pose: { ant: 'up' } }] },
    { tell: t('You both look at the chair. She is sitting in it.', 'Miran la silla al mismo tiempo. Ella está sentada ahí.') },
    { wait: 800 },
    { if: { again: true }, then: [{ write: t("i'll write faster this time.", 'esta vez voy a escribir más rápido.'), pose: { eyes: 'wide', wings: 'fold' } }] },
    { write: t('every evening i think: tonight, the moon.', 'todas las tardes pienso: hoy sí, la luna.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t("then it's 3:04 and you've moved your laundry. and that's why i never", 'y luego son las 3:04 y ya quitaste la ropa de la silla. y por eso nunca'), pose: { eyes: 'calm', body: 'lean' } },
    { fx: 'power-on' }, { fx: 'fridge' }, { fx: 'far' }, { fx: 'music' },
    { pose: { body: 'sit', eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'open' }, ms: 300 },
    { say: t('OH. So BRIGHT. Deal, lampy!', 'AH. Cuánta LUZ. ¡Reparte, lamparita!') },
    { tell: t('She is smiling. You did not see it start.', 'Está sonriendo. No viste cuándo empezó.') },
    { if: { again: true }, then: [
      { ask: [
        { t: t('You never got there.', 'Nunca llegaste.'), do: { trust: 1 }, then: [
          { pose: { eyes: 'calm', mouth: 'grin', ant: 'up', wings: 'calm' }, ms: 700 },
          { tell: t('The smile stays where it is. The rest of her looks at you.', 'La sonrisa se queda donde está. Todo lo demás te mira.') },
          { say: t('Lucky GUESS. Deal.', 'Pura SUERTE. Reparte.'), pose: { eyes: 'away', mouth: 'smile', ant: 'up' } },
        ] },
        { t: t("You didn't write faster.", 'No escribiste más rápido.'), then: [{ say: t('I was being LEGIBLE!', '¡Quería que se ENTENDIERA!'), pose: { eyes: 'cross', mouth: 'pout', ant: 'twitch', wings: 'flap' } }] },
        justDeal,
      ] },
    ], else: [
      { ask: [
        { t: t('You never what?', '¿Nunca qué?'), do: { trust: 1 }, then: [{ say: t('Never LOSE. Obviously. Ask anyone.', 'Nunca PIERDO. Obviamente. Pregunta por ahí.'), pose: { eyes: 'away', mouth: 'grin', ant: 'droop' } }] },
        { t: t('Can you still smell the onions?', '¿Todavía hueles la cebolla?'), then: [{ say: t('What ONIONS? All I get is LAMP.', '¿Qué CEBOLLA? A mí solo me llega la LÁMPARA.'), pose: { eyes: 'wide', mouth: 'laugh', ant: 'flat' } }] },
        justDeal,
      ] },
    ] },
    { if: { flag: 'liedByCandle' }, then: [{ say: t("And you LIED to me in the dark! I'm so proud of you!", '¡Y me MENTISTE a oscuras! ¡Qué orgullo!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'droop', wings: 'fold' } }] },
    { if: { flag: 'toldByCandle' }, then: [{ say: t('You played a whole hand without LYING. Are you feeling all right?', 'Jugaste una mano entera sin MENTIR. ¿Te sientes bien?'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up', wings: 'flap' } }] },
    { say: t('And who WROTE all over your table? Some people.', '¿Y quién te RAYÓ la mesa? Qué gente.'), pose: { eyes: 'away', mouth: 'pout', ant: 'flat' } },
    { fx: 'dust' },
    { tell: t('This time she wipes it with both arms. She misses one word. It says "sorry".', 'Esta vez la limpia con los dos brazos. Se le pasa una palabra. Dice "perdón".') },
  ]],
  won: [null, null],
  lost: [null, [
    { tell: t('She starts a sentence, looks at the table, and does not finish it.', 'Empieza una frase, mira la mesa y no la termina.') },
  ]],
  leave: [
    { fx: 'dawn' },
    { tell: t('She stops on the sill. The whole street is lit up. Everybody had tried the switch.', 'Se detiene en la ventana. Toda la calle está encendida. Todo el mundo había probado el interruptor.') },
    { say: t('Look at them. Two HUNDRED windows. Show-offs.', 'Míralas. DOSCIENTAS ventanas. Presumidas.'), pose: { body: 'turn', eyes: 'away', mouth: 'pout', ant: 'flat' } },
    { tell: t('Then she turns round and checks that yours is still here.', 'Después se da la vuelta y revisa que la tuya siga aquí.') },
    { say: t("You'll leave it on tomorrow? The LAMP. I only mean the lamp.", '¿La dejas encendida mañana? La LÁMPARA. Hablo solo de la lámpara.'), pose: { body: 'sit', eyes: 'away', mouth: 'smile', ant: 'up' } },
    { ask: [
      { t: t('The lamp. And the chair.', 'La lámpara. Y la silla.'), do: { att: 1 }, then: [{ say: t("What CHAIR? I don't know any chairs.", '¿Qué SILLA? Yo no conozco ninguna silla.'), pose: { eyes: 'away', mouth: 'pout', ant: 'up', wings: 'flap' } }] },
      { t: t('You could have any of those.', 'Podrías ir a cualquiera de esas.'), do: { trust: 1 }, then: [{ say: t('I know. None of them can SHUFFLE.', 'Ya sé. Ninguna sabe BARAJAR.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'calm' } }] },
      { t: t("Tomorrow I'd like to sleep.", 'Mañana quiero dormir.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { say: t('Okay.', 'Bueno.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'droop', wings: 'calm' } },
        { tell: t('She looks at the table, to see if she wrote that.', 'Mira la mesa, para ver si eso lo escribió ella.') },
      ] },
    ] },
    { wait: 700 },
    { tell: t('For a moment she says nothing. You can hear the bulbs buzz.', 'Por un momento no dice nada. Se oye el zumbido de los focos.') },
    { say: t("I'm leaving LOUDLY now. So nobody gets a feeling!", 'Ahora me voy haciendo mucho RUIDO. ¡Para que nadie sienta nada!'), near: 'laugh', pose: { eyes: 'happy', mouth: 'laugh', ant: 'droop', wings: 'flap' } },
    { fx: 'window' }, { fx: 'thud' }, { pose: { body: 'gone' }, ms: 700 },
    { write: t("that sentence had an end. ask me when it's dark.", 'esa frase tenía final. pregúntame cuando esté oscuro.') },
    { tell: t('It is on the outside of the glass, in dust, back to front. It takes you a minute.', 'Está del otro lado del vidrio, en polvo y al revés. Tardas un minuto.') },
    { tell: t('There is a leaf where the candle was. The candle was not even lit.', 'Donde estaba la vela hay una hoja de árbol. La vela ni siquiera estaba encendida.') },
  ],
  leaveAgain: [
    { fx: 'dawn' },
    { tell: t('The whole street is lit up again. This time she does not count the windows.', 'Toda la calle está encendida otra vez. Esta vez ella no cuenta las ventanas.') },
    { say: t('Leave it on tomorrow. The LAMP, I mean. You can be on too.', 'Mañana la dejas encendida. La LÁMPARA, digo. Tú también te puedes quedar.'), pose: { body: 'sit', eyes: 'away', mouth: 'smile', ant: 'up' } },
    { wait: 700 },
    { tell: t('She hears what she said. You can hear the bulbs buzz.', 'Se da cuenta de lo que dijo. Se oye el zumbido de los focos.') },
    { say: t("I'm leaving even LOUDER this time!", '¡Esta vez me voy haciendo MÁS ruido todavía!'), near: 'laugh', pose: { eyes: 'happy', mouth: 'laugh', ant: 'droop', wings: 'flap' } },
    { fx: 'window' }, { fx: 'thud' }, { pose: { body: 'gone' }, ms: 700 },
    { write: t("i've been practising the end of that sentence. ask me when it's dark.", 'estuve practicando el final de esa frase. pregúntame cuando esté oscuro.') },
    { tell: t("Tonight's candle is gone. Last week's is back on the sill. There is less of it.", 'La vela de hoy ya no está. La de la semana pasada volvió a la ventana. Queda menos.') },
  ],
  /** Hand 2: the lights are back, the mouth is back, and none of it ever happened. */
  barks: {
    deal: [
      { say: t('I only BLINKED. What did I miss?', 'Solo PARPADEÉ. ¿Qué me perdí?'), pose: { eyes: 'wide', mouth: 'grin', ant: 'droop' } },
      { say: t('That candle saw NOTHING. Cards.', 'Esa vela no vio NADA. Cartas.'), pose: { eyes: 'sly', mouth: 'flat', ant: 'twitch' } },
      { say: t('Never again. The dark has TERRIBLE lighting.', 'Nunca más. La oscuridad tiene una iluminación PÉSIMA.'), pose: { eyes: 'away', mouth: 'pout', ant: 'calm', wings: 'droop' } },
      { say: t("The fridge is back ON. I'm almost happy for her.", 'El refrigerador ya volvió. Casi me da GUSTO.'), pose: { eyes: 'cross', mouth: 'smile', ant: 'flat' } },
    ],
    last: [
      { say: t('Stop looking at me like the lights are OFF.', 'Deja de mirarme como si no hubiera LUZ.'), pose: { eyes: 'away', ant: 'up', wings: 'fold' } },
      { say: t("My lips are SEALED. I've said enough tonight.", 'Mis labios están SELLADOS. Hoy ya dije bastante.'), pose: { eyes: 'wide', ant: 'twitch' } },
      { say: t('"Is it this one?" Ha! Who ASKS that?', '"¿Es esta?" ¡Ja! ¿Quién PREGUNTA eso?'), pose: { eyes: 'away', ant: 'droop' } },
      { say: t("Your window's in here, in the DARK. Don't get sentimental.", 'Aquí está tu ventana, a OSCURAS. No me salgas con sentimientos.'), pose: { eyes: 'sad', ant: 'calm', wings: 'droop' } },
    ],
    youTook: [
      { say: t('There you go! Your own PRIVATE power cut!', '¡Ahí tienes! ¡Tu apagón PRIVADO!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
      { say: t("I'd hold your hand, but look what's IN it.", 'Te tomaría la mano, pero mira lo que TIENE.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'twitch', wings: 'flap' } },
      { say: t("Careful, it's dark in there. Say sorry to the FURNITURE.", 'Cuidado, ahí está oscuro. Pídeles perdón a los MUEBLES.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up' } },
      { say: t('This time nobody TOLD you! Now it\'s a game!', '¡Esta vez nadie te AVISÓ! ¡Ahora sí es un juego!'), pose: { eyes: 'wide', mouth: 'laugh', ant: 'droop', wings: 'flap' } },
    ],
    youDodged: [
      { say: t('You were much nicer by CANDLE.', 'Con la VELA eras mucho más amable.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'fold' } },
      { say: t("I nearly TOLD you which one. What's wrong with me?", 'Casi te DIGO cuál era. ¿Qué me pasa?'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'twitch' } },
      { say: t('Give it a minute. My FACE is still warming up.', 'Dale un minuto. Mi CARA todavía se está calentando.'), pose: { eyes: 'cross', mouth: 'wobble', ant: 'droop' } },
      { say: t("How did you KNOW? I've got my MOUTH on and everything!", '¿Cómo SUPISTE? ¡Si ya tengo la BOCA puesta y todo!'), pose: { eyes: 'wide', mouth: 'open', ant: 'flat' } },
    ],
    called: [
      { say: t('Static! I hugged the LAMP too fast!', '¡Estática! ¡Abracé muy rápido a la LÁMPARA!'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'twitch', wings: 'flap' } },
      { say: t('You read me with the lights ON? Is nothing private?', '¿Me lees con la luz ENCENDIDA? ¿Ya no hay privacidad?'), pose: { eyes: 'closed', mouth: 'open', ant: 'twitch', wings: 'fold' } },
      { say: t("I did that BADLY on purpose. It's an advanced move.", 'Eso lo hice MAL a propósito. Es una técnica avanzada.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'droop' } },
    ],
    sheTook: [
      { say: t('Look! I found it all by MYSELF!', '¡Mira! ¡La encontré YO solita!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'flat', wings: 'droop' } },
      { say: t('There you are! It was far too BRIGHT without you!', '¡Ahí estás! ¡Sin ti había demasiada LUZ!'), pose: { eyes: 'wide', mouth: 'laugh', ant: 'droop' } },
      { say: t("Ah. So THAT'S where the dark went.", 'Ah. Conque AQUÍ se metió la oscuridad.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'droop', wings: 'fold' } },
    ],
    sheDodged: [
      { say: t('My hand is shaking with SKILL.', 'Me tiembla la mano de puro TALENTO.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch' } },
      { say: t('I know you like your electricity bill. By HEART.', 'Te conozco como a tu recibo de la luz. De MEMORIA.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up', body: 'lean' } },
      { say: t('HA! And nobody had to tell me the TRUTH!', '¡JA! ¡Y nadie tuvo que decirme la VERDAD!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'droop', wings: 'open' } },
    ],
    won: [
      { say: t("I let you win for the FRIDGE. She's had a hard night.", 'Te dejé ganar por el REFRIGERADOR. Tuvo una noche difícil.'), pose: { eyes: 'away', mouth: 'pout', ant: 'flat', wings: 'fold' } },
      { say: t('Anyone can win with the lights ON.', 'Con la luz ENCENDIDA gana cualquiera.'), pose: { eyes: 'cross', mouth: 'flat', ant: 'droop' } },
      { say: t('Can somebody turn the power OFF again?', '¿Alguien puede volver a cortar la LUZ?'), pose: { body: 'flop', eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'droop' } },
    ],
    // On nights 1 to 6 her antennae lean to the window ('right') whenever she kisses a bulb. Nobody mentions it.
    lost: [
      { say: t("Eleven minutes without you. I'm PARCHED.", 'Once minutos sin ti. Estoy SECA.'), pose: { body: 'lean', eyes: 'closed', mouth: 'smile', ant: 'right' } },
      { say: t('This one keeps SHOUTING at me. Come here.', 'Esta no para de GRITARME. Ven acá.'), pose: { body: 'lean', eyes: 'wide', mouth: 'open', ant: 'right' } },
      { say: t('This bulb saw me by CANDLE. No WITNESSES.', 'Este foco me vio a la luz de una VELA. Nada de TESTIGOS.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'right', wings: 'fold' } },
      { say: t('Ooh, FRESH. This one came back on ten minutes ago.', 'Uy, FRESCA. Esta volvió hace diez minutos.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'right', wings: 'open' } },
    ],
    fed: [
      { write: t('right. where was i.', 'a ver. ¿en qué estaba?'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' } },
      { write: t('oh. hello again.', 'ah. hola otra vez.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'up', wings: 'open' } },
    ],
    thrice: [
      { say: t("That's a card. The SWITCH is over there.", 'Eso es una carta. El INTERRUPTOR está allá.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'twitch' } },
      { say: t("It's the same card as in the dark. I mean. WHAT dark?", 'Es la misma carta que a oscuras. Digo. ¿QUÉ oscuridad?'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'twitch' } },
    ],
    asks: [
      { say: t("I'm not ASKING. My finger is tired.", 'No estoy PREGUNTANDO. Se me cansó el dedo.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'up' } },
      { say: t("This is easier in the DARK. So I've HEARD.", 'Esto es más fácil a OSCURAS. Eso DICEN.'), pose: { eyes: 'away', mouth: 'smile', ant: 'droop' } },
      { say: t("This one's warm. You've been HOLDING it.", 'Esta está tibia. La estabas APRETANDO.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up', body: 'lean' } },
      { say: t("I'll take this one unless you FLINCH. Go on. Flinch.", 'Me llevo esta, a menos que TIEMBLES. Anda. Tiembla.'), pose: { eyes: 'wide', mouth: 'grin', wings: 'fold' } },
    ],
  },
};
