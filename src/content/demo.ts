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

/**
 * Pictures and music that belong to the full game only, by their place in the public folder: /^art\/end\/winner/.
 * So far the demo is the whole game, and nothing is left out. (Texts are taken out by tools/demo.ts.)
 */
export const LEFT_OUT: readonly RegExp[] = [];

// ------------------------------------------------------------------ what it says

/** On its title: the way to the page of the full game. */
export const FULL_GAME = t('The full game on Steam', 'El juego completo en Steam');
