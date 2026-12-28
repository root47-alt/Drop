/** Watt says very little, and every line sounds like a price. He never speaks: his till prints it. */
import type { T } from '../engine/i18n.ts';
import type { LampId } from '../rules/lamps.ts';
import type { StickerId } from '../rules/stickers.ts';
import type { TrickId } from '../rules/tricks.ts';
import { t } from './t.ts';

/** The five plain bulbs hang on your string from the start. Nobody has to sell them. */
export type LampForSale = Exclude<LampId, 'warm' | 'red' | 'rose' | 'mint' | 'violet'>;

/** On the receipt when you buy this lamp. */
export const LAMP_LINES: Record<LampForSale, T> = {
  eye: t('It watches the till. Somebody has to.', 'Vigila la caja. Alguien tiene que hacerlo.'),
  radio: t('One station. Rain.', 'Una sola estación. Lluvia.'),
  moth: t("The moth came with it. I don't ask.", 'La polilla venía adentro. Yo no pregunto.'),
  lipstick: t('Not your color. I say that to everybody.', 'No es tu color. Se lo digo a todo el mundo.'),
  spot: t("Cats love it. Thieves don't.", 'A los gatos les encanta. A los ladrones, no.'),
  neon: t('From a dentist. It scared people.', 'Era de un dentista. La gente se asustaba.'),
  strobe: t('On, off, on. One price.', 'Prende, apaga, prende. Un solo precio.'),
  siren: t('The firemen want it back. So hurry.', 'Los bomberos la quieren de vuelta. Apúrate.'),
  disco: t('It turns. Nobody can stop it.', 'Gira. Nadie la puede parar.'),
  grow: t('My tomatoes miss it already.', 'Mis tomates ya la extrañan.'),
  ghost: t('For people who are not afraid.', 'Para gente que no tiene miedo.'),
  banker: t('It has read everything. It says nothing.', 'Ya leyó todo. No cuenta nada.'),
  traffic: t('That corner is very exciting now.', 'Esa esquina se puso muy emocionante.'),
  cellar: t("Don't ask what else was down there.", 'No preguntes qué más había abajo.'),
  lighthouse: t('Some ship is looking for this.', 'Algún barco lo anda buscando.'),
  toast: t('Smells of breakfast. No charge.', 'Huele a desayuno. Eso no lo cobro.'),
  moon: t('Not the real one. That one I only rent.', 'No es la de verdad. Esa solo la rento.'),
  lava: t('It does nothing, slowly.', 'No hace nada, pero despacio.'),
  timer: t('Three minutes. Some of my best ones.', 'Tres minutos. De los mejores que tuve.'),
  doorbell: t("If it rings, it's for you now.", 'Si suena, ahora es para ti.'),
  exit: t('My shop has one exit less now.', 'Mi tienda ya tiene una salida menos.'),
  sunrise: t('I never see the real one. I close late.', 'El de verdad nunca lo veo. Cierro tarde.'),
  saver: t("It saves. You pay. That's business.", 'El foco ahorra, tú pagas. Así es esto.'),
  fireflies: t('They have names. I forgot them.', 'Tienen nombre. Se me olvidaron.'),
  candle: t('It burns down. Then you need another one.', 'Se consume. Luego necesitas otra.'),
  taped: t('The tape was the expensive part.', 'Lo caro fue la cinta.'),
  fuse: t("It breaks so you don't have to.", 'Se rompe para que no te rompas tú.'),
  spark: t("Don't touch it. Eleven people did.", 'No lo toques. Once ya lo tocaron.'),
  battery: t('Batteries included. For once.', 'Pilas incluidas. Por una vez.'),
  black: t("It's on. Trust me.", 'Está prendida. Créeme.'),
  ship: t('The ship is fine without it. I think.', 'El barco anda bien sin él. Eso creo.'),
  phone: t("If it rings, I'm not here.", 'Si suena, no estoy.'),
  gold: t("It's brass. It doesn't know.", 'Es latón. Él no lo sabe.'),
  piggy: t('It ate my change.', 'Se comió mi cambio.'),
  fairy: t('They copy everything. Even me.', 'Copian todo. Hasta a mí.'),
  kisses: t('I wiped it twice. It stays.', 'Lo limpié dos veces. No se quita.'),
  heart: t('Returned twice. Never its fault.', 'Lo devolvieron dos veces. Nunca fue su culpa.'),
  twin: t('Two bulbs, one price. One of them is offended.', 'Dos focos, un precio. Uno está ofendido.'),
  prism: t('White goes in. The rest costs extra.', 'Entra blanca. Lo demás va aparte.'),
  snail: t('It came by mail. On foot.', 'Llegó por correo. A pie.'),
  globe: t("Shake it. It's the only weather I sell.", 'Agítala. Es el único clima que vendo.'),
  lantern: t('Paper and fire. What could go wrong.', 'Papel y fuego. ¿Qué puede salir mal?'),
  dice: t('I rolled it for the price. You lost.', 'Tiré el dado por el precio. Perdiste.'),
  arrow: t('It pointed at my door for years. Nobody came.', 'Señaló mi puerta por años. No vino nadie.'),
  dollhouse: t('Small rooms. Big rent.', 'Cuartos chicos. Renta grande.'),
  cat: t('It sits where it wants. Also on the receipt.', 'Se sienta donde quiere. También en el recibo.'),
  cuckoo: t('It says ten. It has said ten since May.', 'Dice que son las diez. Desde mayo.'),
  ring: t('Everybody looks good in it. Even my bills.', 'Todos se ven bien con él. Hasta mis cuentas.'),
  pumpkin: t('It has teeth. The price does not bite.', 'Tiene dientes. El precio no muerde.'),
  microphone: t('Say something. No, not here.', 'Di algo. No, aquí no.'),
  sparkler: t('It is short. So is my patience.', 'Dura poco. Mi paciencia también.'),
  emergency: t('For the last minute. I sell a lot in that one.', 'Para el último minuto. Ahí vendo mucho.'),
  bicycle: t('The rest of the bicycle is still riding.', 'El resto de la bicicleta sigue rodando.'),
  bus: t('It never comes when you wait for it.', 'Nunca llega cuando lo esperas.'),
  stars: t('All the stars. Batteries are extra.', 'Todas las estrellas. Las pilas van aparte.'),
  tophat: t('There was a rabbit in it. He pays rent now.', 'Tenía un conejo. Ahora me paga renta.'),
  cone: t('Somebody is still driving around it.', 'Alguien todavía le está dando la vuelta.'),
  genie: t('The genie is on vacation. The dust is his.', 'El genio está de vacaciones. El polvo es suyo.'),
  plasma: t('Touch it. Not with that hand.', 'Tócala. Con esa mano no.'),
  bag: t('That is my own sign. Business is bad.', 'Es mi propio letrero. El negocio va mal.'),
  chandelier: t('You need a higher ceiling. I sell none.', 'Te falta un techo más alto. No vendo techos.'),
  transformer: t('It hums. The music is free.', 'Zumba. La música va gratis.'),
  ufo: t('It landed on my roof. My roof, my lamp.', 'Aterrizó en mi techo. Mi techo, mi lámpara.'),
  mirror: t('It shows you who pays.', 'Te muestra quién paga.'),
  keyhole: t('There used to be a door around it.', 'Antes tenía una puerta alrededor.'),
  rainbow: t('All the colors, one price. I must be tired.', 'Todos los colores, un precio. Ando cansado.'),
};

