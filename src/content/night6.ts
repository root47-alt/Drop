import { t } from './t.ts';
import type { Barks, Beat, NightScript } from './types.ts';

/** Middle of hand 2. The player makes her laugh, and the smile comes off. After this she only writes. */
export const smile: Beat[] = [
  { tell: t('It has been quiet for three seconds. You can see her counting them.', 'Llevan tres segundos de silencio. Se nota que ella los está contando.') },
  { ask: [
    { t: t('Do an impression of her', 'Imitarla'), then: [{ tell: t('You put up two fingers for antennae. "Mommy\'s UNREADABLE," you say.', 'Te pones dos dedos de antenas. "Mami es INDESCIFRABLE", dices.') }] },
    { t: t('Drop a card. Say sorry to it.', 'Tirar una carta y pedirle perdón'), then: [{ tell: t('You drop a card on the floor. You tell it you are sorry, and you mean it.', 'Se te cae una carta. Le pides perdón, y en serio.'), meanwhile: [{ fx: 'card-falls' }] }] },
    { t: t('Pose like in her photos', 'Posar como en sus fotos'), then: [{ tell: t('You hold a card in front of your mouth and look mysterious. She does it in every photo.', 'Te tapas la boca con una carta y pones cara de misterio. Ella lo hace en todas las fotos.') }] },
  ] },
  { pose: { eyes: 'closed', mouth: 'laugh', ant: 'twitch', wings: 'flap' }, ms: 900 },
  { tell: t('She laughs. The real one. It is mostly wings.', 'Se ríe. La risa de verdad. Es casi pura ala.') },
  { say: t("Stop! STOP it! I can't keep my face on!", '¡Ya! ¡BASTA! ¡Se me va a caer la cara!'), pose: { eyes: 'closed', mouth: 'laugh', wings: 'flap' } },
  { tell: t('She wipes her eyes with the back of her hand. Then the rest of her face.', 'Se seca los ojos con el dorso de la mano. Después, el resto de la cara.'), meanwhile: [{ at: 0.15 }, { fx: 'wipe-face' }] },
  { pose: { eyes: 'happy', mouth: 'none', ant: 'up', wings: 'calm' }, ms: 800 },
  { say: t('What? Is there something on my FACE?', '¿Qué? ¿Tengo algo en la CARA?') },
  { tell: t('There is nothing on her face.', 'No tiene nada en la cara.') },
  { fx: 'silence' }, { fx: 'see-hand' }, { wait: 1400 },
  { tell: t('The smile is on the back of her hand. It is still smiling.', 'La sonrisa está en el dorso de su mano. Sigue sonriendo.') },
  { wait: 1200 },
  { pose: { eyes: 'wide', look: 'hand', ant: 'flat', wings: 'fold' }, ms: 1400 },
  { tell: t('She looks at it. Then she turns the hand over, so that it smiles at the table.', 'La mira. Después voltea la mano, para que le sonría a la mesa.'), meanwhile: [{ at: 0.45 }, { fx: 'hand-over' }] },
  { wait: 2200 },
  { tell: t('You count eleven seconds.', 'Cuentas once segundos.') },
  { fx: 'far' }, { fx: 'toast' }, { fx: 'startle' },
  { tell: t('The toast pops up. So do both of you.', 'Salta el pan. Ustedes también.') },
  { wait: 600 },
  { write: t('your toast is ready.', 'ya está tu pan.'), pose: { eyes: 'away', ant: 'droop' } },
  { ask: [
    { t: t('Do you want to stop?', '¿Quieres parar?'), then: [{ write: t('no. i have good cards.', 'no. tengo buenas cartas.'), pose: { eyes: 'calm', ant: 'calm' } }] },
    { t: t('Does it hurt?', '¿Te duele?'), then: [{ write: t("no. it's lipstick. it was always lipstick.", 'no. es labial. siempre fue labial.'), pose: { eyes: 'calm', ant: 'calm' } }] },
    { t: t('Look at your cards for a while', 'Mirar tus cartas un buen rato'), then: [
      { tell: t('You study your cards. Nobody has ever studied cards like this.', 'Estudias tus cartas. Nadie ha estudiado unas cartas así.') },
      { write: t('thank you. you can look now.', 'gracias. ya puedes mirar.'), pose: { eyes: 'calm', ant: 'calm' } },
    ] },
  ] },
  { if: { again: true },
    then: [{ write: t("i'm writing to the company again.", 'voy a escribirle otra vez a la empresa.'), pose: { eyes: 'closed' } }],
    else: [{ write: t('it said twenty-four hours on the box.', 'la caja decía veinticuatro horas.'), pose: { eyes: 'closed' } }] },
  { paper: t('She has stopped acting. Every sign she gives is true now.', 'Ella dejó de actuar. Ahora todas sus señales son verdaderas.') },
  { fx: 'far' }, { pose: { eyes: 'calm', wings: 'calm' } },
];

