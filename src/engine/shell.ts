/** The desktop program around the game (electron/preload.cjs). On the web it does not exist. */
declare global { interface Window { shell?: { setFullscreen(on: boolean): unknown; quit(): unknown } & Record<string, unknown> } }

/** Can this device fill the whole screen? iPhones cannot, the desktop program always can. */
export const canFill = (): boolean => !!window.shell || !!document.documentElement.requestFullscreen;
export const filled = (): boolean => !!document.fullscreenElement;
export function fillScreen(on: boolean): void {
  if (window.shell) { window.shell.setFullscreen(on); return; }
  // The browser may refuse (no click, a frame without permission): then the switch simply stays where it was.
  try { if (on) void document.documentElement.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}); } catch { /* the same */ }
}
export {};
