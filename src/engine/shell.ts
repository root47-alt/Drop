import { ALL_NIGHTS } from '../allnights.ts';
import { achievementsOf } from '../content/achievements.ts';
import { t } from '../content/t.ts';
import type { Lang } from './i18n.ts';
import type { Key, PadKind } from './input.ts';
import type { Game } from '../game.ts';

/**
 * The desktop program around the game (electron/), as the game sees it. On the web there is no `window.shell`, so ask with `window.shell?.quit()`.
 * Saves have their own door, `window.__bridge` in store.ts.
 */
export interface Shell {
  readonly version: string;
  /** Steam is running and shows achievements itself: no notices from the game. */ readonly steam: boolean;
  readonly deck: boolean;
  /** Steam's word for the language: "english", "spanish", "latam"... null without Steam. */ readonly language:
    string | null;
  /** What the player calls himself on Steam. */ readonly name?: string | null;
  quit(): void;
  setFullscreen(on: boolean): void;
  isFullscreen(): boolean;
  /** Also after F11 and Alt+Enter. */ onFullscreen(f: (on: boolean) => void): void;
  /** Takes the ids of src/content/achievements.ts. Safe to repeat: what Steam has, it keeps. */ unlock(
    id: string,
  ): void;
  openStore(): void;
  onPad(f: (m: PadNews) => void): void;
  /** The disk has refused the save for some seconds. Comes again about once a minute as long as that goes on. */ onTrouble(
    f: () => void,
  ): void;
  /** The game has reached its first picture. `card` is the name of the graphics card, for the log. */ ready(
    card: string,
  ): void;
}
/** From the program: the buttons that are down now, as heard by one source, or which kind of pad it is. */
export interface PadNews {
  from?: string;
  held?: Key[];
  kind?: PadKind | null;
}
declare global {
  interface Window {
    shell?: Shell;
  }
}

/** The switch "full screen" in the options. An iPhone cannot, the desktop program always can. */
export const canFill = (): boolean => !!window.shell || !!document.documentElement.requestFullscreen;
export const filled = (): boolean =>
  window.shell ? window.shell.isFullscreen() : !!document.fullscreenElement;
export function fillScreen(on: boolean): void {
  if (window.shell) {
    window.shell.setFullscreen(on);
    return;
  }
  // The browser may refuse (no click, a frame without permission): then the switch simply stays where it was.
  try {
    if (on) void document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  } catch {
    /* the same */
  }
}

/** What the game speaks for a player of Steam in this language, as soon as there is a book for it (langs.ts). Everybody else gets English. A new language of the game needs a word here. */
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
 * The keys that our Steam Input layout sends for the buttons of a pad (steam/controller_config, made from this table by `npm run steam:files`).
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

const TROUBLE = t(
  'Your progress cannot be saved. Is the disk full?',
  'No se puede guardar tu progreso. ¿Estará lleno el disco?',
);

/** What Steam has heard since the start of the program. */
const told = new Set<string>();
/** Tells Steam about achievements, each one once. */
export function award(ids: readonly string[]): void {
  if (ALL_NIGHTS) return; // nobody has earned what is open there
  for (const id of ids) {
    if (told.has(id)) continue;
    told.add(id);
    window.shell?.unlock(id);
  }
}

/** Ties the two together, once, when the game is ready. */
export function connect(g: Game): void {
  const s = window.shell;
  if (!s) return;
  g.snd.unlock(); // a browser wants a key or a click first, this program does not: the music is there together with the title
  award(achievementsOf(g.data.profile)); // earned while Steam was not there
  s.onFullscreen((on) => {
    g.data.settings.full = on;
  });
  s.onPad((m) => {
    if (m.held) g.input.feed(m.from ?? 'pad', m.held);
    if (m.kind !== undefined) g.input.kind = m.kind;
  });
  s.onTrouble(() => {
    for (const i of [0, 1, 2]) setTimeout(() => g.ui.toast(TROUBLE), i * 2300);
  }); // three times: a notice is gone after two seconds, and this one has to be read
  const gl = g.gfx.gl,
    x = gl.getExtension('WEBGL_debug_renderer_info');
  s.ready(x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '?');
}
