/**
 * The desktop program: one window with the game in it, the save files, Steam, and pads that the page cannot see.
 * The game itself is the same as on the web (dist/, made by `npm run build`). Why every switch is here: docs/steam/desktop-shell.md.
 *
 * For players and testers:
 *   --safe-graphics   careful graphics, without the switches that the Steam overlay needs
 *   --keep-dcomp      only the second of these switches off
 *   --no-steam        play without Steam
 *   --all-nights      everything is open, and nothing is saved (src/allnights.ts)
 *
 * This file is the start, step by step. Every step has its own file in main/.
 */
const { app, crashReporter } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const steam = require('./steam.cjs');
const saves = require('./saves.cjs');
const pads = require('./pads.cjs');
const starts = require('./starts.cjs');
const program = require('./main/program.cjs');
const folders = require('./main/folders.cjs');
const { beginNewLogIfFull, log } = require('./main/log.cjs');
const { keepSettings, readSettings, settings } = require('./main/settings.cjs');
const { leave, leaveWithoutSaves, oops } = require('./main/leave.cjs');
const { setSwitches } = require('./main/switches.cjs');
const { loadPage, registerAddress, servePage, stayInside } = require('./main/page.cjs');
const { openDoor } = require('./main/door.cjs');
const { openWindow, send, showAgain } = require('./main/window.cjs');
const { watchPage } = require('./main/watch.cjs');
const { saveBeforeClosing } = require('./main/closing.cjs');

// ------------------------------------------------------------------ before Electron is ready
// This order has its reasons. Electron writes into its folders at once, so they come first. Then somebody has to listen for mistakes, before one
// can happen. Whoever cannot write would not get the lock either, and that looks like "already running": the program would go without a word. If
// Steam or a game that is already running takes over, nothing has been opened yet. And switches and addresses only count until Electron is ready.

folders.claim();
process.on('uncaughtException', oops);
process.on('unhandledRejection', oops);
makeSureThatItCanWrite();
beginNewLogIfFull();
readSettings();
crashReporter.start({ uploadToServer: false }); // crash files stay on the player's computer
if (steam.relaunch()) goBecause('Steam starts the game again');
if (!app.requestSingleInstanceLock()) goBecause('already running');
program.careful = askedToBeCareful() || starts.careful(settings, app.getVersion());
keepSettings();
setSwitches();
registerAddress();

app.whenReady().then(openTheGame).catch(oops);
app.on('child-process-gone', (_event, details) => log('helper gone', details));
app.on('second-instance', showAgain);
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => program.saves?.flush(true));

function makeSureThatItCanWrite() {
  const file = folders.at(`try-${process.pid}`);
  try {
    fs.mkdirSync(folders.root, { recursive: true });
    fs.writeFileSync(file, '');
  } catch (e) {
    leave(e.code === 'ENOSPC' ? 'save' : 'folder');
  }
  try {
    fs.rmSync(file, { force: true });
  } catch {
    /* somebody looks at it: it is empty, it may stay */
  }
}

function goBecause(reason) {
  log(reason);
  app.exit(0);
}

function askedToBeCareful() {
  return process.argv.includes('--safe-graphics');
}

// ------------------------------------------------------------------ and then

function openTheGame() {
  steam.init(log);
  const player = steam.info();
  rememberAccount(player.account);
  logTheStart();
  if (!openSaves(player.account)) return;

  let tellNewPage = () => {}; // about pads, as soon as somebody listens to them
  servePage();
  openDoor(player, () => tellNewPage());
  openWindow({ overlay: process.platform === 'win32' && player.ok && !program.careful });
  saveBeforeClosing(program.window);
  stayInside(program.page);
  watchPage(program.page);
  tellNewPage = listenToPads();
  loadPage();
}

/** So that a day without Steam finds the same saves. */
function rememberAccount(account) {
  if (!account) return;
  settings.account = account;
  keepSettings();
}

function logTheStart() {
  log('start', app.getVersion(), {
    electron: process.versions.electron,
    system: `${process.platform} ${os.release()}`,
    careful: program.careful,
    steamBuild: steam.steamBuild,
    args: process.argv.slice(1).filter((word) => word.startsWith('--')),
  });
}

/** False: they are there, but the computer does not hand them out, and the program ends. */
function openSaves(account) {
  try {
    const folder = saves.folder(folders.at('saves'), account, settings.account, folders.demoSaves);
    program.saves = saves.open(folder, log, () => send('trouble'));
    return true;
  } catch (e) {
    leaveWithoutSaves(e);
    return false;
  }
}

/** Returns what to do when the page is new. */
function listenToPads() {
  const { window } = program;
  return pads.start({
    awake: () => !window.isDestroyed() && window.isFocused(),
    send: (news) => send('pad', news),
    kind: steam.pad,
    log,
    test: steam.steamBuild ? null : process.env.MGB_XINPUT,
    careful: program.careful && !askedToBeCareful(),
  });
}
