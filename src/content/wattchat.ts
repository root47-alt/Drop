/** What Watt says when he sells nothing: at the door, about the bell, about your dust. His till prints it. */
import { t } from './t.ts';

// ------------------------------------------------------------------ at the door

/** The very first evening. */
export const FIRST_LINE = t(
  'Evening. I sell light. I take wing dust.',
  'Buenas. Vendo luz. Acepto polvo de alas.',
);
export const WELCOME_LINES = [
  t('You again. Good. For me.', 'Otra vez tú. Qué bien. Para mí.'),
  t('She sleeps? Then we whisper. Whispering is free.', '¿Ya se durmió? Hablemos bajito. Eso es gratis.'),
  t('Still open. Barely.', 'Sigue abierto. De milagro.'),
  t('Long week. Good thing I charge by the lamp.', 'Semana larga. Menos mal que cobro por lámpara.'),
  t('I heard your jar on the stairs.', 'Oí tu frasco desde la escalera.'),
  t('Look as long as you like. Then pay.', 'Mira lo que quieras. Luego paga.'),
  t(
    'The stairs are free. Everything after that costs.',
    'La escalera es gratis. De ahí en adelante, todo cuesta.',
  ),
  t('I moved two lamps. Now it is a new collection.', 'Moví dos lámparas. Ya es colección nueva.'),
  t('Eyes wide open. Good for business.', 'Ojos bien abiertos. Bueno para el negocio.'),
  t('Wipe your feet. In this light I see everything.', 'Límpiate los pies. Con esta luz lo veo todo.'),
  t(
    'One other customer tonight. He flew into the window.',
    'Hoy vino otro cliente. Se estrelló en la ventana.',
  ),
  t('I do not gossip. That is extra.', 'No ando con chismes. Eso va aparte.'),
  t('I counted the lamps. They counted me.', 'Conté las lámparas. Ellas me contaron a mí.'),
  t('Quiet night. You can hear the meter.', 'Noche tranquila. Se oye el medidor.'),
  t(
    'Take your time. I charge for lamps, not for standing.',
    'Sin prisa. Cobro las lámparas, no las visitas.',
  ),
  t('I heard her hit the table. From here.', 'Oí cuando cayó en la mesa. Desde aquí.'),
  t('No credit today. No credit tomorrow.', 'Hoy no se fía. Mañana tampoco.'),
  t('If it glows, I sell it. If it burns out, it is yours.', 'Si brilla, lo vendo. Si se quema, ya es tuyo.'),
  t('Same shop, same me. Other lamps.', 'La misma tienda, el mismo yo. Otras lámparas.'),
  t(
    'You came up the stairs. I came with the building.',
    'Tú subiste por la escalera. Yo venía con el edificio.',
  ),
  t('I wiped the shelf. I kept what came off.', 'Limpié la repisa. Me quedé con lo que salió.'),
  t(
    'A man wanted a darker lamp. I sold him a sock.',
    'Un señor quería una lámpara más oscura. Le vendí un calcetín.',
  ),
  t('One bulb sold today. To me.', 'Hoy vendí un foco. A mí.'),
  t('The sign flickers. I call it style.', 'El letrero parpadea. Yo le digo estilo.'),
  t(
    'Somebody asked me for the time. I sold him a lamp.',
    'Alguien me preguntó la hora. Le vendí una lámpara.',
  ),
  t('I had a dream. In it you bought two.', 'Tuve un sueño. Ahí comprabas dos.'),
  t('I do not sleep. I wait with my eyes shut.', 'Yo no duermo. Espero con los ojos cerrados.'),
];

/** Last night had many times the light that she can take. The whole street has seen it. */
export const BRIGHT_LINES = [
  t(
    'The street went dark for a second. I sold eleven candles.',
    'La calle se apagó un segundo. Vendí once velas.',
  ),
  t('The power company was here. I was not.', 'Vino la compañía de luz. Yo no estaba.'),
  t('My scale goes up to ten. I wrote ten.', 'Mi báscula llega hasta diez. Anoté diez.'),
  t(
    'Three in the morning, and I read my paper without a lamp.',
    'Las tres de la mañana, y leí el periódico sin lámpara.',
  ),
  t('Somebody saw your window from a plane. He waved.', 'Alguien vio tu ventana desde un avión. Saludó.'),
  t('Two ships turned around. I do not sell ships.', 'Dos barcos se dieron la vuelta. Yo no vendo barcos.'),
  t('Every rooster in town started at three.', 'Todos los gallos de la ciudad cantaron a las tres.'),
  t('The house across the street got a tan.', 'La casa de enfrente amaneció bronceada.'),
  t('The streetlamps went home early.', 'Los faroles se fueron temprano a su casa.'),
  t('I sold sunglasses. At three in the morning.', 'Vendí lentes de sol. A las tres de la mañana.'),
  t(
    'The neighbors clapped. Then they bought curtains.',
    'Los vecinos aplaudieron. Luego compraron cortinas.',
  ),
];