export const TRICK_LINES: Record<TrickId, T> = {
  flashlight: t("It shows what's there. I promise nothing else.", 'Muestra lo que hay. Más no prometo.'),
  photo: t('Smiling costs extra.', 'La sonrisa va aparte.'),
  magnifier: t('The small print gets bigger. So does the price.', 'La letra chica crece. El precio también.'),
  sugar: t("It's mostly sugar. The rest is sugar.", 'Casi todo es azúcar. Lo demás también.'),
  plugs: t('Two for one. One for each ear.', 'Dos por uno. Uno para cada oreja.'),
  gloves: t('They fit nobody. They work for everybody.', 'No le quedan a nadie. Le sirven a todos.'),
  letter: t("I didn't read it. Twice.", 'No la leí. Dos veces.'),
  lipstick: t('Black. I only sell the one.', 'Negro. No vendo otro.'),
  cord: t('It is long. So was the day.', 'Es larga. El día también.'),
  box: t("Assorted. That means I didn't look.", 'Surtidos. O sea que no miré.'),
  coffee: t("From my own pot. Don't ask how old.", 'De mi cafetera. No preguntes de cuándo.'),
  alarm: t('It works. Everybody hates it.', 'Funciona. Todos lo odian.'),
};

export const STICKER_LINES: Record<StickerId, T> = {
  bolt: t("It sticks. That's the whole idea.", 'Se pega. Esa es toda la idea.'),
  star: t("Gold star. I didn't ask what for.", 'Estrella dorada. No pregunté por qué.'),
  glitter: t('You will find it everywhere. For years.', 'La vas a encontrar en todos lados. Por años.'),
  corner: t("That's a fold. I charge for the thumb.", 'Es un doblez. Lo que cobro es el pulgar.'),
  magnet: t('It likes the till. I had to pull.', 'Le gusta la caja. Tuve que jalar.'),
  bell: t('Small bell. Big opinion.', 'Campana chica. Opinión grande.'),
  lips: t("They don't talk. That's why I like them.", 'No hablan. Por eso me caen bien.'),
  umbrella: t("For indoors. I don't believe in bad luck.", 'Para adentro. No creo en la mala suerte.'),
};

