/**
 * The nights: what she has trained with by day, how she comes in, and the first thing she says.
 *
 * `training` stands on Watt's paper for tomorrow, and on the card of the very first night.
 * `arrival` stands on the card at the table: what one can see of the training. The narrator, dry.
 * `hello` is her first line of the night. She beams, whatever has happened.
 *
 * Every night has several versions. The very first run of a player gets the first one of each.
 */
import { t } from './t.ts';
import type { T } from '../engine/i18n.ts';
import type { Run } from '../rules/model.ts';

export interface NightText {
  training: T;
  arrival: T;
  hello: T;
}

/** A short scene for the first time a player gets to a night, by its number from 0 on. They are written later. */
export const SCENES: Partial<Record<number, string>> = {};

export const WEEK: readonly (readonly NightText[])[] = [
  // 60 W
  [
    {
      training: t('A fridge, with the door open.', 'Un refrigerador con la puerta abierta.'),
      arrival: t('There is frost on the tips of her antennae.', 'Tiene escarcha en la punta de las antenas.'),
      hello: t(
        'Mommy held the door for a fridge all day. Not one THANK you.',
        'Mami le sostuvo la puerta a un refrigerador. Ni las GRACIAS dio.',
      ),
    },
    {
      training: t(
        'The little light in an oven, all through a lasagna.',
        'La lucecita de un horno, durante toda una lasaña.',
      ),
      arrival: t(
        'She smells of cheese and will not talk about it.',
        'Huele a queso y no quiere hablar de eso.',
      ),
      hello: t(
        'Mommy watched a whole lasagna.~ She CRIED at the cheese.',
        'Mami vio una lasaña completa.~ LLORÓ en la parte del queso.',
      ),
    },
    {
      training: t(
        "Somebody's phone on the night bus. She read along.",
        'El teléfono de alguien en el autobús nocturno. Fue leyendo.',
      ),
      arrival: t('She got off eleven stops too late.', 'Se bajó once paradas después.'),
      hello: t(
        "He's still TYPING. Mommy couldn't get off.~",
        'Él sigue ESCRIBIENDO. Mami no se pudo bajar.~',
      ),
    },
  ],
  // 150 W
  [
    {
      training: t('A street lamp. She stood right under it.', 'Un farol de la calle. Se paró justo debajo.'),
      arrival: t(
        'Three small moths are waiting outside for an autograph.',
        'Afuera, tres polillas chiquitas esperan un autógrafo.',
      ),
      hello: t('The street lamp blinked FIRST.~', 'El farol parpadeó PRIMERO.~'),
    },
    {
      training: t('The vending machine at the bus stop.', 'La máquina expendedora de la parada.'),
      arrival: t(
        'Her pockets rattle with coins. They are not hers.',
        'Le suenan monedas en los bolsillos. No son suyas.',
      ),
      hello: t('Mommy waited for B4 all day. It never FELL.', 'Mami esperó el B4 todo el día. Nunca CAYÓ.'),
    },
    {
      training: t('A copy machine, with the lid open.', 'Una fotocopiadora con la tapa abierta.'),
      arrival: t(
        'She has brought sixty pictures of her own face.',
        'Trajo sesenta copias de su propia cara.',
      ),
      hello: t('Sixty Mommies.~ And not one of them can SHUFFLE.', 'Sesenta Mamis.~ Y ninguna sabe BARAJAR.'),
    },
  ],
  // 400 W
  [
    {
      training: t('A shop window on the corner.', 'Una vitrina en la esquina.'),
      arrival: t(
        'There is still a price tag on her left wing.',
        'Todavía trae la etiqueta del precio en el ala izquierda.',
      ),
      hello: t(
        'Three people waved at Mommy.~ Two were PLASTIC.',
        'Tres personas saludaron a Mami.~ Dos eran de PLÁSTICO.',
      ),
    },
    {
      training: t(
        "A dentist's lamp. She kept her mouth open.",
        'La lámpara de un dentista. No cerró la boca.',
      ),
      arrival: t('She has a sticker. It says VERY BRAVE.', 'Trae una calcomanía. Dice MUY VALIENTE.'),
      hello: t(
        'He said open wide.~ So Mommy opened her WINGS.',
        'Dijo "abra grande".~ Y Mami abrió las ALAS.',
      ),
    },
    {
      training: t(
        'A parked car that had left its lights on.',
        'Un auto estacionado con las luces prendidas.',
      ),
      arrival: t('Downstairs a man is calling a tow truck.', 'Allá abajo un señor está llamando a la grúa.'),
      hello: t(
        "His lights were on. Mommy stayed until they WEREN'T.",
        'Dejó las luces prendidas. Mami se quedó hasta que NO.',
      ),
    },
  ],
  // 1,100 W
  [
    {
      training: t('The movies. She sat very close.', 'El cine. Se sentó muy cerca.'),
      arrival: t('There is popcorn in her hair.', 'Tiene palomitas en el pelo.'),
      hello: t(
        'Mommy sat on the projector.~ The film got WINGS.',
        'Mami se sentó en el proyector.~ A la película le salieron ALAS.',
      ),
    },
    {
      training: t(
        'A spotlight in a theater. Nobody had asked her.',
        'El reflector de un teatro. Nadie la había llamado.',
      ),
      arrival: t('She is carrying flowers. The card says Hamlet.', 'Trae flores. La tarjeta dice Hamlet.'),
      hello: t(
        'They all stood up for Mommy.~ She was in the WAY.',
        'Todos se pararon a ver a Mami.~ Es que TAPABA.',
      ),
    },
    {
      training: t('A carousel, nineteen times around.', 'Un carrusel, diecinueve vueltas.'),
      arrival: t('She walks in slightly to the left.', 'Entra un poco hacia la izquierda.'),
      hello: t(
        "Nineteen rounds.~ Mommy's horse came in FOURTH.",
        'Diecinueve vueltas.~ El caballo de Mami llegó CUARTO.',
      ),
    },
  ],
  // 3,000 W
  [
    {
      training: t('The stadium. All four towers of it.', 'El estadio. Las cuatro torres.'),
      arrival: t('She has grass on her elbows, and a whistle.', 'Trae pasto en los codos y un silbato.'),
      hello: t(
        'Twenty-two people came to watch Mommy.~ They brought a BALL.',
        'Veintidós personas fueron a ver a Mami.~ Llevaron una PELOTA.',
      ),
    },
    {
      training: t(
        'A film crew that was making daylight at midnight.',
        'Un rodaje donde hacían de día a medianoche.',
      ),
      arrival: t('Somebody has powdered her nose.', 'Alguien le empolvó la nariz.'),
      hello: t(
        'They shouted CUT. Mommy had only just started.~',
        'Gritaron CORTE. Y Mami apenas iba empezando.~',
      ),
    },
    {
      training: t(
        'A greenhouse. The tomatoes are up late too.',
        'Un invernadero. Los tomates tampoco duermen.',
      ),
      arrival: t('She has brought you a tomato. It is exhausted.', 'Te trajo un tomate. Está agotado.'),
      hello: t(
        "The tomatoes think it's noon.~ Mommy didn't SAY anything.",
        'Los tomates creen que es mediodía.~ Mami no DIJO nada.',
      ),
    },
  ],
  // 8,000 W
  [
    {
      training: t('The lighthouse.', 'El faro.'),
      arrival: t('Every ten seconds she looks at the wall.', 'Cada diez segundos mira la pared.'),
      hello: t(
        'It looks away every ten seconds. Mommy WON.~',
        'Cada diez segundos mira para otro lado. GANÓ Mami.~',
      ),
    },
    {
      training: t(
        'The fireworks over the harbor, from the inside.',
        'Los fuegos artificiales del puerto, desde adentro.',
      ),
      arrival: t('She smells of smoke and applause.', 'Huele a humo y a aplausos.'),
      hello: t("They all said 'ooh.'~ Mommy took a BOW.", 'Todos dijeron "ooh".~ Mami hizo una REVERENCIA.'),
    },
    {
      training: t('The moon. She says it was an accident.', 'La luna. Dice que fue un accidente.'),
      arrival: t(
        'There is moon dust on her sleeves. She says it is flour.',
        'Trae polvo de luna en las mangas. Dice que es harina.',
      ),
      hello: t(
        'Moon? WHAT moon? Mommy was at the dentist.',
        '¿Luna? ¿CUÁL luna? Mami estaba en el dentista.',
      ),
    },
  ],
  // 20,000 W
  [
    {
      training: t('The airport. Both runways.', 'El aeropuerto. Las dos pistas.'),
      arrival: t(
        'She comes in with her arms out, and lands well.',
        'Entra con los brazos abiertos y aterriza bien.',
      ),
      hello: t(
        'All those lights are for Mommy.~ The planes are just LOST.',
        'Todas esas luces son para Mami.~ Los aviones andan PERDIDOS.',
      ),
    },
    {
      training: t(
        'A power plant. They asked her to leave.',
        'Una central eléctrica. Le pidieron que se fuera.',
      ),
      arrival: t('Her hair has not come down yet.', 'Todavía no se le baja el pelo.'),
      hello: t(
        'Mommy pressed one little button.~ It was the TOWN.',
        'Mami apretó un botoncito.~ Era el PUEBLO.',
      ),
    },
    {
      training: t(
        'Lightning. She waited on the roof with her arms up.',
        'Un rayo. Lo esperó en la azotea con los brazos arriba.',
      ),
      arrival: t(
        'Now comes the thunder. She says it is always late.',
        'Ahora llega el trueno. Ella dice que siempre se tarda.',
      ),
      hello: t('Lightning never comes twice. SNOB.', 'El rayo nunca cae dos veces. Qué CREÍDO.'),
    },
  ],
];

