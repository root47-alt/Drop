import type { Lang } from './i18n.ts';
import type { Key } from './input.ts';

/**
 * Two things that Steam and the game have agreed on: the names of the languages, and the keys that stand for the buttons of a pad.
 * `npm run steam:files` makes the files for Steam from them, without a browser. So nothing else may be imported here.
 */

/**
 * Steam's word for a language, and what the game speaks then, as soon as there is a book for it (langs.ts). Everybody else gets English.
 * A new language of the game needs a word here.
 */
export const STEAM: Record<string, Lang> = {
  english: 'en',
  latam: 'es',
  spanish: 'es',
  brazilian: 'pt',
  portuguese: 'pt',
  schinese: 'zh',
  tchinese: 'zh',
  japanese: 'ja',
};

/**
 * The keys that our Steam Input layout sends for the buttons of a pad (steam/controller_config, made from this table).
 * Keys, because they always arrive, whatever Chromium thinks of the pad. These, because nobody plays with them: so the game knows that it was a pad.
 * No F4 (Alt+F4), F5, F10 (opens menus on Windows), F11 (full screen), F12 (Steam's photo).
 */
export const LAYOUT: Record<string, Key> = {
  F1: 'ok',
  F2: 'back',
  F3: 'light',
  F6: 'trick',
  F7: 'note',
  F8: 'skip',
  F9: 'menu',
  PageUp: 'up',
  PageDown: 'down',
  Home: 'left',
  End: 'right',
};
