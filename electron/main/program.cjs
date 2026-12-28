/** What the parts of the program have to know of each other. Whatever only one of them needs stays in its own file. */
module.exports = {
  /** When it was started: a slow start is not a failed one. */
  born: Date.now(),
  /** Without the switches for the overlay, and without asking Windows for pads: after a start that went wrong (starts.cjs), or because the player wants it. */
  careful: false,
  /** The graphics driver works inside this process (switches.cjs). That makes the way out dangerous: see end() in leave.cjs. */
  graphicsInside: false,
  /** The window and its page, as soon as they are there. Both by themselves: a window that has been closed no longer gives its page away. */
  window: null,
  page: null,
  /** The saves of this player (../saves.cjs), as soon as they are open. */
  saves: null,
  /** The page has shown its first picture. Until then a mistake is the end; from then on it is only written down. */
  shown: false,
  /** The player has closed the window, and only the last saves are still on their way. */
  closing: false,
};
