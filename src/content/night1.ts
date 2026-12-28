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
  title: t('The only light on', 'La única luz prendida'),
  clock: '3:19',
  enter: [
    { fx: 'window-open' }, { pose: { body: 'gone', eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'fold' }, ms: 1300 },
    { pose: { body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'fold' } },
    { tell: t('She is hiding something behind her back. Most of it is still coming in through the window.', 'Ella trae algo escondido detrás de la espalda. Casi todo sigue entrando por la ventana.') },
    { say: t("Mommy brought LIGHTS!~ They were just HANGING there. On your neighbor's balcony.", '¡Mami trajo LUCECITAS!~ Estaban ahí COLGADAS. En el balcón de tu vecino.'), pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
    { say: t("What? Stealing is when you DON'T leave a leaf.", '¿Qué? Robar es cuando NO dejas una hoja de árbol.'), pose: { eyes: 'away', mouth: 'pout', ant: 'flat', wings: 'fold' }, meanwhile: [{ at: 0.5 }, { fx: 'window-shut' }] },
    { fx: 'plug' },
    { tell: t('She plugs them in. Some of them even work.', 'Las conecta. Algunas hasta prenden.') },
    { fx: 'light' }, { fx: 'music' },
    { pose: { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' }, ms: 600 },
    { fx: 'rosy' },
    { tell: t('Your whole room turns pink and gold. So does the laundry on the chair.', 'Todo tu cuarto se pone rosa y dorado. La ropa sucia de la silla también.') },
    { fx: 'hum' },
    { pose: { eyes: 'happy', look: 'lamp', mouth: 'smile', ant: 'up', wings: 'calm' }, ms: 300 },
    { tell: t('She looks up at them for nine seconds. You cough, to exist.', 'Se les queda viendo nueve segundos. Toses, para existir.') },
    { say: t('Sorry, lampy!~ Keep glowing. TALKING. Keep talking.', '¡Perdón, lamparita!~ Sigue brillando. HABLANDO. Sigue hablando.'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'up' } },
    { say: t("Mommy's mouth has never told a LIE.~ It's four MINUTES old.", 'La boca de Mami nunca ha dicho una MENTIRA.~ Tiene cuatro MINUTOS.'), near: 'smile', pose: { body: 'sit', eyes: 'away', mouth: 'smile', ant: 'twitch', wings: 'fold' } },
    { say: t("If Mommy wins, Mommy gets one of those LIGHTS.~ Mommy's thirsty.", 'Si gana Mami, se lleva una de esas LUCES.~ Mami tiene sed.'), pose: { eyes: 'away', mouth: 'grin', ant: 'right', wings: 'open' } },
    { ask: [
      { t: t('And if I win?', '¿Y si gano yo?'), then: [{ say: t('Then you may ask Mommy ONE thing. Mommy will hate it.', 'Entonces puedes preguntarle UNA cosa a Mami. No le va a gustar NADA.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'flap' } }] },
      { t: t("There's water in the kitchen.", 'En la cocina hay agua.'), then: [{ say: t('WATER? Does Mommy look like a FERN?', '¿AGUA? ¿Mami tiene cara de HELECHO?'), pose: { eyes: 'cross', mouth: 'open', ant: 'droop', wings: 'fold' } }] },
      { t: t('What does a light taste like?', '¿A qué sabe una luz?'), then: [{ say: t('The white ones taste like DENTIST.', 'Las blancas saben a DENTISTA.'), pose: { eyes: 'closed', mouth: 'smirk', ant: 'twitch' } }] },
    ] },
    { tell: t('She holds up the odd card. A dark window with a moon over it. You know those curtains.', 'Te muestra la carta sin par. Una ventana a oscuras con una luna encima. Conoces esas cortinas.') },
    { say: t("Whoever keeps this one is ALONE with it. Isn't that horrible? Deal!", 'Quien se queda con esta se queda a SOLAS con ella. ¿Verdad que es horrible? ¡Reparte!'), pose: { body: 'sit', eyes: 'calm', mouth: 'grin', ant: 'right', wings: 'calm' } },
  ],
  enterAgain: [
    { fx: 'window-open' }, { pose: { body: 'gone', eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'fold' }, ms: 1300 },
    { pose: { body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'fold' } },
    { tell: t('She is hiding something behind her back again. This week it comes with a padlock.', 'Otra vez trae algo escondido detrás de la espalda. Esta semana viene con candado.') },
    { say: t('He LOCKED them up!~ He remembers MOMMY!', '¡Les puso CANDADO!~ ¡Se acuerda de MAMI!'), pose: { eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'flap' } },
    { fx: 'window-shut' }, { fx: 'plug' }, { fx: 'light' }, { fx: 'music' },
    { say: t('Last week Mommy took one light a hand. Mommy was being SHY.', 'La semana pasada Mami se llevaba una sola luz por mano. Por TIMIDEZ.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'right', wings: 'open' } },
    { say: t("The mouth went on FIRST tonight.~ Even Mommy doesn't know what it'll SAY.", 'Hoy la boca fue lo PRIMERO.~ Ni Mami sabe qué va a DECIR.'), near: 'laugh', pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'calm' } },
    { ask: [
      { t: t("Didn't you give those back?", '¿No las regresaste?'), then: [{ say: t('Mommy DID! And he hung them up again. He wants to PLAY.~', '¡Mami las REGRESÓ! Y él las volvió a colgar. Quiere JUGAR.~'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'open' } }] },
      { t: t('I missed you.', 'Te extrañé.'), do: { att: 1 }, then: [{ say: t('Mommy KNOWS.~ The lamp told her everything.', 'Mami ya lo SABE.~ La lámpara le contó todo.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'up', wings: 'flap' } }] },
    ] },
    { say: t('Mommy knows all your faces now, lampy.~ All FOUR.', 'Mami ya se sabe todas tus caras, lamparita.~ Las CUATRO.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'twitch', wings: 'open' } },
  ],
  before: [null, [
    { fx: 'toast' }, { pose: { body: 'sit', eyes: 'wide', look: 'window', ant: 'up' } },
    { tell: t("In the kitchen the toast pops up. You had forgotten about it. She hadn't.", 'En la cocina salta el tostador. A ti ya se te había olvidado. A ella no.') },
    { fx: 'plate' },
    { if: { again: true },
      then: [{ say: t("Is that TOAST? Last week's was a nine. Start at the edges.", '¿Eso es PAN TOSTADO? El de la semana pasada fue un nueve. Empieza por los bordes.'), pose: { body: 'lean', eyes: 'wide', mouth: 'smile', ant: 'up', wings: 'calm' } }],
      else: [{ say: t('Is that TOAST? Tell Mommy about it.~ SLOWLY. Start at the edges.', '¿Eso es PAN TOSTADO? Cuéntale a Mami.~ DESPACIO. Empieza por los bordes.'), pose: { body: 'lean', eyes: 'wide', mouth: 'smile', ant: 'up', wings: 'calm' } }] },
    { id: 'toast', ask: [
      { t: t('Golden. Crunchy at the corners.', 'Dorado. Crujiente en las esquinas.'), do: { att: 1, flag: 'toast-gold' }, then: [{ say: t('And the butter? What is the BUTTER doing?', '¿Y la mantequilla? ¿Qué está haciendo la MANTEQUILLA?'), pose: { eyes: 'closed', mouth: 'smile', ant: 'up', wings: 'open' } }] },
      { t: t('One side is burnt.', 'Se quemó de un lado.'), do: { trust: 1, flag: 'toast-burnt' }, then: [{ say: t('Good. Toast should have a PAST.', 'Mejor. Me gusta el pan con PASADO.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'up' } }] },
      { t: t('Do you want a piece?', '¿Quieres un pedazo?'), do: { flag: 'toast-offered' }, then: [
        { say: t('No, no! YOU eat. Mommy already ate. Mommy had a BOWL.', '¡No, no! Come TÚ. Mami ya comió. Se comió un TAZÓN.'), pose: { eyes: 'away', mouth: 'grin', ant: 'droop', wings: 'fold' } },
        { tell: t('She holds the plate for you. With both hands.', 'Te sostiene el plato. Con las dos manos.') },
      ] },
    ] },
    { fx: 'no-plate' }, { fx: 'crumbs' },
    { say: t("Good LAMPY!~ Mommy's so FULL. Deal!", '¡Esa es mi LAMPARITA!~ Mami quedó LLENÍSIMA. ¡Reparte!'), pose: { body: 'back', eyes: 'happy', mouth: 'smile', ant: 'droop', wings: 'calm' } },
  ], [
    { pose: { body: 'gone' }, ms: 300 }, { fx: 'fridge-open' }, { show: 'fridge' }, // she gets up: the picture shows where she is
    { if: { again: true },
      then: [
        { tell: t('She opens your fridge, looks the little light in the eye and closes it again.', 'Ella abre tu refrigerador, mira a la lucecita a los ojos y lo vuelve a cerrar.') },
        { show: null }, { fx: 'fridge-shut' },
        { say: t('She knows what she DID.', 'Ella sabe lo que HIZO.'), pose: { body: 'sit', eyes: 'away', mouth: 'pout', ant: 'up' } },
      ],
      else: [
        { tell: t('She gets up to stretch her wings and opens your fridge. A small light comes on.', 'Se levanta a estirar las alas y abre tu refrigerador. Se prende una lucecita.') },
        { say: t('Who is SHE?', '¿Y ESA quién es?'), pose: { eyes: 'cross', mouth: 'flat', ant: 'flat', wings: 'fold' } },
        { ask: [
          { t: t("That's the fridge.", 'Es el refrigerador.'), then: [{ say: t('Does she pay RENT?', '¿Y paga ALQUILER?'), pose: { eyes: 'cross', mouth: 'pout', ant: 'twitch' } }] },
          { t: t("We've been together six years.", 'Llevamos seis años de relación.'), then: [{ say: t("Six YEARS? After everything Mommy's done for you? Since THREE O'CLOCK?", '¿SEIS años? ¿Después de todo lo que Mami hizo por ti? ¿Desde las TRES?'), pose: { eyes: 'wide', mouth: 'open', ant: 'flat', wings: 'open' } }] },
          { t: t('She goes out if you shut it.', 'Se apaga si cierras la puerta.'), then: [{ say: t('You leave her in the dark? With the BUTTER?', '¿La dejas a oscuras? ¿Con la MANTEQUILLA?'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'up', wings: 'calm' } }] },
        ] },
        { show: null }, { fx: 'fridge-shut' },
        { say: t("Fine. She's pretty. In a DAIRY way.", 'Bueno. Es bonita. Muy LÁCTEA.'), pose: { body: 'sit', eyes: 'away', mouth: 'pout', ant: 'up', wings: 'fold' } },
        { tell: t('When she sits down again there is a note on the fridge door.', 'Cuando vuelve a sentarse, hay una nota en la puerta del refrigerador.'), meanwhile: [{ at: 0.6 }, { fx: 'note' }] },
        { write: t("she's cold. just saying.", 'es fría. solo digo.'), on: 'note' }, { fx: 'no-note' },
        // Her body tells its first lie, badly and out loud. Hand 3 is played with ACTING antennae (WEEK in run.ts).
        { tell: t('You look at her antennae before every card. Only now does she notice.', 'Antes de cada carta le miras las antenas. Ella apenas se da cuenta.'), pose: { eyes: 'wide', mouth: 'flat', ant: 'up', wings: 'fold' } },
        { say: t('Excuse me, sweetie. The MOUTH is over HERE.', 'Perdón, mi cielo. La BOCA está por ACÁ.'), pose: { eyes: 'cross', look: 'you', mouth: 'smile', ant: 'flat' } },
        { say: t('Fine! Then THEY can lie too. Antennae! ACT!', '¡Muy bien! Entonces que mientan ELLAS también. ¡Antenas! ¡ACTÚEN!'), pose: { body: 'lean', eyes: 'closed', mouth: 'open', ant: 'up', wings: 'open' } },
        { tell: t('The antennae have never been spoken to before. One of them bows.', 'A las antenas nunca les habían dirigido la palabra. Una hace una reverencia.'), pose: { ant: 'twitch' } },
        { say: t('Did you SEE that? Pure TALENT.~ From MOMMY.', '¿VISTE eso? Puro TALENTO.~ De MAMI lo heredaron.'), pose: { body: 'sit', eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' } },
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
    { tell: t('The sky over the roofs turns gray. She is on her feet before you notice.', 'El cielo se pone gris sobre los techos. Cuando te das cuenta, ella ya está parada.') },
    { say: t('WHO left the sun on again? Mommy is not made of MONEY.', '¿QUIÉN dejó el sol prendido otra vez? A Mami el dinero no le sale de las ALAS.'), pose: { body: 'turn', eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'fold' } },
    { pose: { body: 'lean', eyes: 'calm', look: 'you', mouth: 'smile', ant: 'twitch', wings: 'calm' }, ms: 400 },
    { if: { again: true },
      then: [{ tell: t('She packs the cards, the same spoon as last week and your new electricity bill. You had left them both out for her.', 'Ella guarda las cartas, la misma cuchara de la semana pasada y tu nuevo recibo de la luz. Le habías dejado las dos cosas a la mano.'), meanwhile: [{ at: 0.05 }, { fx: 'tin' }, { at: 0.3 }, { fx: 'stolen-spoon' }, { at: 0.6 }, { fx: 'stolen-bill' }] }],
      else: [{ tell: t('She packs the cards. Also one of your spoons, and your electricity bill. She looks you in the eye the whole time.', 'Ella guarda las cartas. También una de tus cucharas y tu recibo de la luz. Todo sin dejar de mirarte a los ojos.'), meanwhile: [{ pose: { eyes: 'wide', stare: true, look: 'you', mouth: 'smile', ant: 'up' } }, { at: 0.05 }, { fx: 'tin' }, { at: 0.34 }, { fx: 'stolen-spoon' }, { at: 0.58 }, { fx: 'stolen-bill' }] }] },
    { ask: [
      { t: t("That's my spoon.", 'Esa cuchara es mía.'), then: [{ say: t("It's a MIRROR, sweetie. You've been eating soup with a mirror.", 'Es un ESPEJO, mi cielo. Llevas años tomando sopa con un espejo.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' } }] },
      { t: t("That's my electricity bill.", 'Ese es mi recibo de la luz.'), then: [{ say: t("It's a letter from the LIGHT. You never wrote back.", 'Es una carta de la LUZ. Y tú nunca le contestaste.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up' } }] },
      { t: t('Will you come back?', '¿Vas a volver?'), do: { att: 1 }, then: [{ say: t("Tomorrow? Mommy's terribly BUSY. What time?", '¿Mañana? Mami está OCUPADÍSIMA. ¿A qué hora?'), pose: { eyes: 'away', mouth: 'pout', ant: 'up', wings: 'flap' } }] },
    ] },
    { say: t('Leave the light on tomorrow. Not for MOMMY. The lamp worries.', 'Mañana déjame la luz prendida. No por MAMI. La lámpara se preocupa.'), pose: { body: 'lean', eyes: 'calm', mouth: 'pout', ant: 'up', wings: 'calm' } },
    { fx: 'window-open' }, { fx: 'wind' },
    { say: t('SIXTH floor! Mommy never forgets a floor!~ LOVE you! BYE!', '¡SEXTO piso! ¡Mami nunca olvida un piso!~ ¡TE QUIERO! ¡BYE!'), pose: { body: 'back', eyes: 'happy', mouth: 'grin', ant: 'twitch', wings: 'open' } },
    { fx: 'no-tin' }, { pose: { body: 'gone' }, ms: 700 },
    { if: { again: true },
      then: [{ tell: t('She says it on purpose this time. The drainpipe gets a wave.', 'Esta vez lo dice a propósito. A la cañería la saluda con la mano.') }],
      else: [
        { tell: t('She said it the way people say it at the end of a phone call.', 'Lo dijo como lo dice la gente antes de colgar el teléfono.') },
        { fx: 'thud' },
        { tell: t('Outside, she has just heard it too. The drainpipe will recover.', 'Afuera, ella también lo acaba de oír. La cañería se va a recuperar.') },
      ] },
    { fx: 'window-shut' },
    { tell: t('The curtains calm down. There is one line on the fogged glass.', 'Las cortinas se calman. En el vidrio empañado hay una línea escrita.'), meanwhile: [{ at: 0.5 }, { fx: 'see-window' }] },
    { if: { again: true },
      then: [{ write: t("nine and a half. don't tell last week's toast.", 'nueve y medio. no le digas al pan de la semana pasada.'), on: 'fog' }],
      else: [{ if: { flag: 'toast-gold' },
        then: [{ write: t('good toast. i keep thinking about the corners.', 'qué buen pan. sigo pensando en las esquinas.'), on: 'fog' }],
        else: [{ if: { flag: 'toast-burnt' },
          then: [{ write: t('good toast. the burnt side was the best part.', 'qué buen pan. lo mejor fue el lado quemado.'), on: 'fog' }],
          else: [{ write: t("thanks for the toast i didn't eat. it was very good.", 'gracias por el pan que no me comí. estaba muy bueno.'), on: 'fog' }] }] }] },
  ],
  barks: {
    deal: [
      { say: t('Nobody asked, but Mommy does NOT have it.~', 'Nadie preguntó, pero Mami NO la tiene.~'), pose: { eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'fold' } },
      { say: t("Watch Mommy's MOUTH, sweetie. The rest of her is furniture.", 'Mírale la BOCA a Mami, mi cielo. El resto son muebles.'), pose: { eyes: 'away', mouth: 'smile', ant: 'up', wings: 'flap' } },
      { say: t('One for MOMMY. One for lampy. One for Mommy. TWO for Mommy.', 'Una para MAMI. Una para lamparita. Una para Mami. DOS para Mami.'), pose: { body: 'lean', eyes: 'happy', mouth: 'smirk', ant: 'droop' } },
      { say: t('Mommy LOVES you!~ Do not look at her antennae.', '¡Mami te QUIERE!~ No le mires las antenas.'), pose: { body: 'back', eyes: 'wide', mouth: 'smile', ant: 'flat' } },
    ],
    last: [
      { say: t("This is Mommy's poker face. It takes TWO cards.", 'Esta es la cara de póker de Mami. Necesita DOS cartas.'), pose: { eyes: 'happy', ant: 'up', wings: 'open' } },
      { say: t("I'm perfectly calm. That rattling is your WINDOW.", 'Estoy muy tranquila. Lo que tiembla es tu VENTANA.'), pose: { eyes: 'wide', ant: 'calm', wings: 'flap' } },
      { say: t("Mommy's going to count to THREE. One. Two. Two and a HALF.", 'Mami va a contar hasta TRES. Uno. Dos. Dos y MEDIO.'), pose: { eyes: 'closed', ant: 'twitch', wings: 'fold' } },
      { say: t("Hurry up, lampy. They're getting COLD.", 'Apúrate, lamparita, que se ENFRÍAN.'), pose: { body: 'lean', eyes: 'wide', ant: 'up' } },
    ],
    youTook: [
      { say: t('Poor LAMPY!~ The wings are up out of RESPECT.', '¡Pobre LAMPARITA!~ Las alas están abiertas por RESPETO.'), pose: { eyes: 'happy', mouth: 'pout', ant: 'up', wings: 'open' } },
      { say: t("Dancing? No. It's a CRAMP.", '¿Bailando? No. Es un CALAMBRE.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'twitch', wings: 'flap' } },
      { say: t("Heavy, isn't it? Mommy's been carrying that for AGES.", 'Pesa, ¿verdad? Mami llevaba SIGLOS cargándola.'), pose: { body: 'back', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } },
      { say: t("You picked that all by YOURSELF?~ Mommy's going to FRAME it.", '¿La elegiste SIN AYUDA?~ Mami la va a ENMARCAR.'), pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'fold' } },
    ],
    youDodged: [
      { say: t("I'm not SULKING. This is how I fold my wings.", 'No estoy OFENDIDA. Así es como doblo las alas.'), pose: { body: 'low', eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' } },
      { say: t("Mommy isn't ANGRY. Mommy's disappointed. The LAMP is angry.", 'Mami no está ENOJADA. Está decepcionada. La enojada es la LÁMPARA.'), pose: { eyes: 'sad', mouth: 'smile', ant: 'droop', wings: 'calm' } },
      { say: t('The LAMP would have taken the other one. The lamp is nice.', 'La LÁMPARA habría elegido la otra. Ella sí es amable.'), pose: { body: 'turn', eyes: 'away', mouth: 'pout', ant: 'droop' } },
      { say: t('Oh, THAT one? It suits you. Very BEIGE.', 'Ah, ¿ESA? Te queda bien. Muy BEIGE.'), pose: { eyes: 'wide', mouth: 'smile', ant: 'flat', wings: 'droop' } },
      { say: t('The TOASTER never does this to me.~ LOVE you, toaster!', 'El TOSTADOR nunca me hace esto.~ ¡TE QUIERO, tostador!'), pose: { body: 'back', eyes: 'away', mouth: 'pout', ant: 'droop', wings: 'fold' } },
    ],
    called: [
      { of: 'mouth', say: t("That was the lipstick. It's still WET.", 'Fue el labial. Todavía está FRESCO.'), pose: { eyes: 'wide', mouth: 'wobble', ant: 'twitch', wings: 'fold' } },
      { say: t("Stop READING me. I'm not a cereal box.", 'Deja de LEERME. No soy una caja de cereal.'), pose: { eyes: 'closed', mouth: 'open', ant: 'flat', wings: 'fold' } },
      { say: t("This wing in my face? That's where I KEEP it.", '¿El ala en la cara? Ahí la GUARDO.'), pose: { eyes: 'away', mouth: 'wobble', ant: 'up', wings: 'fold' } },
    ],
    sheTook: [
      { say: t('Oh GOOD!~ Mommy collects these. Now she has ONE.', '¡Qué BIEN!~ Mami las colecciona. Ya tiene UNA.'), pose: { eyes: 'wide', mouth: 'grin', ant: 'droop', wings: 'fold' } },
      { say: t('Excellent. No more wondering where it IS.', 'Excelente. Así ya sé dónde ESTÁ.'), pose: { eyes: 'closed', mouth: 'smile', ant: 'flat', wings: 'droop' } },
      { say: t('Oh. You again. Wipe your FEET.', 'Ah. Otra vez tú. Límpiate los PIES.'), pose: { body: 'back', eyes: 'sad', mouth: 'flat', ant: 'flat' } },
    ],
    sheDodged: [
      { say: t('Mommy sees EVERYTHING.~ Ooh, a bulb just FLICKERED.', 'Mami lo ve TODO.~ Uy, PARPADEÓ un foco.'), pose: { eyes: 'away', mouth: 'smirk', ant: 'up' } },
      { say: t("Please. Mommy's antennae have a DIPLOMA.", 'Por favor. Las antenas de Mami tienen DIPLOMA.'), pose: { body: 'back', eyes: 'closed', mouth: 'smile', ant: 'twitch', wings: 'open' } },
      { say: t("You can't fool MOMMY.~ You blinked twice. With the SAME eye.", 'A MAMI no la engañas.~ Parpadeaste dos veces. Con el MISMO ojo.'), pose: { body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'calm' } },
    ],
    won: [
      { say: t('You won. Shh. Not in front of the LAMP.', 'Ganaste. Shh. Que no se entere la LÁMPARA.'), pose: { body: 'lean', eyes: 'away', mouth: 'flat', ant: 'droop', wings: 'fold' } },
      { say: t('So this is losing. What do people do with their ARMS?', 'Así que esto es perder. ¿Qué se hace con los BRAZOS?'), pose: { body: 'flop', eyes: 'wide', mouth: 'wobble', wings: 'droop' } },
      { say: t("No fair. You've had your face for YEARS. Mine's from tonight.", 'No es justo. Tú llevas AÑOS con esa cara. La mía es de hoy.'), pose: { eyes: 'cross', mouth: 'pout', ant: 'up', wings: 'open' } },
    ],
    lost: [
      { say: t('Come to MOMMY!~ Mmm. Tastes like Christmas.', '¡Ven con MAMI!~ Mmm. Sabe a Navidad.'), pose: { body: 'lean', eyes: 'closed', mouth: 'smile', ant: 'right', wings: 'open' } },
      { say: t("Mommy's only kissing it GOOD NIGHT.~", 'Mami solo le da el beso de BUENAS NOCHES.~'), pose: { body: 'lean', eyes: 'happy', mouth: 'grin', ant: 'right', wings: 'calm' } },
      { say: t('Mommy will have the LIGHT, please. And a napkin.', 'Para Mami la LUZ, por favor. Y una servilleta.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'right', wings: 'open' } },
      { say: t("Mommy's always thirsty near WINDOWS. It's medical.", 'Cerca de las VENTANAS a Mami siempre le da sed. Es un tema médico.'), pose: { body: 'turn', eyes: 'away', mouth: 'pout', ant: 'right', wings: 'open' } },
    ],
    thrice: [
      { say: t("Stop that. That one's TICKLISH.", 'Ya, ya. Esa tiene COSQUILLAS.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'up' } },
      { say: t('Still the same card, sweetie. Mommy CHECKED.', 'Sigue siendo la misma carta, mi cielo. Mami ya REVISÓ.'), pose: { eyes: 'wide', mouth: 'smile', ant: 'twitch' } },
    ],
  },
};
