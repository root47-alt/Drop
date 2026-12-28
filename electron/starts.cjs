/**
 * After a start that went wrong. A bad graphics driver, or a virus scanner that dislikes one of the libraries, can take the whole program down before
 * the first picture, and then nobody is left to say a word. So the next start is a careful one, only this once. If the start after that, again
 * without care, goes down as well, care stays until the next version.
 * Nobody sees the game vanish twice in a row, and an accident (a power cut, "Stop" in Steam) does not cost anybody the Steam overlay for good.
 *
 * What settings.json remembers for it:
 *   starts    how many starts without care in a row have never reached the title
 *   spared    the last start was careful, only that once
 *   careful   the version that needs care on this computer
 */

/** Is this start a careful one? To be asked once, before everything that has to do with graphics. */
exports.careful = (settings, version) => {
  if (settings.starts >= 2) {
    settings.careful = version;
    settings.starts = 0;
  }
  if (settings.careful === version) return true;

  settings.spared = settings.starts === 1 && !settings.spared;
  if (!settings.spared) settings.starts++; // fine() takes it back
  return settings.spared;
};

/**
 * It got to the title, or the player closed it himself right away. True: there is something new to remember.
 * A careful start proves nothing about the others, so it does not count.
 */
exports.fine = (settings, careful) => {
  if (careful || !settings.starts) return false;
  settings.starts = 0;
  return true;
};