/** She was not dizzy enough, and one of your lamps went home with her. */
export const SOBER_LINES = [
  t(
    'Still awake? The lamps are fine. It must be her.',
    '¿Sigue despierta? Las lámparas están bien. Es ella.',
  ),
  t('She is back tomorrow. So are you. I stay open.', 'Ella vuelve mañana. Tú también. Yo no cierro.'),
  t('A fuse burned out. I smelled it. I also sell those.', 'Se quemó un fusible. Lo olí. También los vendo.'),
  t('She won tonight. I always win.', 'Hoy ganó ella. Yo gano siempre.'),
  t('She left with one of yours. No receipt.', 'Se fue con una de las tuyas. Sin recibo.'),
  t('I saw her go by. With a lamp. Smiling.', 'La vi pasar. Con una lámpara. Sonriendo.'),
  t('You have a free socket now. I have lamps.', 'Te quedó un sóquet libre. Yo tengo lámparas.'),
  t(
    'Same night, once more. Nobody charges for that. Pity.',
    'La misma noche, otra vez. Eso no lo cobra nadie. Lástima.',
  ),
  t('She waved at me. With your lamp.', 'Me saludó. Con tu lámpara.'),
  t('You look like somebody who is missing a lamp.', 'Tienes cara de que te falta una lámpara.'),
  t('I have one just like it. Almost. It is a candle.', 'Tengo una igualita. Casi. Es una vela.'),
];

/** None of your lamps multiplies anything yet, and one of his does. */
export const TIMES_LINES = [
  t('Plus is nice. Times is nicer.', 'Sumar está bien. Multiplicar está mejor.'),
  t('Tomorrow she takes a lot more. I would look for an x.', 'Mañana aguanta mucho más. Yo buscaría una x.'),
  t(
    'A lamp with an x pays for itself. After it pays me.',
    'Una lámpara con x se paga sola. Después de pagarme a mí.',
  ),
];

export const LAST_EVENING_LINES = [
  t('Tomorrow is the last one. Same prices.', 'Mañana es la última. Mismos precios.'),
  t(
    'I would buy now. I always say that. Tonight I mean it.',
    'Yo compraría hoy. Siempre lo digo. Hoy es en serio.',
  ),
  t('Tomorrow is the last night. Bring everything.', 'Mañana es la última noche. Lleva todo.'),
];

/** She keeps coming after the week, and so do you. */
export const AFTER_THE_WEEK_LINES = [
  t('The week is over. Nobody told her.', 'La semana ya se acabó. Nadie le avisó.'),
  t('I wanted to close for a week. Then I heard wings.', 'Iba a cerrar una semana. Luego oí alas.'),
  t('Another night. I stopped counting. Not the sales.', 'Otra noche. Ya no las cuento. Las ventas, sí.'),
  t('You two should get out more. Not tonight.', 'Ustedes dos deberían salir más. Hoy no.'),
  t('Somebody asked me when you sleep. I said no.', 'Me preguntaron cuándo duermes. Dije que no.'),
  t('The moon wanted a discount. I said no.', 'La luna quería un descuento. Le dije que no.'),
  t('My other customer gave up. You are all of them now.', 'Mi otro cliente se rindió. Ahora tú eres todos.'),
  t('I bought a second chair. It is also mine.', 'Compré otra silla. También es para mí.'),
  t('I put your name on a hook. It is a good hook.', 'Puse tu nombre en un gancho. Es un buen gancho.'),
  t('I could retire now. Please buy something.', 'Ya me podría jubilar. Por favor, compra algo.'),
  t(
    "Tomorrow's paper is here. It is about your window.",
    'Llegó el periódico de mañana. Habla de tu ventana.',
  ),
  t('I had to order more hooks.', 'Tuve que pedir más ganchos.'),
  t('I know your steps by now. They sound like money.', 'Ya conozco tus pasos. Suenan a dinero.'),
  t('I made tea. There is one cup. It is mine.', 'Preparé té. Hay una taza. Es la mía.'),
  t(
    'You know where everything is. I could go on vacation.',
    'Ya sabes dónde está todo. Me podría ir de vacaciones.',
  ),
  t(
    'My nephew asks about you. I say you buy a lot.',
    'Mi sobrino pregunta por ti. Le digo que compras mucho.',
  ),
];

