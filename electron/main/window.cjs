/** The window: how large it is, when it shows itself, full screen, and what it does while nobody looks. How it closes: closing.cjs. */
const { app, BrowserWindow, Menu, powerSaveBlocker, screen } = require('electron');
const path = require('node:path');
const { game } = require('../edition.cjs');
const { log } = require('./log.cjs');
const program = require('./program.cjs');
const { keepSettings, settings } = require('./settings.cjs');

/** So long it waits for the page to paint itself, in milliseconds. */
const LONGEST_WAIT = 8000;
/** So often the overlay gets a new picture to draw on. */
const OVERLAY_BEAT = 33;

/** `overlay`: Steam draws over the game. */
function openWindow({ overlay }) {
  leaveOutTheMenu();
  const window = new BrowserWindow({
    ...size(),
    useContentSize: true,
    minWidth: 800,
    minHeight: 450,
    show: false,
    backgroundColor: '#07050b',
    title: game,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon: path.join(__dirname, '../../build-res/icon.png') } : {}),
    webPreferences: {
      preload: path.join(__dirname, '../preload.cjs'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      devTools: !app.isPackaged,
      backgroundThrottling: false,
      autoplayPolicy: 'no-user-gesture-required',
      spellcheck: false,
      navigateOnDragDrop: false,
    },
  });
  const page = window.webContents;
  Object.assign(program, { window, page });
  page.setZoomMode('disabled');

  showWhenPainted(window);
  listenForFullScreen(window, page);
  keepScreenOn(window);
  sleepWhenPutAway(window, page);
  if (overlay) keepOverlayMoving(window, page);
}

/** A word to the page, as long as there is one. It arrives in ../preload.cjs. */
function send(channel, news) {
  if (!program.page.isDestroyed()) program.page.send(channel, news);
}

/** Somebody has started the game a second time. */
function showAgain() {
  const { window } = program;
  if (!window || window.isDestroyed()) return;
  log('second start: showing the window');
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
}

/** No menu: no Ctrl+R, no Ctrl+W, no zoom keys. On a Mac Cmd+Q stays. */
function leaveOutTheMenu() {
  const onlyQuit = process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }]) : null;
  Menu.setApplicationMenu(onlyQuit);
}

/** Four fifths of the screen, in the shape of the game. */
function size() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const unit = Math.max(60, Math.min(width / 16, height / 9) * 0.8);
  return { width: Math.round(unit * 16), height: Math.round(unit * 9) };
}

/** Not before the page has painted itself black: no white flash. */
function showWhenPainted(window) {
  const show = () => {
    if (program.closing || window.isDestroyed() || window.isVisible()) return;
    if (settings.full) window.setFullScreen(true);
    window.show();
    window.focus();
  };
  window.once('ready-to-show', show);
  setTimeout(show, LONGEST_WAIT);
}

// ------------------------------------------------------------------ full screen

/** Full screen is the window's, not the page's: Escape belongs to the game. */
function setFullScreen(on) {
  settings.full = !!on;
  keepSettings();
  program.window?.setFullScreen(settings.full);
}

function listenForFullScreen(window, page) {
  window.on('enter-full-screen', () => send('full', true));
  window.on('leave-full-screen', () => send('full', false));
  page.on('before-input-event', (event, { type, key, alt, isAutoRepeat }) => {
    if (type !== 'keyDown' || isAutoRepeat) return;
    if (key === 'F11' || (key === 'Enter' && alt)) {
      event.preventDefault();
      setFullScreen(!window.isFullScreen());
    }
    if (key === 'F12' && !app.isPackaged) page.toggleDevTools();
  });
}

// ------------------------------------------------------------------ while nobody looks

/** A pad does not count as a sign of life for the screen saver. */
function keepScreenOn(window) {
  let lamp = null;
  window.on('focus', () => {
    lamp ??= powerSaveBlocker.start('prevent-display-sleep');
  });
  window.on('blur', () => {
    if (lamp !== null) powerSaveBlocker.stop(lamp);
    lamp = null;
  });
}

/** The page must keep running while another window (the Steam overlay, a stream) covers it. Put away, it may sleep: the game then stops its music. */
function sleepWhenPutAway(window, page) {
  window.on('minimize', () => page.setBackgroundThrottling(true));
  window.on('restore', () => {
    page.setBackgroundThrottling(false);
    window.focus(); // on Linux it comes back without the keyboard, and then pads are not heard either
  });
}

/** The overlay only moves when the game shows a new picture, and an open menu stands still. */
function keepOverlayMoving(window, page) {
  setInterval(() => {
    if (!page.isDestroyed() && window.isFocused()) page.invalidate();
  }, OVERLAY_BEAT);
}

module.exports = { openWindow, send, setFullScreen, showAgain };
