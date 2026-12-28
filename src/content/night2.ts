import { t } from './t.ts';
import type { NightScript } from './types.ts';

/**
 * She has practised lying all day with one part of herself. No text here may say or show which one: the game picks it.
 * What her mouth claims about the pigeon on the way in, her own hand corrects on the way out.
 * Body note: ant 'right' means her antennae lean to the window. Only near the moon, at the bulbs and on the way out.
 * Mommy or I: she arrives startled (I), covers it with fussing (Mommy). After the power cut she is startled again: only I.
 * The goodbye goes to the lamp, the pat lands on you. In the second week she does both on purpose.
 * Carried on from night 1: the leaf is how she pays, your spoon is her mirror, "I never forget a floor".
 * Planted for later: from tonight the chair is hers (night 5). In the second week the neighbour is a friend.
 */
export const night2: NightScript = {
  id: 2,
  title: t('Practice', 'Ensayo general'),
  clock: '3:04',
  enter: [
    { pose: { body: 'gone' } },
    { fx: 'thud' },
    { tell: t('3:04. You hear her arrive. So does your neighbor, one floor down. It is his window.', 'Las 3:04. La oyes llegar. Tu vecino de abajo también. Es la ventana de él.') },
    { tell: t('He shouts for a while. You can make out "lights" and "leaf".', 'Él grita un buen rato. Alcanzas a entender "luces" y "hoja".') },
    { fx: 'curtain' }, { pose: { body: 'gone', eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'fold' } }, { fx: 'tap' },
    { tell: t("Then a tap on your own glass, very dignified. She is wearing half a curtain. It isn't yours.", 'Después tocan en tu vidrio, con mucha dignidad. Ella trae puesta media cortina. No es tuya.'), meanwhile: [{ at: 0.8 }, { fx: 'window-open' }] },
    { say: t("I counted SIX floors! Nobody told me the ground floor doesn't count.", '¡Conté SEIS pisos! Nadie me dijo que la planta baja no cuenta.'), pose: { body: 'sit', eyes: 'cross', mouth: 'open', ant: 'droop', wings: 'flap' } },
    { ask: [
      { t: t('Are you okay?', '¿Estás bien?'), do: { att: 1 }, then: [{ say: t("I'm FINE. His window wants a lawyer.", 'Yo, PERFECTA. Su ventana quiere un abogado.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'droop', wings: 'fold' } }] },
      { t: t('What took you so long?', '¿Por qué tardaste tanto?'), then: [{ say: t('He has a television. It said NEXT EPISODE.', 'Tiene una tele. Decía SIGUIENTE EPISODIO.'), pose: { eyes: 'away', mouth: 'smile', ant: 'up', wings: 'calm' } }] },
      { t: t('He wants his lights back.', 'Quiere que le regreses sus luces.'), then: [{ say: t('Then I want my LEAF back.', 'Entonces que me regrese mi HOJA.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' } }] },
    ] },
    { say: t("You'll catch a COLD like that, sweetie.~ Where's your CURTAIN?", '¡Tápate, mi cielo, que hace FRÍO!~ ¿Y tu CORTINA?'), pose: { body: 'lean', eyes: 'wide', mouth: 'open', ant: 'twitch', wings: 'fold' } },
    { fx: 'window-shut' },
    { tell: t('The chair is free tonight. The laundry is on the floor, still in the shape of a chair.', 'Esta noche la silla está libre. La ropa está en el piso, todavía con forma de silla.') },
    { say: t('My, MY.~ Who cleared a chair for Mommy? Was it the LAMP?', 'Mira NADA más.~ ¿Quién le hizo lugar a Mami? ¿Fue la LÁMPARA?'), pose: { body: 'sit', eyes: 'sly', mouth: 'smirk', ant: 'up', wings: 'open' } },
    { say: t('Mommy practiced lying all day. On a pigeon. He CONFESSED.', 'Mami pasó el día practicando mentiras con una paloma. La paloma CONFESÓ.'), pose: { body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'open' } },
    { say: t('One part of Mommy is a PROFESSIONAL now. Stop looking at me in general.', 'Una parte de Mami ya es PROFESIONAL. Deja de verme. Así, en general.'), pose: { eyes: 'wide', mouth: 'smirk', ant: 'twitch', wings: 'flap' } },
    { pose: { eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' }, ms: 700 },
    { tell: t('She sits very still. Something on her is lying. It could be the curtain.', 'Se queda muy quieta. Algo en ella está mintiendo. Podría ser la cortina.') },
    { say: t("These tails are for lying to bats. You're PRACTICE.", 'Las puntas de mis alas son para engañar murciélagos. Contigo solo PRACTICO.'), pose: { eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' } },
  ],
  enterAgain: [
    { pose: { body: 'gone' } },
    { tell: t('3:04. No crash this week. One floor down your neighbor says: "Oh. It\'s you."', 'Las 3:04. Esta semana no hay golpe. Abajo, tu vecino dice: "Ah. Eres tú."') },
    { fx: 'curtain' }, { pose: { body: 'gone', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'fold' } }, { fx: 'tap' }, { fx: 'window-open' },
    { tell: t('She climbs in wearing the whole curtain. He gave her the other half.', 'Ella entra con la cortina completa. Él le regaló la otra mitad.') },
    { say: t("We only watched ONE episode.~ He cried. Mommy's made of STEEL.", 'Vimos UN solo episodio.~ Él lloró. Mami es de ACERO.'), pose: { body: 'sit', eyes: 'sad', mouth: 'grin', ant: 'droop', wings: 'fold' } },
    { ask: [
      { t: t("How's the pigeon?", '¿Cómo está la paloma?'), then: [{ say: t('He stayed to the end!~ Mommy was standing on his FOOT.', '¡Se quedó hasta el final!~ Mami le estaba pisando una PATA.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'twitch', wings: 'open' } }] },
      { t: t('What did you practice?', '¿Y qué practicaste?'), then: [{ say: t('IGNORING you. All day. Watch.', 'IGNORARTE. Todo el día. Mira.'), pose: { body: 'lean', eyes: 'wide', mouth: 'flat', ant: 'up', wings: 'open' } }] },
    ] },
    { fx: 'window-shut' },
    { say: t("Mommy's already SEEN this episode, lampy. You lose.", 'Este episodio Mami ya lo VIO, lamparita. Pierdes tú.'), pose: { body: 'sit', eyes: 'sly', mouth: 'smirk', ant: 'twitch', wings: 'calm' } },
  ],
  before: [null, [
    { fx: 'flicker' },
    { tell: t('The lamp and the string share one old socket. It quits.', 'La lámpara y las lucecitas comparten un contacto viejo. El contacto renuncia.') },
    { fx: 'power-off' }, { fx: 'silence' },
    { pose: { body: 'sit', eyes: 'calm', stare: true, mouth: 'flat', ant: 'calm', wings: 'calm' }, ms: 500 },
    { tell: t('Dark. Her wings stop. One finger moves through the dust on the table.', 'Oscuridad. Sus alas se detienen. Un dedo se mueve por el polvo de la mesa.') },
    { if: { again: true },
      then: [{ write: t('same face. still a good one.', 'la misma cara. sigue siendo de las bonitas.'), on: 'table' }],
      else: [{ write: t("oh. you have a face. it's a good one.", 'ah. sí tienes cara. y es de las bonitas.'), on: 'table' }] },
    { wait: 1200 },
    { tell: t('It lasts four seconds.', 'Dura cuatro segundos.') },
    { fx: 'power-on' }, { fx: 'music' },
    { say: t("DARK! Horrible! What did I write? I didn't write ANYTHING!", '¡Qué OSCURO! ¡Qué horror! ¿Qué escribí? ¡No escribí NADA!'), pose: { eyes: 'wide', mouth: 'laugh', ant: 'twitch', wings: 'flap', blush: 0.7 } },
    { tell: t('She wipes the table with her whole arm.', 'Ella limpia la mesa con todo el brazo.'), meanwhile: [{ at: 0.2 }, { fx: 'wipe' }] },
    { ask: [
      { t: t('You wrote that I have a face.', 'Escribiste que tengo cara.'), then: [{ say: t("EVERYBODY has a face. Don't let it go to your head.", 'TODO el mundo tiene cara. Que no se te suba a la cabeza.'), pose: { eyes: 'away', mouth: 'pout', ant: 'up', wings: 'fold' } }] },
      { t: t('You looked calm.', 'Te veías tranquila.'), do: { trust: 1 }, then: [{ say: t('Calm? I was FROZEN with terror. Look at me shake.', '¿Tranquila? Estaba PARALIZADA de terror. Mira cómo tiemblo.'), pose: { eyes: 'calm', mouth: 'wobble', ant: 'calm', wings: 'calm' } }] },
      { t: t('Unplug it again?', '¿Desconecto la lámpara otra vez?'), then: [
        { say: t("Don't you DARE.", 'Ni se te OCURRA.'), pose: { eyes: 'away', mouth: 'open', ant: 'up', wings: 'open' } },
        { tell: t('Her foot is on the cable.', 'Está pisando el cable.') },
      ] },
    ] },
  ], [
    { fx: 'moon' }, { pose: { body: 'back', eyes: 'calm', mouth: 'flat', ant: 'flat', wings: 'fold' }, ms: 900 },
    { if: { again: true },
      then: [
        { tell: t('The moon fills the whole window behind her. She gets down behind her cards.', 'La luna ocupa toda la ventana detrás de Lumi. Ella se agacha detrás de sus cartas.'), meanwhile: [{ at: 0.7 }, { pose: { body: 'low', eyes: 'wide' } }] },
        { say: t("If it asks, Mommy's not home. The light's on by ITSELF.", 'Si pregunta, dile que Mami no ESTÁ. La luz se prendió SOLA.'), pose: { body: 'low', eyes: 'wide', mouth: 'flat', ant: 'flat', wings: 'fold' } },
      ],
      else: [
        { tell: t('The moon fills the whole window behind her. She is not going to mention it.', 'La luna ocupa toda la ventana detrás de Lumi. Ella ni piensa mencionarla.') },
        { say: t("Don't look at the moon. It's borrowed light. It doesn't even PLUG IN.", 'No mires la luna. Es luz prestada. Ni siquiera se CONECTA.'), pose: { body: 'back', eyes: 'away', mouth: 'pout', ant: 'flat', wings: 'fold' } },
        { ask: [
          { t: t('Do you two know each other?', '¿Ustedes dos se conocen?'), then: [{ say: t("We've met. It was going through a PHASE.", 'Nos conocemos. Andaba en una de sus FASES.'), pose: { eyes: 'cross', mouth: 'flat', ant: 'twitch' } }] },
          { t: t("It's beautiful tonight.", 'Hoy está preciosa.'), then: [{ say: t("It's a rock with good PRESS.", 'Es una piedra con buena PRENSA.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'flat' } }] },
          { t: t('Are you jealous?', '¿Tienes celos?'), then: [{ say: t("Jealous? Look at its SKIN. No. DON'T look.", '¿Celos? Mírale la PIEL. No. NO la mires.'), pose: { eyes: 'wide', mouth: 'open', ant: 'twitch', wings: 'open' } }] },
        ] },
      ] },
    { pose: { body: 'turn', eyes: 'calm', mouth: 'smile', ant: 'right', wings: 'calm' }, ms: 900 },
    { tell: t('She takes out your spoon and checks her lipstick. The spoon is full of moon.', 'Ella saca tu cuchara y se revisa el labial. La cuchara está llena de luna.'), meanwhile: [{ at: 0.3 }, { show: 'spoon' }] },
    { wait: 700 }, { show: null },
    { say: t('What? I had something in my TEETH. Deal!', '¿Qué? Tenía algo en los DIENTES. ¡Reparte!'), near: 'shout', pose: { body: 'sit', eyes: 'wide', mouth: 'grin', ant: 'right', wings: 'fold' } },
  ]],
  won: [
    [{ say: t('Great. You found the lie. Now I have to MOVE it.', 'Qué bonito. Encontraste la mentira. Ahora la tengo que MUDAR.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' } }],
    [{ tell: t('She folds her curtain very slowly, so you can see how fine she is.', 'Ella dobla su cortina muy despacio, para que veas que no le dolió.'), meanwhile: [{ at: 0.6 }, { fx: 'no-curtain' }] }],
    [{ say: t("I let you have that one. In case it's your BIRTHDAY.", 'Esa te la regalé. Por si es tu CUMPLEAÑOS.'), pose: { eyes: 'away', mouth: 'smile', ant: 'droop', wings: 'droop' } }],
  ],
  lost: [
    [{ tell: t('It is a little darker now. She fidgets a little less.', 'Ahora está un poco más oscuro. Ella se mueve un poco menos.') }],
    [{ say: t('Thank you, thank you!~ Mommy brought her own CURTAIN.', '¡Gracias, gracias!~ Mami trajo su propio TELÓN.'), pose: { body: 'low', eyes: 'closed', mouth: 'grin', ant: 'up', wings: 'open' } }],
    null,
  ],
  leave: [
    { fx: 'dawn' },
    { tell: t('The roofs turn gray. She puts the curtain around her shoulders like a coat. It is hers now.', 'Los techos se ponen grises. Ella se echa la cortina en los hombros, como un abrigo. Ya es suya.'), meanwhile: [{ at: 0.6 }, { fx: 'curtain' }] },
    { say: t('Will you be here tomorrow? The LAMP wants to know.', '¿Mañana vas a estar aquí? La LÁMPARA quiere saber.'), pose: { body: 'turn', eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'fold' } },
    { id: 'tomorrow', ask: [
      { t: t("I'll be here.", 'Aquí voy a estar.'), do: { att: 1 }, then: [{ say: t('What a relief!~ She was so NERVOUS. Did you see her wings?', '¡Qué alivio!~ Estaba NERVIOSÍSIMA. ¿Le viste las alas?'), pose: { eyes: 'closed', mouth: 'grin', ant: 'up', wings: 'flap' } }] },
      { t: t('Probably.', 'Probablemente.'), then: [{ say: t("PROBABLY? That's what buses say.", '¿PROBABLEMENTE? Eso dicen los autobuses.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'twitch', wings: 'calm' } }] },
      { t: t('I might be out.', 'Tal vez salga.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { say: t('OUT? Just wait until your LAMP hears about this!', '¿SALIR? ¡Vas a ver cuando se entere tu LÁMPARA!'), pose: { body: 'lean', eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' } },
        { fx: 'wind' },
        { say: t("Mommies don't have tantrums. This is WEATHER.", 'Las mamis no hacen berrinches. Esto es el CLIMA.'), pose: { body: 'low', eyes: 'closed', mouth: 'pout', ant: 'flat', wings: 'flap' } },
        { tell: t('One of your socks lands on the lamp. The whole room turns the color of sock.', 'Un calcetín tuyo cae en la lámpara. Todo el cuarto se pone color calcetín.'), meanwhile: [{ at: 0.2 }, { fx: 'sock' }, { pose: { body: 'low', eyes: 'wide', look: 'lamp', mouth: 'flat', ant: 'left', wings: 'calm' } }] },
        { fx: 'no-sock' }, { pose: { body: 'sit', eyes: 'calm', look: 'table', mouth: 'flat', ant: 'calm' }, ms: 300 },
        { tell: t('Afterward she sorts the socks into pairs. The odd one goes home with her.', 'Después ella acomoda los calcetines por pares. El que sobra se lo lleva.') },
      ] },
    ] },
    { say: t("SIXTH floor.~ The ground one doesn't count. Mommy's LEARNING.", 'SEXTO piso.~ La planta baja no cuenta. Mami está APRENDIENDO.'), pose: { body: 'back', eyes: 'happy', mouth: 'smile', ant: 'right', wings: 'open' } },
    { say: t('LOVE you, lamp!~ The one with the plug! Not the one with the FACE!', '¡TE QUIERO, lámpara!~ ¡La del cable! ¡No la de la CARA!'), pose: { body: 'lean', eyes: 'wide', look: 'lamp', mouth: 'grin', ant: 'twitch', wings: 'flap', blush: 0.7 } },
    { fx: 'pat' },
    { tell: t('She pats the lamp goodbye. The lamp is further left.', 'Se despide de la lámpara con dos palmaditas. La lámpara está más a la izquierda.') },
    { fx: 'window-open' }, { pose: { body: 'gone' }, ms: 700 }, { fx: 'wind' },
    { fx: 'leaf' }, { fx: 'see-leaf' },
    { tell: t('There is a leaf on your table. You look around to see what she bought.', 'Hay una hoja de árbol en tu mesa. Miras alrededor, a ver qué compró.') },
    { write: t("about the pigeon. he walked off in the middle. you didn't.", 'lo de la paloma. se fue a la mitad. tú no.') },
  ],
  leaveAgain: [
    { fx: 'dawn' }, { fx: 'curtain' },
    { say: t("Tomorrow? Don't tell Mommy. Mommy's already BEEN.", '¿Mañana? No le cuentes a Mami. Mami ya ESTUVO ahí.'), pose: { body: 'turn', eyes: 'away', mouth: 'smirk', ant: 'up', wings: 'fold' } },
    { id: 'tomorrow', ask: [
      { t: t('Was I there?', '¿Y yo estaba?'), do: { att: 1 }, then: [{ say: t('EVERYWHERE. It was embarrassing.', 'Por TODOS lados. Qué vergüenza.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'flap' } }] },
      { t: t('I might be out.', 'Tal vez salga.'), do: { no: 1, trust: 1, att: -1 }, then: [
        { say: t("Fine. Then Mommy's having a SMALL tantrum.", 'Bueno. Entonces Mami va a hacer un berrinche CHIQUITO.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'calm' } },
        { tell: t('One sock moves.', 'Se mueve un calcetín.') },
      ] },
    ] },
    { say: t('Tomorrow is the one with the KNOCKING. Act surprised.', 'Mañana toca lo de los GOLPECITOS. Finge sorpresa.'), pose: { body: 'back', eyes: 'sly', mouth: 'smirk', ant: 'twitch', wings: 'open' } },
    { say: t("LOVE you, lamp!~ LOVE you, lampy!~ It's ALPHABETICAL.", '¡TE QUIERO, lámpara!~ ¡TE QUIERO, lamparita!~ Es por orden ALFABÉTICO.'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    { fx: 'pat' },
    { tell: t('The pats start at the other end of the alphabet.', 'Las palmaditas empiezan por el otro lado del abecedario.') },
    { fx: 'window-open' }, { pose: { body: 'gone' }, ms: 700 }, { fx: 'wind' },
    { fx: 'leaf' }, { fx: 'leaf2' }, { fx: 'see-leaf' },
    { tell: t('This time there are two leaves on your table. Prices have gone up.', 'Esta vez hay dos hojas de árbol en tu mesa. Subieron los precios.') },
    { write: t('i know how the week ends. i still count the floors.', 'ya sé cómo termina la semana. aun así cuento los pisos.') },
  ],
  barks: {
    deal: [
      { say: t("The Blackout? Mommy's never MET it. How was that? Too much?", '¿El Apagón? Mami no tiene el GUSTO. ¿Qué tal? ¿Muy exagerado?'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'fold' } },
      { say: t("Look anywhere you like.~ Mommy's lying SOMEWHERE.", 'Mira donde quieras.~ En ALGÚN lado Mami está mintiendo.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'up', wings: 'open' } },
      { say: t('Mommy starts lying NOW. That was the first one.', 'Mami empieza a mentir YA. Esa fue la primera.'), pose: { eyes: 'wide', mouth: 'smile', ant: 'droop', wings: 'calm' } },
      { say: t('Mommy knows BEST, lampy.~ How many is a PAIR?', 'Mami sabe lo que HACE, lamparita.~ ¿Cuántas son un PAR?'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'up', wings: 'flap' } },
      { say: t('LAMPY!~ ...Nothing. Mommy just likes SAYING it.', '¡LAMPARITA!~ ...Nada. Es que a Mami le gusta DECIRLO.'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    ],
    last: [
      { say: t("Your hand's shaking, lampy. Me or the coffee? Say ME.", 'Te tiembla la mano, lamparita. ¿Soy yo o el café? Di que YO.'), pose: { body: 'lean', eyes: 'wide', ant: 'twitch', wings: 'flap' }, fx: 'tremble' },
      { say: t("Two cards left, and I'm only scared of ONE.", 'Quedan dos cartas, y solo UNA me da miedo.'), pose: { eyes: 'away', ant: 'up', wings: 'fold' } },
      { say: t('Mommy practiced this part in the spoon.~ The SPOON lost.', 'Esta parte Mami la practicó con la cuchara.~ Perdió la CUCHARA.'), pose: { eyes: 'sly', ant: 'droop', wings: 'calm' } },
      { say: t('Quietly, please. OUR neighbor is trying to sleep.', 'Sin ruido, por favor. NUESTRO vecino quiere dormir.'), pose: { body: 'low', eyes: 'wide', ant: 'up', wings: 'flap' } },
      { say: t('That thump? The neighbor.~ LOVE you TOO!', '¿Ese golpe? El vecino.~ ¡Yo TAMBIÉN te quiero!'), pose: { eyes: 'happy', ant: 'twitch', wings: 'open' }, fx: 'thud' },
    ],
    youTook: [
      { say: t("Mommy practiced NOT smiling. Look. She's doing it now.", 'Mami practicó para NO sonreír. Mira. Lo está logrando.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'flap' } },
      { say: t('That old thing? Mommy uses it as a COASTER.', '¿Esa? Mami la usa de PORTAVASOS.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'up', wings: 'open' } },
      { say: t("There, there.~ Mommy's never loved you MORE.", 'Ya, ya.~ Mami nunca te había querido TANTO.'), pose: { body: 'lean', eyes: 'happy', mouth: 'pout', ant: 'twitch', wings: 'open' } },
      { say: t("One day you'll THANK Mommy for this.~ Around FIVE.", 'Algún día se lo vas a AGRADECER a Mami.~ Como a las CINCO.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'flap' } },
    ],
    youDodged: [
      { say: t('That lie was still FROZEN in the middle.', 'Esa mentira todavía estaba CONGELADA por dentro.'), pose: { eyes: 'cross', mouth: 'flat', ant: 'droop' } },
      { say: t('The pigeon took that one too. He was GIFTED.', 'La paloma también eligió esa. Tenía un DON.'), pose: { eyes: 'away', mouth: 'smile', ant: 'flat', wings: 'droop' } },
      { say: t("This is my HAPPY face. It's new.", 'Esta es mi cara de ALEGRÍA. Es nueva.'), pose: { eyes: 'cross', mouth: 'wobble', ant: 'flat', wings: 'fold' } },
      { say: t("Why can't you be more like the neighbor's LAMP?", '¿Por qué no puedes ser como la lámpara del VECINO?'), pose: { body: 'back', eyes: 'cross', mouth: 'pout', ant: 'droop', wings: 'fold' } },
      { say: t('Enjoy it. I SAT on that one.', 'Que la disfrutes. En esa me SENTÉ.'), pose: { body: 'turn', eyes: 'away', mouth: 'smirk', ant: 'flat', wings: 'calm' } },
    ],
    called: [
      { of: 1, say: t('That was the understudy. The professional called in SICK.', 'Esa era la suplente. La profesional se reportó ENFERMA.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'twitch', wings: 'fold' } },
      { say: t('But the PIGEON believed it!', '¡Pero la PALOMA se lo creyó!'), pose: { body: 'flop', eyes: 'sad', mouth: 'open', ant: 'droop', wings: 'fold' } },
      { say: t("That wasn't ME! That was MOMMY!", '¡Esa no fui YO! ¡Esa fue MAMI!'), pose: { eyes: 'fluster', mouth: 'hey', ant: 'twitch', wings: 'fold', blush: 1 } },
      { say: t("That was the REHEARSAL! The audience isn't even IN yet!", '¡Eso era el ENSAYO! ¡El público todavía no ENTRA!'), pose: { eyes: 'wide', mouth: 'open', ant: 'flat', wings: 'fold' } },
      { say: t('Look at the CURTAIN! Why does nobody look at the CURTAIN?', '¡Mira la CORTINA! ¿Por qué nadie mira la CORTINA?'), pose: { body: 'back', eyes: 'cross', mouth: 'open', ant: 'droop', wings: 'flap', blush: 0.6 } },
    ],
    sheTook: [
      { say: t("Mommy's adopting this one.~ Look at its little FACE.", 'A esta la adopta Mami.~ Mírale la CARITA.'), pose: { eyes: 'sad', mouth: 'smile', ant: 'droop', wings: 'fold' } },
      { say: t('There it is! My COASTER.', '¡Ahí está! Mi PORTAVASOS.'), pose: { body: 'back', eyes: 'cross', mouth: 'smile', ant: 'flat' } },
      { say: t('Come to MOMMY!~ ...Wrong MOMMY.', '¡Ven con MAMI!~ ...Con OTRA Mami.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'droop', wings: 'flap' } },
    ],
    sheDodged: [
      { say: t("That's called TALENT. T, A, L. It goes on.", 'Eso se llama TALENTO. T, A, L. Etcétera.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'twitch', wings: 'open' } },
      { say: t('Show Mommy your hand, sweetie.~ Ew. WHO gave you that?', 'Enséñale la mano a Mami, mi cielo.~ Uy, no. ¿QUIÉN te dio eso?'), pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'fold' } },
      { say: t("Mommy's bad at floors. BRILLIANT at cards.~", 'Para los pisos, Mami es pésima. Para las cartas, BRILLANTE.~'), pose: { eyes: 'happy', mouth: 'smile', ant: 'droop', wings: 'flap' } },
    ],
    won: [
      { say: t("I demand a recount. I'm excellent at COUNTING.", 'Exijo un recuento. Soy buenísima para CONTAR.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'open' } },
      { say: t("Mommy's very PROUD of you. I'm FURIOUS.", 'Mami está muy ORGULLOSA de ti. Yo estoy FURIOSA.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'droop', wings: 'droop' } },
      { say: t("It was the curtain's fault. It isn't even MINE.", 'Fue culpa de la cortina. Ni siquiera es MÍA.'), pose: { body: 'flop', eyes: 'sad', mouth: 'pout', ant: 'flat', wings: 'fold' } },
    ],
    lost: [
      { say: t("It's odd. I only get thirsty when I STAY somewhere.", 'Qué raro. Solo me da sed cuando me QUEDO en un lugar.'), pose: { body: 'turn', eyes: 'away', mouth: 'smile', ant: 'right', wings: 'open' } },
      { say: t("Mommy was only checking that it WORKS. It doesn't.", 'Mami solo quería ver si FUNCIONABA. Ya no.'), pose: { body: 'lean', eyes: 'wide', mouth: 'open', ant: 'right', wings: 'calm' } },
      { say: t("This one's on MOMMY.~ ...Now it's OFF.", 'Esta la paga MAMI.~ ...Y la APAGA.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'right', wings: 'open' } },
      { say: t('Mmm.~ Rinse it out and take it back to the NEIGHBOR.', 'Mmm.~ Enjuaga el foco y se lo regresas al VECINO.'), pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'right', wings: 'open' } },
    ],
    // The first night on which you can give her a light.
    fed: [
      { write: t("hi. i'm the one who does the writing.", 'hola. yo soy la que escribe.'), pose: { eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' } },
      { write: t('my face is off duty. look quick.', 'mi cara está fuera de servicio. aprovecha.'), pose: { eyes: 'closed', mouth: 'flat', wings: 'open' } },
      { write: t('thank you. that one was loud.', 'gracias. esa hacía mucho ruido.'), pose: { eyes: 'closed', mouth: 'flat', ant: 'calm', wings: 'calm' } },
      { write: t('you can believe the rest of me for a minute. not the mouth.', 'puedes creerme un minuto. a la boca no.'), pose: { eyes: 'calm', mouth: 'flat', wings: 'open' } },
    ],
    thrice: [
      { say: t("You've touched that card three times. Buy it DINNER.", 'Ya tocaste esa carta tres veces. Invítala a CENAR.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'up' } },
      { say: t("That one again? You're watching REPEATS.", '¿Esa otra vez? Estás viendo REPETICIONES.'), pose: { body: 'back', eyes: 'closed', mouth: 'flat', ant: 'up', wings: 'open' } },
    ],
  },
};