// ------------------------------------------------------------------ you sell him a lamp

export const SELLING_LINES = [
  t('About half. It has a past now.', 'Más o menos la mitad. Ahora tiene un pasado.'),
  t("I'll find it a quiet shelf.", 'Le voy a buscar una repisa tranquila.'),
  t('It was a good lamp. Now it is a cheap one.', 'Era una buena lámpara. Ahora es barata.'),
  t('No tears on the counter. I just wiped it.', 'Sin llorar en el mostrador. Lo acabo de limpiar.'),
  t('I have paid more for burnt-out ones.', 'He pagado más por focos fundidos.'),
  t('Still shines. That does not raise the price.', 'Todavía alumbra. Eso no sube el precio.'),
  t('I knew you would. I kept the hook.', 'Sabía que ibas a venderla. Guardé el gancho.'),
  t('Somebody will love it. At my price.', 'Alguien la va a querer. A mi precio.'),
  t('I do not ask why. It does not either.', 'No pregunto por qué. Ella tampoco.'),
  t("It has a scratch. Today I mention it. Tomorrow I won't.", 'Tiene un rayón. Hoy lo menciono. Mañana no.'),
  t('Does it bite? No? Pity. That sells.', '¿Muerde? ¿No? Lástima. Eso se vende.'),
  t('It is looking at you. Do not look back.', 'Te está viendo. No voltees.'),
  t('Into the window with it. People like the sad ones.', 'A la vitrina. La gente compra lámparas tristes.'),
  t('I will say it was always mine.', 'Voy a decir que siempre estuvo conmigo.'),
  t('It will miss you. I will tell it not to.', 'Te va a extrañar. Le voy a decir que no lo haga.'),
  t('I had one like it. It was this one.', 'Yo tenía una igual. Era esta.'),
  t('Half. The other half is for my trouble.', 'La mitad. La otra mitad es por la molestia.'),
  t('I take it. I do not have to like it.', 'La acepto. No tiene por qué gustarme.'),
  t('Hardly used. I will leave out the moth.', 'Casi nueva. Lo de la polilla no lo menciono.'),
  t('It goes next to the others. They know you.', 'Va junto a las otras. Ya te conocen.'),
  t('Say goodbye. Quickly. I close at some point.', 'Despídete. Rápido. En algún momento cierro.'),
  t('It hummed when you came in. Now it listens.', 'Venía zumbando. Ahora está escuchando.'),
];
/** You bought it this evening. */
export const QUICK_RETURN_LINE = t(
  'A minute ago it was new. Now it is second-hand.',
  'Hace un minuto era nueva. Ahora es de segunda mano.',
);
/** Nothing hangs on your string any more. */
export const LAST_LAMP_LINE = t(
  'That was your last one. By the way, I sell lamps.',
  'Era la última que tenías. Por cierto, vendo lámparas.',
);

// ------------------------------------------------------------------ the bell, and her two notes

