/**
 * House rules turn a night upside down. One sees them on her, on the light, on the cards or on the table.
 * She never wears anything else for them. Every house rule has an answer, and Watt tells it.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { Part, Run } from './model.ts';
import { ROUNDS_IN_A_HURRY, usualRounds } from './night.ts';
import { termsOf } from './tariffs.ts';

export interface HouseRuleKind {
  name: T;
  /** What one sees of it. */
  sign: T;
  /** One sentence, always true. */
  text: T;
  /** What helps. */
  advice: T;
  /** The first night on which it can come, counted from 0. */
  from: number;
  /** She writes no rule that would change nothing in this run. */
  onlyIf?: (run: Run) => boolean;
  /** What she can take is multiplied by this. */
  limit?: number;
  /** This part of her stays silent. */
  silent?: Part;
  /** What you get for choosing it: the nastier, the more. */
  dust?: number;
}

/** Whoever has never held the Blackout cannot know what it means that she does not hear you. */
const hasSaidAWord = ({ gentle, stats }: Run): boolean => !gentle || stats.returned + stats.lostRounds > 0;

export const HOUSE_RULES = {
  eyesShut: {
    name: t('EYES SHUT', 'OJOS CERRADOS'),
    sign: t('She plays with her eyes closed.', 'Ella juega con los ojos cerrados.'),
    text: t('Her eyes never point tonight.', 'Esta noche sus ojos no señalan nada.'),
    advice: t(
      'The other three point more often. Count what they have left.',
      'Las otras tres señalan más seguido. Cuenta lo que les queda.',
    ),
    from: 0,
    silent: 'eyes',
  },
  flatAntennae: {
    name: t('FLAT ANTENNAE', 'ANTENAS APLASTADAS'),
    sign: t('She presses her antennae flat to her hair.', 'Ella se aplasta las antenas contra el pelo.'),
    text: t('Her antennae never point tonight.', 'Esta noche sus antenas no señalan nada.'),
    advice: t('Watch her eyes, her wings and her mouth.', 'Fíjate en sus ojos, sus alas y su boca.'),
    from: 0,
    silent: 'antennae',
  },
  foldedWings: {
    name: t('FOLDED WINGS', 'ALAS PLEGADAS'),
    sign: t('She folds her wings tight behind her back.', 'Ella pliega las alas bien pegadas a la espalda.'),
    text: t('Her wings never point tonight.', 'Esta noche sus alas no señalan nada.'),
    advice: t('Watch her eyes, her antennae and her mouth.', 'Fíjate en sus ojos, sus antenas y su boca.'),
    from: 0,
    silent: 'wings',
  },
  openBook: {
    name: t('OPEN BOOK', 'LIBRO ABIERTO'),
    sign: t(
      'She is so excited that she cannot sit still.',
      'Está tan emocionada que no puede quedarse quieta.',
    ),
    text: t(
      'Before every card, one more part points. She can take a quarter more.',
      'Antes de cada carta señala una parte más. Ella aguanta más: x1.25.',
    ),
    advice: t(
      'More lies to catch! But fewer cards without a tag.',
      '¡Más mentiras que atrapar! Pero menos cartas sin papelito.',
    ),
    from: 0,
    limit: 1.25,
  },
  looseContact: {
    name: t('LOOSE CONTACT', 'FALSO CONTACTO'),
    sign: t(
      'The light flickers. Before every third pair it goes out.',
      'La luz parpadea. Cada tres pares se va.',
    ),
    text: t(
      'You make every third pair in the dark: nobody points. That pair: +4 A.',
      'De cada tres pares, el tercero sale a oscuras: nadie señala. Ese par: +4 A.',
    ),
    advice: t('Stop before the dark, or take a chance.', 'Detente antes de la oscuridad, o arriésgate.'),
    from: 1,
    dust: 2,
  },
  fullMoon: {
    name: t('FULL MOON', 'LUNA LLENA'),
    sign: t('The moon shines through one of her cards.', 'La luna atraviesa una de sus cartas.'),
    text: t(
      'One picture lies open in her fan all round long. She can take a quarter more.',
      'En su abanico, un dibujo se ve toda la ronda. Ella aguanta más: x1.25.',
    ),
    advice: t(
      'If a tag hangs on it, that tag is a lie: catch it!',
      'Si le ponen un papelito, es mentira: ¡atrápala!',
    ),
    from: 1,
    dust: 1,
    limit: 1.25,
  },
  bow: {
    name: t('A BOW ON A CARD', 'UN MOÑO EN UNA CARTA'),
    sign: t(
      'One card wears a pink bow. It jumps to another card every time.',
      'Una carta lleva un moño rosa. Cada vez salta a otra.',
    ),
    text: t(
      'Whenever you take the card with the bow: amps x1.5. She can take 1.5 times as much.',
      'Cada vez que tomes la carta del moño: amperes x1.5. Ella también aguanta x1.5.',
    ),
    advice: t(
      'It is worth most when you have many amps. It can sit on the Blackout, too!',
      'Vale más cuando tienes muchos amperes. ¡También puede estar en el Apagón!',
    ),
    from: 0,
    limit: 1.5,
  },
  earsShut: {
    name: t('FINGERS IN HER EARS', 'DEDOS EN LOS OÍDOS'),
    sign: t('She puts her fingers in her ears and hums.', 'Ella se tapa los oídos y tararea.'),
    text: t(
      'No word gives the Blackout back tonight: she cannot hear "Mine!" or "Yours!".',
      'Esta noche ninguna palabra le devuelve el Apagón: no oye ni "¡Mía!" ni "¡Tuya!".',
    ),
    advice: t(
      'Stop earlier. Only a love letter still works: she can read.',
      'Detente antes. Solo sirve una carta de amor: sabe leer.',
    ),
    from: 1,
    onlyIf: hasSaidAWord,
    dust: 3,
  },
  stickyFinger: {
    name: t('DIBS', '¡PIDO ESA!'),
    sign: t('She keeps a finger on your first lamp.', 'Ella deja un dedo sobre tu primera lámpara.'),
    text: t(
      'Your first lamp stays dark tonight, but its color still counts.',
      'Tu primera lámpara se queda a oscuras esta noche, pero su color sí cuenta.',
    ),
    advice: t('Hang your weakest lamp there.', 'Cuelga ahí tu lámpara más débil.'),
    from: 0,
    onlyIf: (run) => run.sockets.some((lamp) => lamp),
    dust: 1,
  },
  coldStart: {
    name: t('COLD START', 'ARRANQUE EN FRÍO'),
    sign: t('It is snowing outside. The room is cold.', 'Afuera nieva. El cuarto está frío.'),
    text: t('The first card is not free tonight.', 'Esta noche la primera carta no es gratis.'),
    advice: t('Start with a card without a tag.', 'Empieza con una carta sin papelito.'),
    from: 0,
    onlyIf: (run) => termsOf(run.tariff).firstCardIsFree,
    dust: 1,
  },
  cleanBacks: {
    name: t('CLEAN CARDS', 'CARTAS LIMPIAS'),
    sign: t('She has wiped every card.', 'Ella limpió todas las cartas.'),
    text: t('Stickers do nothing tonight.', 'Esta noche las calcomanías no hacen nada.'),
    advice: t('Trust your lamps, not your pictures.', 'Confía en tus lámparas, no en tus dibujos.'),
    from: 1,
    onlyIf: (run) => run.pictures.some(({ sticker }) => sticker),
    dust: 2,
  },
  handOnSwitch: {
    name: t('HAND ON THE SWITCH', 'NO TAN RÁPIDO'),
    sign: t('Her hand lies on the light switch.', 'Su mano está sobre el interruptor.'),
    text: t(
      'The switch works only once you have four pairs.',
      'El interruptor solo sirve cuando ya tienes cuatro pares.',
    ),
    advice: t('Four pairs is a long way. Take what is safe.', 'Cuatro pares son muchos. Vete a la segura.'),
    from: 2,
    dust: 1,
  },
  allAtOnce: {
    name: t('ALL AT ONCE', 'TODO DE UNA VEZ'),
    sign: t(
      'She shakes her head after every round. It is clear again at once.',
      'Después de cada ronda sacude la cabeza y ya está despejada.',
    ),
    text: t(
      'Only your best round counts. She can take a quarter less.',
      'Solo cuenta tu mejor ronda. Ella aguanta menos: x0.75.',
    ),
    advice: t(
      'Only one round has to be big. Go for the jackpot.',
      'Basta con una ronda grande. Ve por el premio mayor.',
    ),
    from: 2,
    dust: 2,
    limit: 0.75,
  },
  kissyNight: {
    name: t('KISSY NIGHT', 'NOCHE DE BESOS'),
    sign: t('Two of your lamps wear a kiss.', 'Dos de tus lámparas llevan un beso.'),
    text: t(
      'She kisses one more lamp. It works twice. Lose, and it goes out.',
      'Ella besa una lámpara más. Funciona dos veces. Si pierdes, se apaga.',
    ),
    advice: t(
      'Better a small round than a lost one: lose, and they go out.',
      'Mejor una ronda chiquita que perderla: si pierdes, se apagan.',
    ),
    from: 1,
    onlyIf: (run) => run.sockets.filter((lamp) => lamp && !lamp.underGlass).length >= 2,
  },
  twoBlackouts: {
    name: t('TWO BLACKOUTS', 'DOS APAGONES'),
    sign: t(
      'Her fan is bigger tonight, and she giggles.',
      'Su abanico es más grande esta noche, y ella se ríe.',
    ),
    text: t(
      'Two of her eight cards are Blackouts. She can take only half the light.',
      'Dos de sus ocho cartas son Apagones. Ella aguanta solo la mitad de la luz.',
    ),
    advice: t(
      'Every card is riskier tonight. Only a lie is safe. Stop earlier.',
      'Hoy cada carta es más peligrosa. Solo es segura la que trae una mentira. Detente antes.',
    ),
    from: 2,
    limit: 0.5,
  },
  hurry: {
    name: t('SUN IS COMING', 'YA VIENE EL SOL'),
    sign: t('The window is already gray.', 'La ventana ya está gris.'),
    text: t('You have only three rounds tonight.', 'Esta noche tienes solo tres rondas.'),
    advice: t(
      'Three rounds have to be enough. Use your tricks!',
      'Tres rondas tienen que bastar. ¡Usa tus trucos!',
    ),
    from: 2,
    onlyIf: (run): boolean => usualRounds(run) > ROUNDS_IN_A_HURRY,
    dust: 3,
  },
} satisfies Record<string, HouseRuleKind>;

export type HouseRuleId = keyof typeof HOUSE_RULES;
export const HOUSE_RULE_IDS = Object.keys(HOUSE_RULES) as HouseRuleId[];
export const houseRule = (id: HouseRuleId): HouseRuleKind => HOUSE_RULES[id];

/** What she can write on a note for this night, counted from 0. */
export const possibleRules = (run: Run, night: number): HouseRuleId[] =>
  HOUSE_RULE_IDS.filter((id) => houseRule(id).from <= night && (houseRule(id).onlyIf?.(run) ?? true));

/**
 * Dust for a note with these house rules. Of two at once only the milder one pays: they are there to make the week harder,
 * and if the nastier one paid as well, good players would rather have two.
 */
export const payFor = (rules: readonly HouseRuleId[]): number =>
  rules.length ? Math.min(...rules.map((id) => houseRule(id).dust ?? 0)) : 0;

/** Does this house rule hold tonight? */
export const isTonight = (run: Run, id: HouseRuleId): boolean => run.tonight.includes(id);

/** Can this part of her point at anything tonight? */
export const speaksTonight = (run: Run, part: Part): boolean =>
  !run.tonight.some((id) => houseRule(id).silent === part);