/** After the smile has come off: the rest of hand 2 and all of hand 3. Nothing acts, so there is no "called". */
export const quiet: Barks = {
  deal: [
    { write: t('you can look. i mind a little. look anyway.', 'puedes mirar. me incomoda un poco. mira de todos modos.'), pose: { eyes: 'away', ant: 'droop', wings: 'fold' } },
    { write: t("be nice to the bicycle light. it's going home tonight.", 'trata bien a la luz de la bici. hoy vuelve a su casa.'), pose: { eyes: 'calm', ant: 'up' } },
    { write: t("it's very quiet. i can hear you blink.", 'hay mucho silencio. te oigo parpadear.'), pose: { eyes: 'wide', ant: 'calm' } },
    { write: t('i used to talk all over this part. listen to the cards.', 'esta parte siempre la tapaba hablando. escucha las cartas.'), pose: { eyes: 'closed', ant: 'up', wings: 'calm' } },
  ],
  last: [
    { write: t("there's nothing to hide back here. i still like it back here.", 'aquí atrás ya no hay nada que esconder. me sigue gustando.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t("i'm not nervous. you can check.", 'no estoy nerviosa. puedes revisar.'), pose: { eyes: 'closed', ant: 'calm', wings: 'calm' } },
    { write: t('you know which one it is. the whole street knows.', 'ya sabes cuál es. toda la calle lo sabe.'), pose: { eyes: 'away', wings: 'open' } },
    { write: t('two cards. no speech. enjoy it.', 'dos cartas. sin discurso. disfrútalo.'), pose: { eyes: 'sly', wings: 'fold' } },
  ],
  youTook: [
    { write: t("careful. there's a moon in that one.", 'cuidado. esa trae una luna.'), pose: { eyes: 'calm', ant: 'right' } },
    { write: t('i was pointing at it with everything i have.', 'te la estaba señalando con todo lo que tengo.'), pose: { eyes: 'wide', ant: 'droop', wings: 'droop' } },
    { write: t('you can give it back if it gets heavy.', 'si te pesa, me la regresas.'), pose: { eyes: 'calm', ant: 'calm', body: 'lean' } },
    { write: t('oh. all right. hold it by the edges.', 'ah. bueno. agárrala por los bordes.'), pose: { eyes: 'wide', ant: 'up', wings: 'fold' } },
  ],
  youDodged: [
    { write: t('you could at least make it look difficult.', 'podrías hacer como que te cuesta.'), pose: { eyes: 'away', ant: 'droop' } },
    { write: t("you looked at me first, then at the card. that's the right order.", 'primero me miraste a mí y después a la carta. ese es el orden.'), pose: { eyes: 'happy', ant: 'up' } },
    { write: t('fine. be sensible.', 'bueno. haz lo sensato.'), pose: { eyes: 'closed', wings: 'calm' } },
    { write: t("one of us is smiling about it. it's the hand.", 'aquí alguien está sonriendo. es la mano.'), pose: { eyes: 'calm', ant: 'calm', body: 'back' } },
  ],
  sheTook: [
    { write: t('there you are.', 'ahí estás.'), pose: { eyes: 'calm', ant: 'droop' } },
    { write: t("i can look at this moon. it's small.", 'esta luna sí la puedo mirar. es chiquita.'), pose: { eyes: 'calm', ant: 'up', body: 'low' } },
    { write: t('well. somebody has to have it.', 'bueno. alguien la tiene que tener.'), pose: { eyes: 'closed', wings: 'fold' } },
  ],
  sheDodged: [
    { write: t('i still like it when they match.', 'todavía me gusta cuando hacen pareja.'), pose: { eyes: 'happy', wings: 'open' } },
    { write: t("you always look at the one you're worried about. don't fix it.", 'siempre miras la que te preocupa. no lo corrijas.'), pose: { eyes: 'calm', ant: 'up' } },
    { write: t('you let go very politely.', 'la soltaste con mucha educación.'), pose: { eyes: 'sly', ant: 'calm' } },
  ],
  won: [
    { write: t('you win. no comment.', 'ganaste. sin comentarios.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t('look closely. this is me smiling.', 'fíjate bien. así sonrío yo.'), pose: { eyes: 'calm', ant: 'up', wings: 'open' } },
    { write: t("well played. i can only say it when it's true now.", 'bien jugado. ahora solo puedo decirlo si es cierto.'), pose: { eyes: 'closed', wings: 'calm' } },
  ],
  lost: [
    { write: t("my hand says it's thirsty. i'm fine.", 'mi mano dice que tiene sed. yo estoy bien.'), pose: { eyes: 'away', ant: 'right' } },
    { write: t("you lose. you've still got toast. i'd call that even.", 'perdiste. pero tienes pan. para mí es empate.'), pose: { eyes: 'calm', ant: 'up' } },
    { write: t('you lose very nicely.', 'pierdes con mucho estilo.'), pose: { eyes: 'happy', ant: 'calm' } },
    { write: t('i usually cheer here. you can imagine it.', 'aquí suelo gritar. imagínatelo.'), pose: { eyes: 'closed', wings: 'fold' } },
  ],
  fed: [
    { write: t("that's better. i don't know why that's better.", 'así está mejor. no sé por qué está mejor.'), pose: { eyes: 'away', ant: 'up', wings: 'open' } },
    { write: t("you didn't have to. i was already telling the truth.", 'no hacía falta. ya estaba diciendo la verdad.'), pose: { eyes: 'calm', ant: 'calm' } },
  ],
  thrice: [
    { write: t("you're being careful with me. take the card.", 'me estás cuidando. agarra la carta.'), pose: { eyes: 'calm', ant: 'calm', body: 'lean' } },
    { write: t("go on. it won't come off on you.", 'anda. no mancha.'), pose: { eyes: 'sly', ant: 'up' } },
  ],
  asks: [
    { write: t('can i have this one?', '¿me das esta?'), pose: { eyes: 'calm', ant: 'up' } },
    { write: t('this one? you can say no.', '¿esta? puedes decir que no.'), pose: { eyes: 'calm', ant: 'calm', wings: 'fold' } },
    { write: t("i'm asking. last night i said i wasn't. i was.", 'es una pregunta. anoche dije que no era. sí era.'), pose: { eyes: 'away', ant: 'droop' } },
    { write: t("hold on to it if you like. i won't pull.", 'quédatela si quieres. no te la voy a arrancar.'), pose: { eyes: 'wide', wings: 'calm' } },
  ],
};

/** Last hand: the player saw where the Blackout was and took it all the same. */
export const noticed: Beat[] = [
  { pose: { eyes: 'wide', ant: 'up', wings: 'calm' }, ms: 1200 },
  { write: t('you saw. you took it anyway.', 'la viste. aun así te la llevaste.') },
  { do: { trust: 1, flag: 'noticed' } },
  { tell: t('Both antennae go up. One of them comes down again, to think.', 'Se le levantan las dos antenas. Una vuelve a bajar, para pensar.') },
  { write: t('why?', '¿por qué?') },
  { ask: [
    { t: t('Someone has to hold it.', 'Alguien la tiene que tener.'), then: [{ write: t("people don't usually say that. they usually say ha.", 'la gente no suele decir eso. suele decir ja.'), pose: { eyes: 'calm', ant: 'up' } }] },
    { t: t('My hand slipped.', 'Se me fue la mano.'), then: [{ write: t("no it didn't.", 'no se te fue nada.'), pose: { eyes: 'sly', ant: 'calm' } }] },
    { t: t("It's a nice picture.", 'Qué bonito dibujo.'), then: [{ write: t('it is. hardly anyone looks.', 'sí. casi nadie lo mira.'), pose: { eyes: 'happy', ant: 'calm' } }] },
  ] },
];

const toast: Beat[] = [
  { fx: 'no-toaster' }, { fx: 'plate' },
  { tell: t('The toast has gone cold. It has been a long hand for everybody.', 'El pan se enfrió. Fue una mano larga para todo el mundo.') },
  { tell: t('She does not ask you to describe it.', 'Ella no te pide que lo describas.') },
  { ask: [
    { t: t('Start at the edges', 'Empezar por los bordes'), do: { att: 1 }, then: [
      { tell: t('You tell her about the crust and work your way in. She closes her eyes at the butter.', 'Le cuentas la corteza y vas hacia adentro. Al llegar a la mantequilla, ella cierra los ojos.') },
      { write: t('that was a good one.', 'ese estuvo bueno.'), pose: { eyes: 'closed', ant: 'up', wings: 'open' } },
    ] },
    { t: t('Hide the plate', 'Esconder el plato'), then: [
      { fx: 'no-plate' },
      { write: t('put it back. i was looking at that.', 'ponlo donde estaba. lo estaba mirando.'), pose: { eyes: 'cross', ant: 'up' } },
      { tell: t('You put it back. You start at the edges.', 'Lo pones donde estaba. Empiezas por los bordes.'), meanwhile: [{ fx: 'plate' }] },
      { pose: { eyes: 'closed', ant: 'calm' }, ms: 600 },
    ] },
  ] },
  { fx: 'no-plate' },
];

export const night6: NightScript = {
  id: 6,
  title: t('The smile', 'La sonrisa'),
  clock: '3:04',
  // Body 'gone' with open eyes: she is outside, looking in.
  enter: [
    { pose: { body: 'gone', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    { tell: t('3:04. No tap. She is standing outside, very straight, like someone who has come to read the meter.', 'Las 3:04. Nadie toca. Ella está parada afuera, muy derecha, como quien viene a leer el medidor de la luz.') },
    { tell: t('She is waiting for you to open. She is not very good at it.', 'Está esperando a que le abras. No le sale muy bien.') },
    { ask: [
      { t: t('Open the window', 'Abrir la ventana'), then: [{ tell: t('You open it. She looks amazed that you live here.', 'La abres. Pone cara de sorpresa, como si no supiera que vives aquí.'), meanwhile: [{ fx: 'window-open' }, { pose: { eyes: 'wide', mouth: 'open', ant: 'up' } }] }] },
      { t: t('Tap on the glass from your side', 'Tocar el vidrio desde adentro'), then: [
        { fx: 'tap' }, { say: t('Who IS it?', '¿QUIÉN es?'), pose: { eyes: 'wide', mouth: 'open', ant: 'twitch' } },
        { tell: t('You open the window. It is you.', 'Abres la ventana. Eres tú.'), meanwhile: [{ fx: 'window-open' }] },
      ] },
      { t: t('Wait and see', 'Esperar a ver qué hace'), then: [
        { tell: t('She flies off and arrives again, more casually. You open before she can do it a third time.', 'Se va volando y vuelve a llegar, con más naturalidad. Abres antes de que haya una tercera vez.'), meanwhile: [{ pose: { body: 'gone' } }, { at: 0.24 }, { pose: { body: 'gone', eyes: 'away', mouth: 'smile', ant: 'calm' } }, { at: 0.62 }, { fx: 'window-open' }, { pose: { eyes: 'wide', ant: 'up' } }] },
      ] },
    ] },
    { fx: 'window-open' }, { fx: 'wind' },
    { pose: { body: 'sit', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'flap' }, ms: 300 },
    { say: t("Hi! Hello! Good EVENING, sweetie! Mommy couldn't decide!~", '¡Hola! ¡Qué tal! ¡Buenas NOCHES, mi cielo! ¡Mami no se pudo decidir!~'), pose: { body: 'lean', wings: 'open' } },
    { tell: t('Every part of her is smiling. It looks like a lot of work.', 'Le sonríe todo el cuerpo. Se ve que da mucho trabajo.'), meanwhile: [{ at: 0.5 }, { fx: 'window-shut' }] },
    { say: t('Mommy finally read the BOX! TWENTY-FOUR hours! It SAYS so!', '¡Mami por fin leyó la CAJA! ¡VEINTICUATRO horas! ¡Ahí lo DICE!'), near: 'laugh', pose: { eyes: 'wide', mouth: 'laugh', wings: 'flap' } },
    { fx: 'click' },
    { tell: t('She holds out a red bicycle light. Some of the bicycle is still attached.', 'Te ofrece una luz roja de bicicleta. Todavía trae un pedazo de bicicleta.'), meanwhile: [{ fx: 'bike' }, { fx: 'see-bike' }] },
    { say: t('For YOU!~ Mommy FOUND it! It was parked!', '¡Para TI!~ ¡Mami se la ENCONTRÓ! ¡Estaba estacionada!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' }, meanwhile: [{ fx: 'far' }] },
    { fx: 'pat' },
    { say: t("There, there! Mommy's FINE! Mommy's never been FINER!", '¡Ya pasó, ya pasó! ¡Mami está BIEN! ¡Mami nunca estuvo MEJOR!'), pose: { body: 'lean', eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'flap' } },
    { tell: t('You had not asked.', 'No habías preguntado nada.') },
    { say: t('Also, there was no last night. Mommy CHECKED.', 'Y anoche no existió. Mami ya REVISÓ.'), pose: { eyes: 'away', mouth: 'smile', ant: 'up' } },
    { ask: [
      { t: t("I didn't say anything.", 'Yo no dije nada.'), then: [{ say: t('GOOD! Keep not saying it!', '¡BIEN! ¡Sigue sin decirlo!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'twitch', wings: 'flap' } }] },
      { t: t('You were telling me something.', 'Me estabas contando algo.'), do: { trust: 1 }, then: [{ say: t('Me? I hardly ever TALK.', '¿Yo? Si yo casi no HABLO.'), pose: { eyes: 'fluster', mouth: 'open', ant: 'up', blush: 0.8 } }] },
      { t: t("You don't have to do all this.", 'No hace falta que hagas todo esto.'), do: { att: 1 }, then: [{ say: t("All WHAT? This is Mommy's resting FACE!", '¿Todo QUÉ? ¡Esta es la cara de Mami en REPOSO!'), pose: { eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'flap' } }] },
    ] },
    { say: t('CARDS! Quick! Before it gets quiet!', '¡CARTAS! ¡Rápido! ¡Antes de que haya silencio!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open' } },
  ],
  enterAgain: [
    { fx: 'wheel' }, { pose: { body: 'gone', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    { tell: t('3:04. She is outside, very straight. This time there is more bicycle.', 'Las 3:04. Ella está afuera, muy derecha. Esta vez hay más bicicleta.') },
    { fx: 'window-open' }, { fx: 'wind' }, { pose: { body: 'sit', wings: 'flap' }, ms: 300 }, { fx: 'bike' },
    { say: t('SAME lipstick! Mommy wrote to the COMPANY! They swore on their MOTHERS!~', '¡El MISMO labial! ¡Mami le escribió a la EMPRESA! ¡Lo juraron por su MADRE!~'), near: 'shout', pose: { body: 'lean', wings: 'open' } },
    { tell: t('Every part of her is smiling. One antenna keeps an eye on the back of her hand.', 'Le sonríe todo el cuerpo. Una antena no le quita el ojo al dorso de su mano.'), meanwhile: [{ fx: 'window-shut' }] },
    { say: t('And there was STILL no last night! Mommy checked TWICE!', '¡Y anoche SIGUE sin existir! ¡Mami revisó DOS veces!'), pose: { eyes: 'away', mouth: 'smile', ant: 'up' } },
    { say: t("I remember how tonight goes. It WON'T.", 'Me acuerdo de lo que pasa hoy. Hoy NO pasa.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'open' } },
  ],
  before: [null, [
    { say: t('TOAST!~ Who wants SECONDS? Mommy already had the firsts! All SEVEN!', '¡PAN TOSTADO!~ ¿Quién quiere REPETIR? ¡Mami ya se comió los primeros! ¡Los SIETE!'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'droop', wings: 'flap' }, meanwhile: [{ at: 0.4 }, { fx: 'toaster' }] },
    { fx: 'click' },
    { tell: t('She leans over the toaster to see if it is done. Her whole face turns orange.', 'Se asoma a la tostadora para ver si ya está. Se le pone toda la cara anaranjada.'), pose: { body: 'lean', eyes: 'wide', look: 'table', mouth: 'smile' } },
    { say: t('Heating. Two beds. Is this a HOTEL?', 'Calefacción. Dos camas. ¿Esto es un HOTEL?'), pose: { eyes: 'wide', look: 'table', mouth: 'open', ant: 'up', wings: 'calm' } },
    { tell: t('You have to say her name twice before she looks up.', 'Tienes que decir su nombre dos veces para que levante la vista.'), meanwhile: [{ at: 0.9 }, { pose: { eyes: 'wide', ant: 'twitch' } }] },
    { say: t('Cards! Yes! Where were we? WHO were we?', '¡Cartas! ¡Sí! ¿En qué íbamos? ¿QUIÉNES éramos?'), pose: { body: 'sit', eyes: 'happy', mouth: 'laugh', ant: 'twitch', wings: 'flap' } },
  ], [
    { pose: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'calm', wings: 'calm' }, ms: 400 },
    { tell: t('The bicycle light goes on blinking. Nobody has told it.', 'La luz de la bicicleta sigue parpadeando. Nadie le avisó.'), meanwhile: [{ fx: 'see-bike' }] },
    { fx: 'far' },
    { if: { again: true }, then: [
      { write: t('some corrections. the list is getting shorter.', 'unas correcciones. la lista va bajando.'), pose: { eyes: 'calm', ant: 'calm' } },
      { write: t("it's mostly bicycle.", 'casi todo es bicicleta.') },
    ], else: [
      { write: t('some corrections.', 'unas correcciones.'), pose: { eyes: 'calm', ant: 'calm' } },
      { write: t('the bicycle light was stolen. so was the string of lights.', 'la luz de la bicicleta es robada. la tira de luces también.') },
      { write: t('leaves are not money.', 'las hojas de árbol no son dinero.'), pose: { eyes: 'away' } },
      { write: t('i have nothing against the fridge.', 'no tengo nada contra el refrigerador.') },
    ] },
    { if: { flag: 'thanked' }, then: [{ write: t("the fridge saw my face when you said thank you. she's good at keeping things.", 'el refrigerador me vio la cara cuando dijiste gracias. sabe guardar las cosas.'), pose: { eyes: 'away', ant: 'up' } }] },
    { if: { again: true },
      then: [{ write: t('i said love you thirty-one times again. the lamp got one watt of it.', 'otra vez dije te quiero treinta y una veces. a la lámpara le tocó un watt.'), pose: { eyes: 'calm', ant: 'calm' } }],
      else: [{ write: t('i said love you thirty-one times. most of those were the lamp.', 'dije te quiero treinta y una veces. casi todas eran para la lámpara.'), pose: { eyes: 'calm', ant: 'calm' } }] },
    { write: t('there was a last night.', 'anoche sí existió.'), pose: { eyes: 'calm', ant: 'droop' } },
    { wait: 900 },
    { if: { flag: 'liedByCandle' }, then: [
      { write: t('anything from your side?', '¿algo de tu parte?'), pose: { ant: 'calm' } },
      { ask: [
        { t: t('I lied about the card.', 'Te mentí con la carta.'), do: { trust: 1 }, then: [{ write: t('i know. i was holding it.', 'ya sé. la tenía yo.'), pose: { eyes: 'happy', ant: 'up' } }] },
        { t: t('No corrections.', 'Ninguna corrección.'), then: [
          { write: t('ok.', 'ok.'), pose: { eyes: 'calm' } },
          { tell: t('One antenna stays up a little longer than the other.', 'Una antena se queda arriba un poco más que la otra.') },
        ] },
      ] },
    ], else: [{ write: t('none from you. not for last night, anyway.', 'de tu parte, ninguna. al menos de anoche.'), pose: { eyes: 'calm', ant: 'up' } }] },
    { tell: t('She puts two fingers where the smile was.', 'Se pone dos dedos donde estaba la sonrisa.'), pose: { eyes: 'calm', ant: 'droop', wings: 'fold', hands: 'hush', look: 'table' } },
    { write: t('i used to have one.', 'antes tenía una.'), pose: { eyes: 'away', ant: 'calm' } },
    { write: t('i went to bed with a mouth and woke up with wings.', 'me dormí con boca y desperté con alas.') },
    { write: t("nobody tells you it's a trade.", 'nadie te avisa que es un trueque.') },
    { if: { wingsAtMost: 2 },
      then: [{ write: t('they were very good wings. from the left they still are.', 'eran muy buenas alas. del lado izquierdo todavía lo son.'), pose: { eyes: 'calm', wings: 'open' } }],
      else: [{ write: t("they're very good wings, though.", 'eso sí, son muy buenas alas.'), pose: { eyes: 'happy', wings: 'open' } }] },
    { write: t("no mouth, so i can't refill. what i have is what i have.", 'sin boca no puedo recargar. lo que tengo es lo que tengo.'), pose: { eyes: 'calm', wings: 'calm' } },
    { write: t("i spent some of it on a landlord. i'd like that part back.", 'gasté una parte en un casero. esa sí me gustaría recuperarla.'), pose: { eyes: 'closed' } },
    { write: t('anyway. cards. no bets.', 'en fin. cartas. sin apuestas.'), pose: { eyes: 'calm', ant: 'up' } },
  ]],
  won: [null, toast, null],
  // Night 1 said: "The light goes out. The kiss stays on the glass." True for any number of lights, also none (sweater).
  lost: [null, [
    { pose: { body: 'lean', eyes: 'wide', ant: 'right' }, ms: 300 },
    { tell: t('Out of habit, she leaned in to kiss the bulbs. With what?', 'Por costumbre, se inclinó a besar los focos. ¿Con qué?') },
    { tell: t('There is no kiss on the glass. You both look for it.', 'En el vidrio no hay ningún beso. Lo buscan de todos modos.'), pose: { body: 'sit', look: 'lamp', eyes: 'wide' }, meanwhile: [{ fx: 'see-bulbs' }] },
    { fx: 'far' },
    { pose: { body: 'sit', eyes: 'calm', ant: 'droop' }, ms: 300 },
    ...toast,
  ], null],
  leave: [
    { tell: t('She takes a folded page out of her sleeve. Your moth guide is missing one just like it.', 'Se saca de la manga una hoja doblada. A tu guía de polillas le falta una igualita.'), pose: { eyes: 'calm', ant: 'droop', item: 'page' }, meanwhile: [{ fx: 'page' }, { at: 0.62 }, { show: 'guide' }, { pose: { eyes: 'calm', look: 'paper' } }] },
    { tell: t('It says: "Luna moth. Adults have no mouth. They live for about a week."', 'Dice: "Polilla luna. Los adultos no tienen boca. Viven más o menos una semana."') },
    { wait: 900 },
    { write: t("that's my cousin in the photo. it's not her best side.", 'la de la foto es mi prima. no es su mejor perfil.'), pose: { eyes: 'away', ant: 'calm' } },
    { tell: t('You count on your fingers. She lets you get to six. Then she taps the margin.', 'Cuentas con los dedos. Ella te deja llegar a seis. Después toca el margen de la hoja.'), pose: { eyes: 'calm' }, meanwhile: [{ at: 0.72 }, { pose: { eyes: 'calm', hands: 'point', look: 'paper' } }, { wait: 300 }, { fx: 'tap-page' }] },
    { write: t('they counted the ones under lamps. nobody counted the ones who left.', 'contaron a las que estaban bajo las lámparas. nadie contó a las que se fueron.'), pose: { eyes: 'calm', ant: 'up', hands: 'point' } },
    { wait: 1200 },
    { write: t('we keep our backs to the sky so we know which way is up.', 'volamos de espaldas al cielo. así sabemos dónde es arriba.'), pose: { ant: 'calm' } },
    { show: null },
    { tell: t('You look up at the string of lights.', 'Miras hacia arriba, a la tira de luces.'), meanwhile: [{ fx: 'see-bulbs' }, { pose: { look: 'lamp', eyes: 'calm' } }] },
    { write: t('you and i hung one in your bedroom.', 'tú y yo colgamos uno en tu cuarto.') },
    { wait: 900 },
    { write: t("it's a nice sky. it's a bit low.", 'es un cielo bonito. está un poco bajo.'), pose: { eyes: 'closed', wings: 'open' } },
    { fx: 'far' }, { fx: 'window-open' }, { pose: { body: 'turn', eyes: 'calm', ant: 'right', wings: 'calm' }, ms: 400 },
    { tell: t('She picks up the bicycle light. On the sill she stops.', 'Ella agarra la luz de la bicicleta. En la ventana se detiene.'), meanwhile: [{ fx: 'no-bike' }, { fx: 'wind' }, { at: 0.5 }, { fx: 'to-window' }, { fx: 'see-window' }] },
    // She asks it with her back to you.
    { write: t("there's one more correction. i can't finish it.", 'falta una corrección. no me sale.'), pose: { body: 'turn', ant: 'droop', wings: 'calm' } },
    { wait: 900 },
    { write: t("if i don't have a mouth, what have i been doing to your lights?", 'si no tengo boca, ¿qué les he estado haciendo a tus luces?'), pose: { body: 'turn', ant: 'flat', wings: 'fold' }, meanwhile: [{ fx: 'near' }] },
    { wait: 2600 },
    { tell: t('She does not wait for an answer. You do not have one.', 'Ella no espera la respuesta. Tú tampoco la tienes.'), meanwhile: [{ at: 0.45 }, { pose: { body: 'gone' } }] },
    { wait: 600 },
    { tell: t('Down in the street a small red light finds its bicycle. Somebody switches it off.', 'Abajo, en la calle, una lucecita roja encuentra su bicicleta. Alguien la apaga.'), meanwhile: [{ fx: 'see-window' }, { fx: 'red-dot' }] },
    { fx: 'far' }, { fx: 'dawn' },
    { tell: t('You start putting out your own lights, one by one.', 'Empiezas a apagar tus luces, una por una.') },
    { fx: 'bulb' }, { fx: 'bulb' }, { fx: 'bulb' }, { fx: 'bulb' }, { fx: 'bulb' }, // only for the eyes: tomorrow they are all back
    { tell: t('You get as far as the last.', 'Llegas hasta la última.') },
    { ask: [
      { t: t('Put out the last one', 'Apagar la última'), then: [{ tell: t('A quarter turn would do it. Your hand does not do it.', 'Basta un cuarto de vuelta. Tu mano no lo hace.') }] },
      { t: t('Leave it on', 'Dejarla prendida'), then: [{ tell: t('You leave it on. It is not for her.', 'La dejas prendida. No es por ella.') }] },
    ] },
  ],
  leaveAgain: [
    { fx: 'page' }, { show: 'guide' },
    { tell: t('She gives you the page again. The folds have gone soft.', 'Te da la hoja otra vez. Los dobleces ya están gastados.') },
    { write: t('still my cousin. still not her best side.', 'sigue siendo mi prima. sigue sin ser su mejor perfil.'), pose: { eyes: 'away', ant: 'calm' } },
    { show: null },
    { tell: t('You both look up at the lights. Neither of you writes anything.', 'Miran las luces al mismo tiempo. Nadie escribe nada.'), pose: { eyes: 'calm', look: 'lamp' }, meanwhile: [{ fx: 'see-bulbs' }] }, { fx: 'far' },
    { write: t('i know how it ends now. i still want to see what you pick.', 'ya sé cómo termina. aun así quiero ver qué eliges.'), pose: { body: 'turn', eyes: 'calm', ant: 'right' } },
    { fx: 'no-bike' }, { fx: 'no-wheel' }, { fx: 'window-open' }, { pose: { body: 'gone' }, ms: 900 },
    { tell: t('Down in the street somebody puts a bicycle back together. It takes until dawn.', 'Abajo, en la calle, alguien vuelve a armar una bicicleta. Tarda hasta el amanecer.'), meanwhile: [{ fx: 'see-window' }, { fx: 'red-dot' }, { at: 0.5 }, { fx: 'dawn' }] },
    { fx: 'far' },
    { tell: t('You put your hand on the last bulb. It is steadier than last week. The bulb stays on.', 'Pones la mano en el último foco. Tiembla menos que la semana pasada. El foco sigue prendido.'), meanwhile: [{ fx: 'that-bulb' }] },
  ],
  /** Hand 1 and the start of hand 2: everything about her is acting, at double speed. */
  barks: {
    deal: [
      { say: t('No PAUSES tonight! Pauses are where people think!', '¡Hoy sin PAUSAS! ¡En las pausas la gente piensa!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'flap' } },
      { say: t("Mommy's being completely NORMAL tonight. Mommy PRACTICED.", 'Hoy Mami está completamente NORMAL. Hasta lo PRACTICÓ.'), pose: { eyes: 'wide', mouth: 'smile', ant: 'twitch', wings: 'open' } },
      { say: t("Look how fast Mommy deals!~ Mommy can't feel her HANDS!", '¡Mira qué rápido reparte Mami!~ ¡Ya no siente las MANOS!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'flap' } },
      { say: t("Ready? Mommy's READY! Mommy's been ready on your ROOF since sunset!", '¿Empezamos? ¡Mami ya está LISTA! ¡Lleva lista en tu AZOTEA desde el atardecer!'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', body: 'lean' } },
      { say: t('Good LAMPY! GOOD! Very good! What did you DO?', '¡Esa es mi LAMPARITA! ¡ESA! ¡Muy bien! ¿Qué HICISTE?'), pose: { eyes: 'wide', mouth: 'laugh', ant: 'twitch', wings: 'flap' } },
    ],
    last: [
      { say: t("Mommy's smiling behind these!~ You have Mommy's WORD!", '¡Mami está sonriendo aquí atrás!~ ¡Palabra de MAMI!'), pose: { eyes: 'wide', ant: 'up', wings: 'open' } },
      { say: t('Quick! If it goes quiet I start MEANING things!', '¡Rápido! ¡Si hay silencio empiezo a hablar en SERIO!'), pose: { eyes: 'away', ant: 'twitch', wings: 'flap' } },
      { say: t("Two cards! I'm so relaxed the TABLE is shaking!", '¡Dos cartas! ¡Estoy tan tranquila que tiembla la MESA!'), pose: { eyes: 'happy', ant: 'twitch', wings: 'flap' } },
      { say: t("Don't you give Mommy the CANDLE look. Put it AWAY.", 'No le pongas a Mami esos ojos de VELA. GUÁRDALOS.'), pose: { eyes: 'away', ant: 'up', wings: 'fold' } },
    ],
    youTook: [
      { say: t('YES! I mean no! I mean poor YOU! Yes!', '¡SÍ! ¡Digo, no! ¡Digo, pobre de TI! ¡Sí!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open' } },
      { say: t("Mommy's devastated for you.~ Look at her DEVASTATED wings.", 'A Mami se le parte el ALMA.~ Mírale las alas. DESTROZADAS.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'flap' } },
      { say: t('Two presents in one night! And what did MOMMY get? No, no. Your FACE is enough!', '¡Dos regalos en una noche! ¿Y a MAMI qué le tocó? No, no. ¡Con verte la CARA le basta!'), pose: { eyes: 'sly', mouth: 'smile', ant: 'up', body: 'lean' } },
      { say: t('Cheer up, sweetie! The bicycle light is WINKING at you!', '¡Arriba ese ánimo, mi cielo! ¡La luz de la bici te guiña el OJO!'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'open' } },
    ],
    youDodged: [
      { say: t("Nervous? That's DEW. I was outside.", '¿Nervios? Es ROCÍO. Estuve afuera.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'twitch' } },
      { say: t('Keep it! We have cards at HOME!', '¡Quédatela! ¡Hay cartas en la CASA!'), pose: { eyes: 'away', mouth: 'grin', ant: 'droop' } },
      { say: t("Nothing's WRONG! Ask Mommy what's wrong! NOTHING!", '¡A Mami no le pasa NADA! ¡Pregúntale qué le pasa! ¡NADA!'), pose: { eyes: 'cross', mouth: 'laugh', ant: 'flat', wings: 'fold' } },
      { say: t('That was a TEST! You passed! I hate tests!', '¡Era una PRUEBA! ¡La pasaste! ¡Odio las pruebas!'), pose: { eyes: 'closed', mouth: 'smile', wings: 'fold' } },
    ],
    called: [
      { of: 1, say: t('You caught ONE of us. The others are furious.', 'Atrapaste a UNA de nosotras. Las demás están furiosas.'), pose: { eyes: 'cross', mouth: 'wobble', ant: 'flat', wings: 'flap' } },
      { of: 2, say: t('You caught TWO of us. The third one is taking NOTES.', 'Atrapaste a DOS de nosotras. La tercera está tomando NOTA.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'flat', wings: 'fold' } },
      { say: t("I'm not overdoing it! THIS is overdoing it!", '¡No estoy exagerando! ¡ESTO es exagerar!'), pose: { eyes: 'fluster', mouth: 'laugh', ant: 'twitch', wings: 'flap' } },
      { of: 1, say: t("That part is new. It's still in TRAINING.", 'Esa parte es nueva. Sigue en ENTRENAMIENTO.'), pose: { eyes: 'away', mouth: 'smirk', wings: 'fold' } },
    ],
    sheTook: [
      { say: t('I MEANT that! I mean everything! All the time!', '¡Fue a PROPÓSITO! ¡Todo es a propósito! ¡Siempre!'), pose: { eyes: 'wide', mouth: 'grin', ant: 'droop' } },
      { say: t('Perfect. It goes with my other good DECISIONS.', 'Perfecto. Va con mis otras buenas DECISIONES.'), pose: { eyes: 'away', mouth: 'smile', wings: 'droop' } },
      { say: t('THERE you are! Mommy was worried SICK! For a whole MINUTE!', '¡AHÍ estás! ¿Estas son HORAS de llegar? ¡Mami envejeció un MINUTO!'), pose: { eyes: 'cross', mouth: 'open', ant: 'flat' } },
    ],
    sheDodged: [
      { say: t("Effortless!~ Mommy's EXHAUSTED!", '¡Y sin DESPEINARSE!~ ¡Mami está AGOTADA!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'droop', wings: 'flap' } },
      { say: t('Did you see MOMMY?~ DESCRIBE her. No rush.', '¿Viste a MAMI?~ DESCRÍBELA. No hay prisa.'), pose: { eyes: 'wide', mouth: 'open', ant: 'up', body: 'lean' } },
      { say: t('Mommy would take a bow, but something might come OFF.', 'Mami haría una reverencia, pero se le puede CAER algo.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    ],
    won: [
      { say: t('Winning looks good on you. Now give it BACK.', 'Ganar te queda bien. Ahora REGRÉSAMELO.'), pose: { eyes: 'sly', mouth: 'grin', ant: 'flat', wings: 'fold' } },
      { say: t("I'm clapping on the INSIDE. It's very loud in here.", 'Estoy aplaudiendo por DENTRO. Aquí adentro hay un escándalo.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'twitch', wings: 'fold' } },
      { say: t('You won? When? Mommy was busy being FINE.', '¿Ganaste? ¿Cuándo? Mami estaba ocupada estando BIEN.'), pose: { eyes: 'away', mouth: 'grin', ant: 'droop' } },
    ],
    lost: [
      { say: t('Mommy could just eat you UP!~ But Mommy already ATE!', '¡Mami te comería a BESOS!~ ¡Pero ya COMIÓ!'), pose: { eyes: 'wide', mouth: 'grin', ant: 'right', wings: 'open' } },
      { say: t("So THIRSTY! Mommy's having the time of her LIFE!", '¡Qué SED! ¡Mami la está pasando como NUNCA!'), pose: { eyes: 'away', mouth: 'laugh', ant: 'right', wings: 'droop' } },
      { say: t("YUM! That's what people say, isn't it? YUM!", '¡ÑAM! Así dice la gente, ¿no? ¡ÑAM!'), pose: { eyes: 'wide', mouth: 'open', ant: 'right', body: 'lean' } },
      { say: t('Come to MOMMY, gorgeous!~ Not YOU, lampy. Well.', '¡Ven con MAMI, preciosa!~ TÚ no, lamparita. Bueno.'), pose: { eyes: 'sly', mouth: 'smile', ant: 'right', body: 'lean' } },
    ],
    fed: [
      { write: t('sorry about the noise. that was me.', 'perdón por el ruido. era yo.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' } },
      { write: t('thank you. i was stuck on high.', 'gracias. me había trabado en el máximo.'), pose: { eyes: 'closed', mouth: 'flat', ant: 'droop', wings: 'calm' } },
    ],
    thrice: [
      { say: t("When's the WEDDING? Mommy's crying! She bought you a TOASTER!", '¿Para cuándo la BODA? ¡Mami ya está llorando! ¡Les compró una TOSTADORA!'), pose: { eyes: 'cross', mouth: 'grin', ant: 'flat', wings: 'flap' } },
      { say: t('The OTHER cards can see you, you know!', '¡Oye! ¡Las OTRAS cartas te están viendo!'), pose: { eyes: 'wide', mouth: 'laugh', ant: 'twitch', wings: 'open' } },
    ],
    asks: [
      { say: t("Blink if it's bad. TWICE if you're proud of MOMMY.", 'Parpadea si es mala. DOS veces si MAMI es tu orgullo.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'up', body: 'lean' } },
      { say: t("Is it th... NO. We don't ask like that anymore.", '¿Es...? NO. Ya no preguntamos así.'), pose: { eyes: 'away', mouth: 'wobble', ant: 'droop' } },
      { say: t("I'm just TOUCHING it. People touch cards. It's normal.", 'Solo la estoy TOCANDO. La gente toca cartas. Es normal.'), pose: { eyes: 'happy', mouth: 'smile', ant: 'twitch', wings: 'flap' } },
      { say: t("Hold on or let go! I'm no good at BETWEEN!", '¡O la agarras o la sueltas! ¡Lo de en MEDIO no se me da!'), pose: { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'flap' } },
    ],
  },
};