/** You want to see others. */
export const OTHERS_LINES = [
  t('You looked. That costs.', 'Miraste. Eso cuesta.'),
  t('These are the good ones. So were the others.', 'Estas son las buenas. Las otras también.'),
  t('Careful. They just woke up.', 'Con cuidado. Se acaban de despertar.'),
  t('I carry them. You carry the price.', 'Yo cargo las lámparas. Tú cargas el precio.'),
  t('Same shelf. Other side.', 'La misma repisa. Del otro lado.'),
  t('The bell is not for sale. People ask.', 'La campana no se vende. La gente pregunta.'),
  t('These were in the back. The back is this room.', 'Estas estaban atrás. Atrás es este mismo cuarto.'),
  t('The old ones are not offended. Much.', 'Las otras no se ofendieron. Casi.'),
  t('Fresh from the same box.', 'Recién salidas de la misma caja.'),
  t('I have all night. So does the price.', 'Tengo toda la noche. El precio también.'),
  t('Do not tell these about the others.', 'A estas no les cuentes de las otras.'),
  t('That was the whole shelf. I have two shelves.', 'Esa era toda la repisa. Tengo dos repisas.'),
  t('New to you. I have known them for years.', 'Nuevas para ti. Yo las conozco hace años.'),
  t('I shook the box. This is what came out.', 'Sacudí la caja. Salieron estas.'),
  t('One of them was going to be my birthday present.', 'Una de ellas iba a ser mi regalo de cumpleaños.'),
  t('You rang. I was standing right here.', 'Tocaste la campana. Yo estaba aquí mismo.'),
  t('These like you. I told them to.', 'A estas les caes bien. Se lo pedí yo.'),
  t('The last ones say hello. From the box.', 'Las otras te mandan saludos. Desde la caja.'),
];
/** The fourth time in one evening. Every time costs one more. */
export const BELL_LINE = t(
  'Four times tonight. The bell wants a raise.',
  'Cuatro veces hoy. La campana pide un aumento.',
);

/** You take the other one of her two notes for tomorrow. */
export const NOTE_LINES = [
  t('The other one. There goes my bet.', 'La otra. Ahí va mi apuesta.'),
  t('Her idea. My counter. Your problem.', 'Su idea. Mi mostrador. Tu problema.'),
  t('You may still change your mind. She does.', 'Todavía puedes cambiar de idea. Ella cambia mucho.'),
  t('I read both. I would stay in bed.', 'Leí las dos. Yo me quedaría en la cama.'),
  t('Good choice. I say that about both.', 'Buena elección. Lo digo de las dos.'),
  t('She wrote them. I only sold her the pencil.', 'Las escribió ella. Yo solo le vendí el lápiz.'),
  t('I would frame one and burn the other.', 'Yo enmarcaría una y quemaría la otra.'),
  t('Paper is cheap. Tomorrow is not.', 'El papel es barato. El mañana no.'),
  t('She asked me how to spell it. I charged her.', 'Me preguntó cómo se escribe. Le cobré.'),
  t('One of them is nicer. I forget which.', 'Una es más amable. Ya no sé cuál.'),
];

// ------------------------------------------------------------------ you cannot have it

/** You point at something you cannot pay. */
export const NO_CREDIT_LINES = [
  t('No dust, no light.', 'Sin pago, apagón.'),
  t('It waits. I do not lend.', 'Ella espera. Yo no fío.'),
  t('I can count. So can you.', 'Yo sé contar. Tú también.'),
  t('The jar does not lie. It is too empty.', 'El frasco no miente. Está muy vacío.'),
  t('Looking is free. You just did.', 'Mirar es gratis. Ya miraste.'),
  t('It is not you. It is your jar.', 'No eres tú. Es tu frasco.'),
  t('Good taste. Come back with dust.', 'Buen gusto. Vuelve con polvo.'),
  t('Nicely pointed. Now show me the jar.', 'Muy bien señalado. Ahora enséñame el frasco.'),
  t('I wrote it down as a wish.', 'Lo anoté como deseo.'),
  t('One day. Not this one.', 'Un día de estos. Hoy no.'),
];
export const STRING_FULL_LINES = [
  t('No free socket. I counted twice.', 'No hay sóquet libre. Los conté dos veces.'),
  t('Full is full. Sell me one first.', 'Lleno es lleno. Véndeme una primero.'),
  t('No free socket. You would have to hold it.', 'No hay sóquet libre. Tendrías que cargarla.'),
  t('Every socket has a lamp. My fault.', 'Cada sóquet tiene su lámpara. Culpa mía.'),
  t('One out, one in. Doors work like that, too.', 'Sale una, entra una. Así funcionan también las puertas.'),
];
export const POCKETS_FULL_LINES = [
  t('Three pockets. All of them full.', 'Tres bolsillos. Todos llenos.'),
  t('Use one first. Or sew a fourth pocket.', 'Usa uno primero. O cósete otro bolsillo.'),
  t('And keep it where? In your shoe?', '¿Y dónde lo guardas? ¿En el zapato?'),
  t('Your pockets look like my back room.', 'Tus bolsillos ya parecen mi bodega.'),
  t('Empty a pocket. I will look away.', 'Vacía un bolsillo. Yo miro para otro lado.'),
];
