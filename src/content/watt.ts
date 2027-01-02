/**
 * What Watt says about the things he sells. Very little, and every line sounds like a price.
 * He never speaks: his till prints it. Whatever else he says is in wattchat.ts.
 */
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
  moth: t("The moth came with it. I don't ask.", 'Ya venía habitado. Yo no pregunto.'),
  lipstick: t('Not your color. I say that to everybody.', 'No es tu color. Se lo digo a todo el mundo.'),
  spot: t("Cats love it. Thieves don't.", 'A los gatos les encanta. A los ladrones, no.'),
  neon: t('From a dentist. It scared people.', 'Era de un dentista. La gente se asustaba.'),
  strobe: t('On, off, on. One price.', 'Prende, apaga, prende. Un solo precio.'),
  siren: t('The firemen want it back. So hurry.', 'Los bomberos la quieren de vuelta. Apúrate.'),
  disco: t('It turns. Nobody can stop it.', 'Gira. No hay quien la detenga.'),
  grow: t('My tomatoes miss it already.', 'Mis tomates ya la extrañan.'),
  ghost: t('For people who are not afraid.', 'Para gente que no tiene miedo.'),
  banker: t('It has read everything. It says nothing.', 'Ya leyó todo. No cuenta nada.'),
  traffic: t('That corner is very exciting now.', 'Esa esquina se puso muy emocionante.'),
  cellar: t("Don't ask what else was down there.", 'No preguntes qué más había abajo.'),
  lighthouse: t('Some ship is looking for this.', 'Algún barco lo anda buscando.'),
  toast: t('Smells of breakfast. No charge.', 'Huele a desayuno. Eso no lo cobro.'),
  moon: t('Not the real one. That one I only rent.', 'No es la de verdad. Esa solo la rento.'),
  lava: t('It does nothing, slowly.', 'No hace nada, pero despacio.'),
  timer: t('Three minutes. Exactly.', 'Tres minutos. Exactos.'),
  doorbell: t("If it rings, it's for you now.", 'Si suena, ahora es para ti.'),
  exit: t('My shop has one exit less now.', 'Mi tienda ya tiene una salida menos.'),
  sunrise: t('I never see the real one. I close late.', 'El de verdad nunca lo veo. Cierro tarde.'),
  saver: t("It saves. You pay. That's business.", 'El foco ahorra, tú pagas. Así es esto.'),
  fireflies: t('They have names. I forgot them.', 'Tienen nombre. Se me olvidaron.'),
  candle: t('It burns down. Then you need another one.', 'Se consume. Luego necesitas otra.'),
  taped: t('The tape was the expensive part.', 'Lo caro fue la cinta.'),
  fuse: t('Safety first. Payment before that.', 'La seguridad es primero. Antes va el pago.'),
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
  prism: t(
    'White light in, colors out. Colors cost extra.',
    'Entra luz blanca, salen colores. El color va aparte.',
  ),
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
  bus: t('It is never there when you wait for it.', 'Nunca llega cuando lo esperas.'),
  stars: t('All the stars. Batteries are extra.', 'Todas las estrellas. Las pilas van aparte.'),
  tophat: t(
    'Somebody with long ears lives in it. He pays rent.',
    'Adentro vive alguien de orejas largas. Me paga renta.',
  ),
  cone: t('Somebody is still driving around it.', 'Alguien todavía le está dando la vuelta.'),
  genie: t('The genie is on vacation. He left a tip.', 'El genio está de vacaciones. Dejó propina.'),
  plasma: t('It follows your finger. Everybody tries it.', 'Te sigue el dedo. Todos lo prueban.'),
  bag: t('That is my own sign. Business is bad.', 'Es mi propio letrero. El negocio va mal.'),
  chandelier: t('You need a higher ceiling. I sell none.', 'Te falta un techo más alto. No vendo techos.'),
  transformer: t('It hums. The music is free.', 'Zumba. La música va gratis.'),
  ufo: t('It landed on my roof. My roof, my lamp.', 'Aterrizó en mi techo. Mi techo, mi lámpara.'),
  mirror: t('It shows you who pays.', 'Te muestra quién paga.'),
  keyhole: t('There used to be a door around it.', 'Antes tenía una puerta alrededor.'),
  rainbow: t('All the colors, one price. I must be tired.', 'Todos los colores, un precio. Ando cansado.'),
};

