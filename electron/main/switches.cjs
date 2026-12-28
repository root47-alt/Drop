/** The switches that Chromium gets on its way. It reads them when Electron becomes ready, so later is too late. */
const { app } = require('electron');
const { steamBuild } = require('../steam.cjs');
const program = require('./program.cjs');

const { commandLine } = app;

exports.setSwitches = () => {
  if (process.platform === 'win32' && !program.careful) letSteamDrawOverTheGame();
  commandLine.appendSwitch('ignore-gpu-blocklist');
  commandLine.appendSwitch('enable-unsafe-swiftshader'); // old drivers: slow is better than black
  commandLine.appendSwitch('disable-features', 'HardwareMediaKeyHandling'); // the play key of a keyboard must not stop the music of the game
  if (steamBuild) keepDebuggersOut();
  app.disableDomainBlockingFor3DAPIs(); // after a graphics crash the page may ask for a new picture
};

/** The overlay only finds the picture when the process that Steam has started draws it itself. */
function letSteamDrawOverTheGame() {
  program.graphicsInside = true;
  commandLine.appendSwitch('in-process-gpu');
  if (!process.argv.includes('--keep-dcomp')) commandLine.appendSwitch('disable-direct-composition');
}

function keepDebuggersOut() {
  for (const name of ['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address'])
    commandLine.removeSwitch(name);
}
