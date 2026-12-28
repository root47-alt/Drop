/** When it cannot go on: the player hears why, and the program ends. How the player closes it himself: closing.cjs. */
const { app } = require('electron');
const starts = require('../starts.cjs');
const { log } = require('./log.cjs');
const { tell } = require('./messages.cjs');
const program = require('./program.cjs');
const { keepSettings, settings } = require('./settings.cjs');

/** `why` is one of the words in messages.cjs. The window must not stand in front of the message. */
function leave(why) {
  const { window } = program;
  if (window && !window.isDestroyed()) window.hide();
  tell(why);
  end(1);
}

/**
 * The end, when everything is on the disk. If the graphics driver works inside this process, the usual way out waits for it: seconds for a slow
 * one, for ever for one that hangs. Nobody would see that program any more, but Steam would call it "running". So Windows ends it at once,
 * whatever its other threads are doing.
 */
function end(code) {
  if (program.graphicsInside) {
    terminate(code);
    process.kill(process.pid, 'SIGKILL');
  }
  app.exit(code);
}

function terminate(code) {
  const THIS_PROCESS = -1;
  try {
    const windows = require('koffi').load('kernel32.dll');
    windows.func('int __stdcall TerminateProcess(intptr_t process, uint32 code)')(THIS_PROCESS, code);
  } catch (e) {
    log('end', String(e));
  }
}

/**
 * A mistake that nobody has caught. Without this, one at the start would leave a program without a window that Steam shows as "running" for ever.
 * Later ones are only written down.
 */
function oops(e) {
  log(program.shown ? 'error' : 'fatal', String(e?.stack || e));
  if (!program.shown) leave('start');
}

/**
 * There is a save, but the computer does not hand it out. To go on without it would mean an empty save, and with the next one the loss of the
 * real one. The start itself was a good one.
 */
function leaveWithoutSaves(e) {
  log('fatal', 'the save cannot be opened', String(e));
  if (starts.fine(settings, program.careful)) keepSettings();
  leave('read');
}

module.exports = { leave, leaveWithoutSaves, end, oops };
