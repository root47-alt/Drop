/** What the page may ask for: the other side of ../preload.cjs. Nobody but our own page is heard. */
const { app, ipcMain } = require('electron');
const starts = require('../starts.cjs');
const steam = require('../steam.cjs');
const { leaveWithoutSaves } = require('./leave.cjs');
const { log } = require('./log.cjs');
const { isOurs } = require('./page.cjs');
const program = require('./program.cjs');
const { keepSettings, settings } = require('./settings.cjs');
const { stopWaiting } = require('./watch.cjs');
const { setFullScreen } = require('./window.cjs');

/** `player` is what Steam knows (steam.info). `tellNewPage` is called whenever the page is new and has heard nothing yet. */
exports.openDoor = (player, tellNewPage) => {
  answer('info', () => ({
    version: app.getVersion(),
    steam: player.awards,
    deck: player.deck,
    language: player.language,
    name: player.name,
    full: settings.full,
  }));
  answer('load', load);
  listen('save', save);
  listen('unlock', (id) => steam.unlock(id));
  listen('store', () => steam.openStore());
  listen('setFull', (on) => setFullScreen(on));
  listen('quit', () => program.window.close());
  listen('ready', (card) => {
    firstPicture(card);
    tellNewPage();
  });
};

const listen = (channel, act) => hear(channel, (_event, ...words) => act(...words));
/** The page stands still until it has the answer. */
const answer = (channel, find) =>
  hear(channel, (event, ...words) => {
    event.returnValue = find(...words);
  });
const hear = (channel, act) =>
  ipcMain.on(channel, (event, ...words) => {
    if (isOurs(event.senderFrame?.url)) act(event, ...words);
  });

function load(name) {
  try {
    return program.saves.load(name);
  } catch (e) {
    if (e.code)
      leaveWithoutSaves(e); // the disk
    else log('load', String(e)); // a name that is none
    return null;
  }
}

function save(name, raw) {
  try {
    program.saves.save(name, raw);
  } catch (e) {
    log('save', String(e));
  }
}

/** `card` is the name of the graphics card. After a crash the page starts again, and this comes again. */
function firstPicture(card) {
  const when = program.shown ? 'the page is back' : `ready after ${Date.now() - program.born} ms`;
  log(when, `drawn by ${String(card).slice(0, 200)}`);
  program.shown = true;
  stopWaiting();
  if (starts.fine(settings, program.careful)) keepSettings();
}
