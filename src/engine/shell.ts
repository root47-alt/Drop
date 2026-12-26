import type { Lang } from './i18n.ts';
import type { Key } from './input.ts';
import type { Game } from '../game.ts';

/**
 * The desktop program around the game (electron/), as the game sees it. On the web there is no `window.shell`, so ask with `window.shell?.quit()`.
 * Saves have their own door, `window.__bridge` in store.ts.
 */
export interface Shell {
  readonly version: string;
  /** Steam is running and shows achievements itself: no notices from the game. */ readonly steam: boolean;
  readonly deck: boolean;
  /** Steam's word for the language: "english", "spanish", "latam"... null without Steam. */ readonly language: string | null;
  quit(): void;
  setFullscreen(on: boolean): void; isFullscreen(): boolean;
  /** Also after F11 and Alt+Enter. */ onFullscreen(f: (on: boolean) => void): void;
  /** Takes the ids of src/content/achievements.ts. Safe to repeat: what Steam has, it keeps. */ unlock(id: string): void;
  openStore(): void;
  onPad(f: (m: PadNews) => void): void;
  /** The game has reached its first picture. */ ready(): void;
}
/** From the program: the buttons that are down now, as heard by one source, or which kind of pad it is. */
export interface PadNews { from?: string; held?: Key[]; kind?: 'xbox' | 'ps' | null }
declare global { interface Window { shell?: Shell } }

/** What the game speaks for a player of Steam in this language. Everybody else gets English. A new language of the game needs a line here. */
export const STEAM: Record<string, Lang> = { english: 'en', latam: 'es', spanish: 'es' };

/**
 * The keys that our Steam Input layout sends for the buttons of a pad (steam/controller_config, made from this table by `npm run steam:files`).
 * Keys, because they always arrive, whatever Chromium thinks of the pad. These, because nobody plays with them: so the game knows that it was a pad.
 * No F4 (Alt+F4), F5, F10 (opens menus on Windows), F11 (full screen), F12 (Steam's photo).
 */
export const LAYOUT: Record<string, Key> = { F1: 'ok', F2: 'back', F3: 'light', F6: 'trick', F7: 'note', F8: 'skip', F9: 'menu', PageUp: 'up', PageDown: 'down', Home: 'left', End: 'right' };

/** Ties the two together, once, when the game is ready. */
export function connect(g: Game): void {
  const s = window.shell; if (!s) return;
  for (const id of g.data.done) s.unlock(id);              // earned while Steam was not there
  s.onFullscreen((on) => { g.data.settings.full = on; });
  s.onPad((m) => { if (m.held) g.input.feed(m.from ?? 'pad', m.held); if (m.kind !== undefined) g.input.kind = m.kind; });
  s.ready();
}
