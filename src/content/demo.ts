/** The free demo, a build of its own (npm run build:demo): what only it says, and what it does not have. */
import { t } from './t.ts';

/** On its title: the way to the page of the full game. */
export const FULL_GAME = t('The full game on Steam', 'El juego completo en Steam');

/**
 * Pictures and music that belong to the full game only, by their place in the public folder: /^art\/end\/winner/.
 * So far the demo is the whole game, and nothing is left out. (Texts are taken out by tools/demo.ts.)
 */
export const LEFT_OUT: readonly RegExp[] = [];
