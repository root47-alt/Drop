/** She has an opinion about every one of your lamps. */
import { t } from '../t.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Bark } from '../types.ts';
import {
  SMUG,
  BEAMING,
  LAUGHING,
  STRICT,
  HURT,
  SHY,
  STARTLED,
  BLANK,
  SOFT,
  AMAZED,
  CONTENT,
} from './faces.ts';

/** The first time in a run that a lamp does something. Plain bulbs do not get a line, and some lamps never do a thing. */
export const firstFlare: Partial<Record<LampId, Bark>> = {
  eye: {
    say: t("That one's LOOKING at me. Make it stop.", 'Esa se me queda VIENDO. Dile que ya le pare.'),
    pose: SHY,
  },
  radio: {
    say: t('Turn it up!~ This is my favorite STATIC.', '¡Súbele!~ Es mi ESTÁTICA favorita.'),
    pose: LAUGHING,
  },
  moth: {
    say: t("Is that supposed to be me? I'm WIDER.", '¿Esa se supone que soy yo? Soy más ANCHA.'),
    pose: HURT,
  },
  lipstick: {
    say: t('Same shade as mine. One of us has to CHANGE.', 'Mi mismo tono. Una de las dos se CAMBIA.'),
    pose: HURT,
  },
  neon: {
    say: t('It buzzes when I lie. Who INSTALLED that?', 'Zumba cuando miento. ¿Quién INSTALÓ eso?'),
    pose: STARTLED,
  },
  strobe: {
    say: t('Stop that. I look like a slide SHOW.', 'Ya basta. Parezco una PRESENTACIÓN.'),
    pose: STARTLED,
  },
  siren: {
    say: t("I didn't DO it! ...Oh. It's a lamp.", '¡Yo no FUI! ...Ah. Es una lámpara.'),
    pose: STARTLED,
  },
  disco: {
    say: t('Mommy does not dance. ...ONE song.', 'Mami no baila. ...UNA canción.'),
    pose: SMUG,
  },
  grow: {
    say: t(
      "It lives on my LIES. No wonder it's so TALL.",
      'Come puras MENTIRAS mías. Con razón está tan ALTA.',
    ),
    pose: STARTLED,
  },
  ghost: {
    say: t('A night light? For MOMMY? ...Leave it on.', '¿Una luz de noche? ¿Para MAMI? ...Déjala prendida.'),
    pose: SMUG,
  },
  banker: {
    say: t('Shh. That lamp is READING.', 'Shhh. Esa lámpara está LEYENDO.'),
    pose: BLANK,
  },
  traffic: {
    say: t('Green! Red! Make up your MIND!', '¡Verde! ¡Rojo! ¡DECÍDETE!'),
    pose: STRICT,
  },
  cellar: {
    say: t('Why does it smell like POTATOES?', '¿Por qué huele a PAPAS?'),
    pose: BLANK,
  },
  lighthouse: {
    say: t(
      'That lighthouse looked at me. And AGAIN. And AGAIN.',
      'Ese faro me miró. Y OTRA vez. Y OTRA vez.',
    ),
    pose: STARTLED,
  },
  toast: {
    say: t('It popped!~ Mommy gets the CRUST.', '¡Ya saltó!~ La ORILLITA es de Mami.'),
    pose: LAUGHING,
  },
  moon: {
    say: t("Is that the moon? Tell it I'm OUT.", '¿Esa es la luna? Dile que SALÍ.'),
    pose: SHY,
  },
  lava: {
    say: t("It's been digesting since the SEVENTIES.", 'Lleva haciendo la digestión desde los SETENTA.'),
    pose: BLANK,
  },
  timer: {
    say: t('Ding! Am I DONE?', '¡Ding! ¿Ya estoy LISTA?'),
    pose: STARTLED,
  },
  doorbell: {
    say: t('Your doorbell GLOWS? Let it in.~', '¿Tu timbre BRILLA? Que pase.~'),
    pose: SMUG,
  },
  exit: {
    say: t('EXIT? But we just got here.', '¿Ya nos vamos? Si acabamos de LLEGAR.'),
    pose: HURT,
  },
  sunrise: {
    say: t("That's not funny. What TIME is it?", 'Eso no da risa. ¿Qué HORA es?'),
    pose: STARTLED,
  },
  saver: {
    say: t('Look at it, saving. What a CHEAPSKATE.', 'Mírala cómo ahorra. Qué TACAÑA.'),
    pose: HURT,
  },
  fireflies: {
    say: t("Don't wave. I know two of THEM.", 'No saludes. A dos de esas las CONOZCO.'),
    pose: SHY,
  },
  candle: {
    say: t('Nobody BREATHE.', 'Que nadie RESPIRE.'),
    pose: STARTLED,
  },
  taped: {
    say: t("That one's held together by tape. SAME.", 'Esa se sostiene con cinta. IGUAL que yo.'),
    pose: CONTENT,
  },
  spark: {
    say: t('Every Blackout makes it brighter. SUSPICIOUS.', 'Con cada Apagón brilla más. SOSPECHOSO.'),
    pose: SMUG,
  },
  battery: {
    say: t("Be nice to that one. It's been through a LOT.", 'Trátala bien. Ha pasado por MUCHO.'),
    pose: SOFT,
  },
  black: {
    say: t('Why does everybody have TEETH?', '¿Por qué todo el mundo tiene DIENTES?'),
    pose: STARTLED,
  },
  ship: {
    say: t('Are we sailing? My stomach says YES.', '¿Vamos en barco? Mi panza dice que SÍ.'),
    pose: AMAZED,
  },
  phone: {
    say: t("If that's for me, I'm HERE.", 'Si es para mí, SÍ estoy.'),
    pose: AMAZED,
  },
  gold: {
    say: t(
      'Is it real gold? Mommy already bit it. It tastes like BULB.',
      '¿Es oro de verdad? Mami ya lo mordió. Sabe a FOCO.',
    ),
    pose: SMUG,
  },
  piggy: {
    say: t('It eats DUST? Finally, a friend.', '¿Come POLVO? Por fin alguien me entiende.'),
    pose: BEAMING,
  },
  fairy: {
    say: t(
      "It's copying the other one! I'm telling MOMMY. ...Oh.",
      '¡Está copiando a la otra! Se lo voy a decir a MAMI. ...Ah.',
    ),
    pose: STRICT,
  },
  twin: {
    say: t('Two of them? Or is that just ME?', '¿Son dos? ¿O soy YO?'),
    pose: BLANK,
  },
  prism: {
    say: t('Every color at once? SHOW-OFF.', '¿Todos los colores a la vez? PRESUMIDA.'),
    pose: STRICT,
  },
  snail: {
    say: t("Shh. It thinks it's FAST.", 'Shhh. Se cree RÁPIDA.'),
    pose: SMUG,
  },
  globe: {
    say: t("It's snowing in there. We should CALL somebody.", 'Ahí adentro está nevando. Hay que AVISAR.'),
    pose: STARTLED,
  },
  lantern: {
    say: t("Paper AND fire? Who's in charge of this?", '¿Papel Y fuego? ¿Quién está a cargo?'),
    pose: STRICT,
  },
  spot: {
    say: t("Finally! Somebody lit Mommy's good SIDE.~", '¡Por fin! Alguien iluminó el lado BUENO de Mami.~'),
    pose: BEAMING,
  },
  dice: { say: t("It's just guessing. Like YOU.~", 'Nada más adivina. Como TÚ.~'), pose: SMUG },
  arrow: {
    say: t("It's pointing at me. That's MY job.", 'Me está señalando. Ese es MI trabajo.'),
    pose: HURT,
  },
  dollhouse: {
    say: t('Who lives in there? Do they need a MOMMY?', '¿Quién vive ahí? ¿No necesitan una MAMI?'),
    pose: AMAZED,
  },
  cat: {
    say: t('The cat knows everything. Do not ask the CAT.', 'El gato lo sabe todo. No le preguntes al GATO.'),
    pose: SHY,
  },
  cuckoo: { say: t('Cuckoo? Who are you calling CUCKOO?', '¿Cucú? ¿A quién le dices CUCÚ?'), pose: STRICT },
  ring: {
    say: t('I tell the truth ONCE, and somebody films it.', 'Digo la verdad UNA vez, y alguien la graba.'),
    pose: SHY,
  },
  pumpkin: {
    say: t('I make that face too. At BREAKFAST.', 'Yo también pongo esa cara. En el DESAYUNO.'),
    pose: BLANK,
  },
  microphone: {
    say: t('Is this thing on? Mommy will now SING.~', '¿Esto está prendido? Mami va a CANTAR.~'),
    pose: BEAMING,
  },
  sparkler: {
    say: t('Whose birthday is it? ...Is it MINE?', '¿De quién es el cumpleaños? ...¿MÍO?'),
    pose: AMAZED,
  },
  emergency: {
    say: t(
      "Don't panic, sweetie. Mommy packed SNACKS.~",
      'Que no cunda el pánico, mi cielo. Mami trae GALLETAS.~',
    ),
    pose: BEAMING,
  },
  bicycle: { say: t("Where's the rest of the BICYCLE?", '¿Y el resto de la BICICLETA?'), pose: BLANK },
  bus: { say: t("Is that the number nine? You're LATE.", '¿Ese es el nueve? Vienes TARDE.'), pose: STRICT },
  stars: {
    say: t("Those aren't real stars. Don't tell THEM.", 'No son estrellas de verdad. No les DIGAS.'),
    pose: SHY,
  },
  tophat: {
    say: t('Somebody lives in there. I saw the EARS.', 'Ahí adentro vive alguien. Le vi las OREJAS.'),
    pose: STARTLED,
  },
  cone: {
    say: t('A cone? Are they repairing your CEILING?', '¿Un cono? ¿Te están arreglando el TECHO?'),
    pose: BLANK,
  },
  genie: {
    say: t('You made a wish? Say more LAMPS!~', '¿Pediste un deseo? ¡Pide más LÁMPARAS!~'),
    pose: SMUG,
  },
  chandelier: {
    say: t('A chandelier? On the SIXTH floor?', 'Candil de la calle... y ahora de tu CASA.'),
    pose: AMAZED,
  },
  transformer: {
    say: t(
      'It says "do not touch". Mommy started reading at TOUCH.',
      'Dice "no tocar". Mami empezó a leer en TOCAR.',
    ),
    pose: SMUG,
  },
  ufo: {
    say: t('It came all the way from space to give me THIS?', '¿Vino desde el espacio a darme ESTO?'),
    pose: HURT,
  },
  mirror: {
    say: t("Who's SHE? ...Oh. Hello, Mommy.~", '¿Y ESA quién es? ...Ah. Hola, Mami.~'),
    pose: STARTLED,
  },
  keyhole: {
    say: t('No peeking at the CARDS! ...Fine. TWO.', '¡No se espían las CARTAS! ...Bueno. DOS.'),
    pose: SMUG,
  },
};
