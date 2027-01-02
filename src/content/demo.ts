/** The free demo, a build of its own (npm run build:demo): how far it goes, what is not in it, and what only it says. */
import type { DeedId } from '../rules/deeds.ts';
import type { EndingId } from '../rules/endings.ts';
import { t } from './t.ts';

// ------------------------------------------------------------------ how far it goes

/** In the last one the player has drawn her a mouth. Then the demo is over, as often as you like. */
export const NIGHTS_OF_THE_DEMO = 4;

/**
 * What can be done in four nights, in the order in which most players will do it here. The other deeds do not exist
 * in the demo, and what they bring is there in the full game only. Robots have measured both, the list and the order:
 * `node tools/run/deeds.ts 200 demo` for one run, `node tools/run/career.ts 40 demo runs=10 aims` for an evening.
 *
 * Not possible: `lastNight` is night seven, and before that nobody can `win`, let alone with a `hardTariff`. Only two of
 * these nights have notes that pay dust, and `dared` takes three. Not within ten runs: `collector` (the best robot had
 * 44 lamps of 55), `manyNights` (40 of 90), and ten jackpots in one run (the best of 1,200 runs had nine).
 */
export const DEEDS_OF_THE_DEMO: readonly DeedId[] = [
  // they happen by themselves in the first runs
  ...(['returned', 'mouth', 'halfway', 'confession', 'nights', 'firstRound', 'fullString'] as const),
  // whoever wants to do them does them, and in between something comes with skill or with luck
  ...(['stickers', 'stickerKinds', 'present', 'lastRound', 'fourColours', 'lampKinds'] as const),
  ...(['jackpots', 'overload', 'rich', 'ruleKinds', 'tricks', 'blind', 'comeback'] as const),
  ...(['trickKinds', 'dark', 'bigCharge', 'sleepTalk'] as const),
  // few people do them in only four nights
  ...(['manyReturned', 'blackouts', 'row', 'hugeOverload', 'hugeCharge'] as const),
  // no page names them before they are done
  ...(['unlucky', 'kissedOut', 'bigLoss', 'closeCall'] as const),
];

/** The pictures in which a run can end within four nights. */
export const ENDINGS_OF_THE_DEMO: readonly EndingId[] = ['goodnight', 'window', 'stairs', 'lightsout'];

/** Newspapers with photos from her fifth day on. */
export const LATER_ISSUES: readonly string[] = ['d5a', 'd5b', 'd6a', 'moon'];

/** Pictures and music that only the full game can show and play, by their place in the public folder. (Texts: tools/demo.ts.) */
export const LEFT_OUT: readonly RegExp[] = [
  // the other endings, and what only plays there or in the bill after the very last one
  new RegExp(`^art/end/(bare/)?(?!(${ENDINGS_OF_THE_DEMO.join('|')})\\.webp)[^/]+$`),
  /^audio\/music\/(fake|candle|knock)_/,
  /^art\/credits\/breakfast\.webp$/,
  // the piece of her last two nights
  /^audio\/music\/glare_/,
  new RegExp(`^art/news/(${LATER_ISSUES.join('|')})\\.webp$`),
];

// ------------------------------------------------------------------ what it says

/** On its title and at its end: the way to the page of the full game. */
export const FULL_GAME = t('The full game on Steam', 'El juego completo en Steam');
/** Below it on the title, as soon as a run waits there. Beside these words shine its lamps. */
export const NIGHT_FIVE_WAITS = t('Night five waits there', 'Ahí te espera la noche cinco');

/** On the paper before a run, where the full game has its tariffs. */
export const FOUR_NIGHTS = {
  heading: t('Four nights', 'Cuatro noches'),
  again: t('As often as you like.', 'Las veces que quieras.'),
};
/** What "Other lights" leads to, after a run. */
export const ANOTHER_STRING = t(
  'Every string begins with lamps of its own.',
  'Cada serie de luces empieza con sus propias lámparas.',
);

/** One quiet line at the foot of a page of the collection. What is all there has none. */
export const MORE_OF_IT = {
  lamps: t('{n} more lamps in the full game', '{n} lámparas más en el juego completo'),
  deeds: t('{n} more deeds in the full game', '{n} hazañas más en el juego completo'),
  endings: t('{n} more endings in the full game', '{n} finales más en el juego completo'),
  news: t('{n} more issues in the full game', '{n} ediciones más en el juego completo'),
};

/** She has slept for the fourth time. The light goes out, one lamp goes on, and there she sits and looks at you. */
export const THE_END = {
  say: t('Mommy was only resting her eyes.~ FOUR times.', 'Mami solo descansaba los ojos.~ CUATRO veces.'),
  /** You have drawn her a mouth in the last night. It goes with her into the full game, so this is true. */
  write: t(
    "three more nights. i'm keeping the mouth on.",
    'faltan tres noches. me quedo con la boca puesta.',
  ),
  /** She wears her own. */
  writeWithLipstick: t(
    "three more nights. i'm not taking the lipstick off.",
    'faltan tres noches. no me voy a quitar el labial.',
  ),

  heading: t('End of the demo', 'Fin de la demo'),
  itGoesOn: t(
    'Your lamps stay on the string. In the full game you go on right here, with night five.',
    'Tus lámparas se quedan colgadas. En el juego completo sigues aquí mismo, en la noche cinco.',
  ),
  inTheFullGame: t('In the full game', 'En el juego completo'),
  /** Below "Again!": the string with your lamps waits, and you begin with an empty one. */
  fromNightOne: t('from night one', 'desde la noche uno'),
};

/** What the full game has. In front of every line stands a large number, and the game counts it itself. */
export const MORE = {
  nights: t('more nights. The last one takes {watts}.', 'noches más. En la última aguanta {watts}.'),
  /** In front of it stands an endless number. */
  endless: t('nights, if you stay up.', 'noches, si te desvelas.'),
  lamps: t('lamps. You have met {n}.', 'lámparas. Ya conoces {n}.'),
  endings: t('endings. You have seen {n}.', 'finales. Ya viste {n}.'),
  /** Whoever has never lost comes to the end of the demo without one. */
  noEndingYet: t('endings. None seen yet.', 'finales. Todavía ninguno.'),
  strings: t('strings to begin with.', 'series de luces.'),
  tariffs: t('tariffs, each one harder.', 'tarifas, cada una más difícil.'),
  daily: t('string a day, the same for everybody.', 'serie al día, la misma para todo el mundo.'),
};
