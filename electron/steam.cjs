// The ONLY file that knows which Steam binding is used. Everything degrades to no-ops without Steam.
const { app } = require('electron');
const APP_ID = 480; // replace with the real AppID
const STEAM_BUILD = require('../../package.json').steamBuild === true; // set by pack.mjs only for the Steam depot
let client = null, sw = null, error = null;
try { sw = require('steamworks.js'); } catch (e) { error = e; }
exports.relaunchThroughSteam = () => {            // call before anything else
  if (!sw || !STEAM_BUILD || !app.isPackaged || process.argv.includes('--no-steam')) return false;
  // Returns true even when Steam is not installed: the process then just quits. Hence the build flag.
  try { return sw.restartAppIfNecessary(APP_ID); } catch { return false; }
};
exports.init = () => {                            // call before the first BrowserWindow
  if (!sw || process.argv.includes('--no-steam')) return false;
  try { client = sw.init(APP_ID); return true; } catch (e) { error = e; return false; }
};
exports.info = () => ({
  ok: !!client, error: error ? String(error.message || error) : null,
  userId: client ? String(client.localplayer.getSteamId().steamId64) : 'local',
  language: client ? client.apps.currentGameLanguage() : null,   // 'english', 'spanish', 'latam'
  deck: client ? client.utils.isSteamRunningOnSteamDeck() : false
});
exports.unlock = (id) => { try { return !!client && client.achievement.activate(id); } catch { return false; } };
exports.openUrl = (url) => { try { if (client) { client.overlay.activateToWebPage(url); return true; } } catch {} return false; };
