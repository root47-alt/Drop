/** The player closes the window. */
const { ipcMain } = require('electron');
const starts = require('../starts.cjs');
const { end } = require('./leave.cjs');
const { log } = require('./log.cjs');
const { tell } = require('./messages.cjs');
const program = require('./program.cjs');
const { keepSettings, settings } = require('./settings.cjs');
const { hasFailed, stopWaiting } = require('./watch.cjs');
const { send } = require('./window.cjs');

/** So long the page has time to say that it has sent everything, in milliseconds. */
const LONGEST_WAIT = 1200;
/** Who closes a black window after more than this has seen a start that went wrong. */
const PATIENCE = 15_000;

/**
 * Closing waits for the saves that are still on their way (Alt+F4 in the second after a hand), but never longer than a moment: a page that hangs
 * must not keep the window open.
 */
exports.saveBeforeClosing = (window) => {
  window.on('close', (event) => {
    event.preventDefault();
    if (program.closing) return;
    program.closing = true;
    log('closing');
    // Hidden first: a slow graphics card finishes the pictures that are still in its queue, and until then a window without life would stand there.
    window.hide();
    ipcMain.once('flushed', finish);
    setTimeout(finish, LONGEST_WAIT);
    send('flush');
  });
  window.on('session-end', () => program.saves.flush(true)); // Windows shuts down: no time for questions
};

let finished = false;
function finish() {
  if (finished || program.window.isDestroyed()) return;
  finished = true;
  stopWaiting();
  if (wasGoodStart()) starts.fine(settings, program.careful);
  keepSettings();
  if (!program.saves.flush(true)) tell('save');
  if (program.graphicsInside) end(0);
  program.window.destroy();
}

const wasGoodStart = () => program.shown || (!hasFailed() && Date.now() - program.born < PATIENCE);
