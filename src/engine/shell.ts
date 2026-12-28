/**
 * The desktop program around the game (electron/), as the game sees it. On the web there is no `window.shell`, so ask with `window.shell?.quit()`.
 * Saves have their own door, `window.__bridge` in store.ts.
 */
import { ALL_NIGHTS } from '../allnights.ts';
import { achievementsOf } from '../content/achievements.ts';
import { t } from '../content/t.ts';
import type { Game } from '../game.ts';
import type { Key, PadKind } from './input.ts';

declare global {
  interface Window {
    shell?: Shell;
  }
}

/** What the page may ask the program for. electron/preload.cjs puts it there. */
export interface Shell {
  readonly version: string;
  /** Steam is running and shows achievements itself: no notices from the game. */
  readonly steam: boolean;
  readonly deck: boolean;
  /** Steam's word for the language: "english", "spanish", "latam"... null without Steam. */
  readonly language: string | null;
  /** What the player calls himself on Steam. */
  readonly name?: string | null;
  quit(): void;
  setFullscreen(on: boolean): void;
  isFullscreen(): boolean;
  /** Also after F11 and Alt+Enter. */
  onFullscreen(f: (on: boolean) => void): void;
  /** Takes the ids of src/content/achievements.ts. Safe to repeat: what Steam has, it keeps. */
  unlock(id: string): void;
  openStore(): void;
  onPad(f: (news: PadNews) => void): void;
  /** The disk has refused the save for some seconds. Comes again about once a minute as long as that goes on. */
  onTrouble(f: () => void): void;
  /** The game has reached its first picture. `card` is the name of the graphics card, for the log. */
  ready(card: string): void;
}

/** From the program: the buttons that are down now, as heard by one source, or which kind of pad it is. */
export interface PadNews {
  from?: string;
  held?: Key[];
  kind?: PadKind | null;
}

/** Ties the two together, once, when the game is ready. */
export function connect(game: Game): void {
  const { shell } = window;
  if (!shell) return;
  // A browser wants a key or a click first, this program does not: the music is there together with the title.
  game.snd.unlock();
  award(achievementsOf(game.data.profile)); // earned while Steam was not there
  shell.onFullscreen((on) => {
    game.data.settings.full = on;
  });
  shell.onPad((news) => passOn(news, game));
  shell.onTrouble(() => warn(game));
  shell.ready(graphicsCard(game.gfx.gl));
}

function passOn({ from, held, kind }: PadNews, { input }: Game): void {
  if (held) input.feed(from ?? 'pad', held);
  if (kind !== undefined) input.kind = kind;
}

const CANNOT_SAVE = t(
  'Your progress cannot be saved. Is the disk full?',
  'No se puede guardar tu progreso. ¿Estará lleno el disco?',
);

/** Three times: a notice is gone after two seconds, and this one has to be read. */
function warn(game: Game): void {
  for (const delay of [0, 2300, 4600]) setTimeout(() => game.ui.toast(CANNOT_SAVE), delay);
}

function graphicsCard(gl: WebGL2RenderingContext): string {
  const names = gl.getExtension('WEBGL_debug_renderer_info');
  return names ? String(gl.getParameter(names.UNMASKED_RENDERER_WEBGL)) : '?';
}

// ------------------------------------------------------------------ achievements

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

// ------------------------------------------------------------------ full screen: the program can always do it, an iPhone cannot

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