export const FUSE_LINE = t('Everybody forgets one. Once.', 'Todos se olvidan de uno. Una vez.');

/** You sell him a lamp. */
export const SELLING_LINES = [
  t('About half. It has a past now.', 'Más o menos la mitad. Ahora tiene un pasado.'),
  t("I'll find it a quiet shelf.", 'Le voy a buscar una repisa tranquila.'),
  t('It was a good lamp. Now it is a cheap one.', 'Era una buena lámpara. Ahora es barata.'),
  t('No tears on the counter. The wood swells.', 'Sin llorar en el mostrador. La madera se hincha.'),
  t('I have paid more for worse.', 'He pagado más por peores.'),
  t('Still warm. That is not worth more.', 'Todavía está caliente. No por eso vale más.'),
];
/** You bought it this evening. */
export const QUICK_RETURN_LINE = t(
  'That was quick. Now it counts as used.',
  'Qué rápido. Ahora ya cuenta como usada.',
);
/** Nothing hangs on your string any more. */
export const LAST_LAMP_LINE = t(
  'That was your last one. By the way, I sell lamps.',
  'Era la última que tenías. Por cierto, vendo lámparas.',
);

/** You want to see others. */
export const OTHERS_LINES = [
  t('You looked. That costs.', 'Miraste. Eso cuesta.'),
  t('These are the good ones. So were the others.', 'Estas son las buenas. Las otras también.'),
  t('Careful. They just woke up.', 'Con cuidado. Se acaban de despertar.'),
  t('I carry them. You carry the price.', 'Yo cargo las lámparas. Tú cargas el precio.'),
  t('Same shelf. Other side.', 'La misma repisa. Del otro lado.'),
  t('The bell is not for sale. People ask.', 'La campana no se vende. La gente pregunta.'),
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
];

/** The very first evening. */
export const FIRST_LINE = t(
  'Evening. I sell light. I take wing dust.',
  'Buenas. Vendo luz. Acepto polvo de ala.',
);
/** She was not dizzy enough, and one of your lamps went home with her. */
export const SOBER_LINE = t(
  'Still awake? The lamps are fine. It must be her.',
  '¿Sigue despierta? Las lámparas están bien. Es ella.',
);
export const LAST_EVENING_LINE = t(
  'Tomorrow is the last one. Same prices.',
  'Mañana es la última. Mismos precios.',
);
export const WELCOME_LINES = [
  t('You again. Good. For me.', 'Otra vez tú. Qué bien. Para mí.'),
  t('She sleeps? Then we whisper. Whispering is free.', '¿Ya se durmió? Hablemos bajito. Eso es gratis.'),
  t('Still open. Barely.', 'Sigue abierto. Apenas.'),
  t('Long week. Good thing I charge by the lamp.', 'Semana larga. Menos mal que cobro por lámpara.'),
  t('I heard your jar on the stairs.', 'Oí tu frasco desde la escalera.'),
  t('Touch what you like. Then pay for it.', 'Toca lo que quieras. Luego págalo.'),
];

/** You point at something you cannot pay. */
export const NO_CREDIT_LINES = [
  t('Dust first. Then light.', 'Primero el polvo. Luego la luz.'),
  t('It waits. I do not lend.', 'Ella espera. Yo no fío.'),
  t('I can count. So can you.', 'Yo sé contar. Tú también.'),
];
export const STRING_FULL_LINE = t(
  'No free socket. I counted twice.',
  'No hay sóquet libre. Los conté dos veces.',
);
export const POCKETS_FULL_LINE = t('Three pockets. All of them full.', 'Tres bolsillos. Todos llenos.');