/** After the week it is always the sun. One version after the other. */
export const ENDLESS: readonly NightText[] = [
  {
    training: t('The sun. She squints.', 'El sol. Entrecierra los ojos.'),
    arrival: t('She sits down next to the chair, then on it.', 'Se sienta junto a la silla y luego en ella.'),
    hello: t(
      'Mommy trained with the sun.~ Why are you GREEN?',
      'Mami entrenó con el sol.~ ¿Por qué te ves VERDE?',
    ),
  },
  {
    training: t('The sun again. They have an understanding.', 'Otra vez el sol. Ya se entienden.'),
    arrival: t('She has a tan in the shape of a leaf.', 'Trae un bronceado con forma de hoja.'),
    hello: t('The sun goes down when it sees MOMMY.~', 'El sol se esconde cuando ve a MAMI.~'),
  },
  {
    training: t('The sun, once around. She flew after it.', 'El sol, la vuelta completa. Lo siguió volando.'),
    arrival: t(
      'There is sand in her sleeves, from somewhere nice.',
      'Trae arena en las mangas, de algún lugar bonito.',
    ),
    hello: t(
      'Mommy followed it all the way around. Same SUN.',
      'Mami lo siguió la vuelta entera. Era el mismo SOL.',
    ),
  },
  {
    training: t('The sun, through a magnifying glass.', 'El sol, con lupa.'),
    arrival: t(
      'Her shopping list has a small round hole in it.',
      'Su lista de compras tiene un agujerito redondo.',
    ),
    hello: t(
      "Don't stand too close to Mommy.~ She still GLOWS.",
      'No te acerques mucho a Mami.~ Todavía ALUMBRA.',
    ),
  },
  {
    training: t(
      'Two suns. She will not say where the other one is from.',
      'Dos soles. No dice de dónde sacó el otro.',
    ),
    arrival: t('She has two shadows. They do not get along.', 'Tiene dos sombras. No se llevan bien.'),
    hello: t("Don't ask Mommy about the second SUN.~", 'A Mami no le preguntes por el segundo SOL.~'),
  },
];

/** Which night: the `night` of a run from 0 on, and whether she comes for it `again` because she stayed sober. */
type WhichNight = Pick<Run, 'seed' | 'night' | 'again'>;

/**
 * The texts of a night. They hang on the cards of the run and not on chance, because Watt's paper, the card at the
 * table and her first line are three parts of one story.
 */
export function nightText({ seed, night, again }: WhichNight): NightText {
  const isInTheWeek = night < WEEK.length;
  const versions = isInTheWeek ? WEEK[night] : ENDLESS;
  const first = isInTheWeek ? Math.floor(seed / versions.length ** night) : seed + night;
  return versions[(first + Number(again)) % versions.length];
}

/** The same for the paper on Watt's counter, while the run stands between two nights. */
export const tomorrowsText = ({ seed, night, again }: WhichNight): NightText =>
  nightText({ seed, night: again ? night : night + 1, again });
