/**
 * Is the page alive? With its first picture it says 'ready'. If that never comes (no 3D on this computer, a file is missing), the window would
 * stay black for ever and nobody would know why. And later the page can crash.
 */
const { leave } = require('./leave.cjs');
const { log } = require('./log.cjs');
const program = require('./program.cjs');
const { keepSettings, settings } = require('./settings.cjs');

/** So long the first picture may take, in milliseconds: an old disk is slow, too. */
const PATIENCE = 90_000;
const PATIENCE_AFTER_AN_ERROR = 15_000;
/** Without 3D waiting does not help. The careful way at the next start may. */
const PATIENCE_WITHOUT_3D = 1_500;
/** Who crashes twice within a minute does so again. */
const SOON = 60_000;
/** So many complaints of the page go into the log. */
const MOST_COMPLAINTS = 200;
/** What Chromium calls a load that another one has overtaken. */
const OVERTAKEN = -3;

let timer = null;
let failed = false;

exports.watchPage = (page) => {
  page.on('did-start-navigation', (event) => {
    if (!event.isMainFrame || event.isSameDocument) return;
    failed = false;
    waitForPicture(PATIENCE);
  });
  page.on('did-fail-load', (_event, code, what, _url, isMainFrame) => {
    if (!isMainFrame || code === OVERTAKEN) return;
    log('load', code, what);
    failed = true;
    waitForPicture(1);
  });
  listenToComplaints(page);
  restartAfterCrash(page);
};

/** The picture is there, or nobody waits for it any more. */
exports.stopWaiting = () => {
  clearTimeout(timer);
  timer = null;
};

/** An error has come before the first picture. */
exports.hasFailed = () => failed;

/** `why` is the word for the player if it does not come (messages.cjs). */
function waitForPicture(ms, why = 'start') {
  clearTimeout(timer);
  timer = setTimeout(() => {
    log('fatal', 'no picture');
    program.saves.flush(true);
    if (why === 'card') makeNextStartCareful();
    leave(program.shown ? 'stop' : why);
  }, ms);
}

/** As after two starts that went wrong: starts.cjs. */
function makeNextStartCareful() {
  settings.starts = 2;
  keepSettings();
}

function listenToComplaints(page) {
  let said = 0;
  page.on('console-message', ({ level, message, sourceId, lineNumber }) => {
    if ((level === 'error' || level === 'warning') && said++ < MOST_COMPLAINTS)
      log('page', level, String(message).slice(0, 600), `${sourceId}:${lineNumber}`);
    if (!timer || failed || level !== 'error' || !String(message).startsWith('Uncaught')) return;
    failed = true;
    // gfx.ts says webgl2 when it gets no 3D
    if (/webgl2/.test(message)) waitForPicture(PATIENCE_WITHOUT_3D, 'card');
    else waitForPicture(PATIENCE_AFTER_AN_ERROR);
  });
}

/** The game saves after every hand, so starting the page again costs one hand. */
function restartAfterCrash(page) {
  let lastCrash = 0;
  page.on('render-process-gone', (_event, details) => {
    log('page gone', details);
    if (details.reason === 'clean-exit' || program.window.isDestroyed()) return;
    const again = Date.now() - lastCrash < SOON;
    lastCrash = Date.now();
    if (!again) {
      page.reload();
      return;
    }
    program.saves.flush(true);
    leave('stop');
  });
}
