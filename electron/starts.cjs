/**
 * After a start that went wrong. A bad graphics driver, or a virus scanner that dislikes one of the libraries, can take the whole program down before
 * the first picture, and then nobody is left to say a word. The next start is a careful one, only this once. If the start after that, again without
 * care, goes down as well, care stays until the next version. So nobody sees the game vanish twice in a row, and an accident (a power cut, "Stop" in
 * Steam) does not cost anybody the Steam overlay for good.
 *
 * `mine` is what settings.json remembers: `starts` = starts without care that never reached the title, `spared` = the last start was careful only this
 * once, `careful` = the version that needs care on this computer.
 */
/** Before everything that has to do with graphics: is this start a careful one? */
exports.careful = (mine, version) => {
  if (mine.starts >= 2) {
    mine.careful = version;
    mine.starts = 0;
  }
  if (mine.careful === version) return true;
  mine.spared = mine.starts === 1 && !mine.spared;
  if (!mine.spared) mine.starts++;
  return mine.spared;
};
/** It got to the title, or the player closed it himself right away. (A careful start proves nothing about the others.) True: there is something new to remember. */
exports.fine = (mine, careful) => {
  if (careful || !mine.starts) return false;
  mine.starts = 0;
  return true;
};
