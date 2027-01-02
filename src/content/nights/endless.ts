/**
 * After the week she comes back every night, for as long as you stay up, and nearly always it is the sun that she has
 * trained with. One version after the other. What the three texts are for: src/content/nights.ts.
 */
import type { NightText } from '../nights.ts';
import { t } from '../t.ts';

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
    arrival: t('She says she has a tan now. On the inside.', 'Dice que ya se bronceó. Por dentro.'),
    hello: t('The sun HIDES when it sees Mommy.~', 'El sol se esconde cuando ve a MAMI.~'),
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
  {
    training: t('The sun. First one to blink loses.', 'El sol. Pierde el primero que parpadee.'),
    arrival: t(
      'It was cloudy all afternoon. Now you know why.',
      'Estuvo nublado toda la tarde. Ahora ya sabes por qué.',
    ),
    hello: t(
      'Mommy had a staring contest with the sun. It BLINKED.',
      'Mami jugó con el sol a no parpadear. Parpadeó ÉL.',
    ),
  },
  {
    training: t('The sun, for breakfast, lunch and dinner.', 'El sol, de desayuno, comida y cena.'),
    arrival: t('She says she is full. Then she looks up.', 'Dice que está llena. Luego mira hacia arriba.'),
    hello: t(
      'Mommy had the sun for lunch.~ What is there for DESSERT?',
      'Mami almorzó sol.~ ¿Y qué hay de POSTRE?',
    ),
  },
  {
    training: t(
      'Every sunset in the world, one after another.',
      'Todos los atardeceres del mundo, uno tras otro.',
    ),
    arrival: t('The room smells of six oceans.', 'El cuarto huele a seis mares.'),
    hello: t(
      'Sixty sunsets in one day. Mommy clapped at every ONE.',
      'Sesenta atardeceres en un día. Mami les aplaudió a TODOS.',
    ),
  },
  {
    training: t('The sun, at the beach, with a good book.', 'El sol, en la playa, con un buen libro.'),
    arrival: t('The chair is warm before she sits down.', 'La silla ya está tibia antes de que se siente.'),
    hello: t(
      'Mommy read a whole book in the sun. Now it has no LETTERS.',
      'Mami leyó un libro entero bajo el sol. Ya no tiene LETRAS.',
    ),
  },
  {
    training: t('A star that has no name yet.', 'Una estrella que todavía no tiene nombre.'),
    arrival: t(
      'You count the stars in your window. One is missing.',
      'Cuentas las estrellas de tu ventana. Falta una.',
    ),
    hello: t(
      'No star is missing, sweetie.~ Mommy COUNTED them.',
      'No falta ninguna estrella, mi cielo.~ Mami las CONTÓ.',
    ),
  },
  {
    training: t(
      'The sun, from very close. She knocked first.',
      'El sol, desde muy cerca. Primero tocó la puerta.',
    ),
    arrival: t('She smells of toast again.', 'Otra vez huele a pan tostado.'),
    hello: t(
      'Mommy went to see the sun. It was on its way OUT.',
      'Mami fue a ver al sol. Él ya iba de SALIDA.',
    ),
  },
  {
    training: t(
      'Every lamp that somebody left on at noon.',
      'Cada lámpara que alguien dejó prendida a mediodía.',
    ),
    arrival: t('She has made a list. There are names on it.', 'Hizo una lista. Trae nombres.'),
    hello: t(
      'Who leaves a light on at NOON? Mommy wrote down their names.',
      '¿Quién deja la luz prendida a MEDIODÍA? Mami anotó los nombres.',
    ),
  },
  {
    training: t("Tomorrow's sun. She could not wait.", 'El sol de mañana. No se aguantó las ganas.'),
    arrival: t('It may get light a little later tomorrow.', 'Puede que mañana amanezca un poco más tarde.'),
    hello: t(
      'Mommy already had the sun from TOMORROW.~ Did you need it?',
      'Mami ya se adelantó el sol de MAÑANA.~ ¿Lo ibas a usar?',
    ),
  },
];