/** For tricks and stickers two lines each, because one buys them again and again. */
export const TRICK_LINES: Record<TrickId, readonly T[]> = {
  flashlight: [
    t("It shows what's there. I promise nothing else.", 'Muestra lo que hay. Más no prometo.'),
    t('Point it away from her. She follows.', 'No le apuntes a ella. Se va tras la luz.'),
  ],
  photo: [
    t('Smiling costs extra.', 'La sonrisa va aparte.'),
    t('One picture. She will want to see it first.', 'Una sola foto. Ella la va a querer ver antes.'),
  ],
  magnifier: [
    t('The small print gets bigger. So does the price.', 'La letra chica crece. El precio también.'),
    t('It is not broken. That is your thumb.', 'No está rota. Es tu pulgar.'),
  ],
  sugar: [
    t("It's mostly sugar. The rest is sugar.", 'Casi todo es azúcar. Lo demás también.'),
    t(
      'She says she never touches it. The jar says otherwise.',
      'Ella dice que no lo prueba. El frasco dice otra cosa.',
    ),
  ],
  plugs: [
    t('Two for one. One for each ear.', 'Dos por uno. Uno para cada oreja.'),
    t('Say something. ...See? They work.', 'Di algo. ...¿Ves? Funcionan.'),
  ],
  gloves: [
    t('They fit nobody. They work for everybody.', 'No le quedan a nadie. Les sirven a todos.'),
    t('Somebody washed dishes in them. Once.', 'Alguien lavó platos con ellos. Una vez.'),
  ],
  letter: [
    t("I didn't read it. Twice.", 'No la leí. Dos veces.'),
    t('No stamp. It only has to cross a table.', 'Sin estampilla. Solo tiene que cruzar una mesa.'),
  ],
  lipstick: [
    t('Black. I only sell the one.', 'Negro. No vendo otro.'),
    t('She buys the same one. She gets a discount.', 'Ella compra el mismo. A ella le hago precio.'),
  ],
  cord: [
    t('It is long. So was the day.', 'Es larga. El día también.'),
    t(
      "Don't step on it. The manual says why. I sold the manual.",
      'No te tropieces. Lo decía el manual. Vendí el manual.',
    ),
  ],
  box: [
    t("Assorted. That means I didn't look.", 'Surtidos. O sea que no miré.'),
    t('I shook it. Most of them are fine.', 'La agité. Casi todos están bien.'),
  ],
  coffee: [
    t("From my own pot. Don't ask how old.", 'De mi cafetera. No preguntes de cuándo.'),
    t('It is not hot. It is strong.', 'Caliente no está. Fuerte sí.'),
  ],
  alarm: [
    t('It works. Everybody hates it.', 'Funciona. Todos lo odian.'),
    t('It has been ringing since Tuesday. Take it.', 'Suena desde el martes. Llévatelo.'),
  ],
};

export const STICKER_LINES: Record<StickerId, readonly T[]> = {
  bolt: [
    t("It sticks. That's the whole idea.", 'Se pega. Esa es toda la idea.'),
    t('My nephew drew it. I kept the money.', 'Lo dibujó mi sobrino. Cobro yo.'),
  ],
  star: [
    t("Gold star. I didn't ask what for.", 'Estrella dorada. No pregunté por qué.'),
    t('It fell off something better.', 'Se cayó de algo mejor.'),
  ],
  glitter: [
    t('You will find it everywhere. For years.', 'La vas a encontrar en todos lados. Por años.'),
    t('It is in the till now. Also in my soup.', 'Ya llegó a la caja. Y a mi sopa.'),
  ],
  corner: [
    t("That's a fold. I charge for the thumb.", 'Es un doblez. Lo que cobro es el pulgar.'),
    t('A library fines you for this. I am cheaper.', 'En la biblioteca te multan por esto. Yo cobro menos.'),
  ],
  magnet: [
    t('It likes the till. I had to pull.', 'Le gusta la caja. No la quería soltar.'),
    t('Keep it away from my scale. Too late.', 'Lejos de mi báscula. Demasiado tarde.'),
  ],
  bell: [
    t('Small bell. Big opinion.', 'Campana chica. Opinión grande.'),
    t('If you drop it, the whole house knows.', 'Si se te cae, se entera todo el edificio.'),
  ],
  lips: [
    t("These don't lie. Yet.", 'Estos no mienten. Todavía.'),
    t('Hers? I do not say. That costs extra.', '¿Que si son de ella? No digo. Eso va aparte.'),
  ],
  umbrella: [
    t("For indoors. I don't believe in bad luck.", 'Para abrirlo en la sala. No creo en la mala suerte.'),
    t('I sold ninety of these. It has not rained.', 'Vendí noventa de estos. No ha llovido.'),
  ],
};

/** A kiss under glass. */
export const KISS_LINES = [
  t('One kiss, under glass. I do not ask whose.', 'Un beso bajo vidrio. No pregunto de quién.'),
  t('Do not breathe on it. I just wiped it.', 'No le eches aliento al vidrio. Lo acabo de limpiar.'),
  t('She walks past it every night. Slowly.', 'Ella pasa enfrente todas las noches. Despacio.'),
];

export const FUSE_LINES = [
  t('Everybody forgets one. Once.', 'Todos se olvidan de uno. Una vez.'),
  t('It does nothing for weeks. Then it does everything.', 'Semanas sin hacer nada. Luego lo hace todo.'),
  t('It looks like nothing. Wait until night.', 'Parece poca cosa. Espera la noche.'),
];
