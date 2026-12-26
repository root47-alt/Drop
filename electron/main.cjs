const { app, BrowserWindow, Menu, crashReporter, dialog, ipcMain, net, protocol, session, shell } = require('electron');
const fs = require('node:fs'); const os = require('node:os'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
const steam = require('./steam.cjs'); const makeSaves = require('./saves.cjs');
const STUDIO = 'StudioName', GAME = 'GameTitle';  // plain ASCII: these become Steam Auto-Cloud paths

// ---- 1. Paths. Before anything touches userData, and before the single-instance lock.
const base = process.platform === 'linux' ? (process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share')) : app.getPath('appData');
const root = path.join(base, STUDIO, GAME);
app.setPath('userData', root);                           // our own files only
app.setPath('sessionData', path.join(root, 'webdata'));  // Chromium profile and caches: never synced
app.setPath('crashDumps', path.join(root, 'crashes'));
fs.mkdirSync(root, { recursive: true });
const log = (...a) => { const l = `${new Date().toISOString()} ${a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')}\n`; try { fs.appendFileSync(path.join(root, 'game.log'), l); } catch {} if (!app.isPackaged) process.stdout.write(l); };
const fatal = (e) => {                                   // without this, a start-up error leaves an invisible process that Steam shows as "running"
  log('fatal', String(e?.stack || e));
  if (!process.env.SHELL_SELFTEST) dialog.showErrorBox('Game Title', `The game could not start.\nLog: ${path.join(root, 'game.log')}`);
  app.exit(1);
};
process.on('uncaughtException', fatal); process.on('unhandledRejection', fatal);
crashReporter.start({ uploadToServer: false });           // local minidumps only

if (steam.relaunchThroughSteam()) { log('relaunching through Steam'); app.exit(0); }
if (!app.requestSingleInstanceLock()) { log('already running'); app.exit(0); }

// ---- 2. Switches. Before 'ready'. --safe-graphics is the player-facing escape hatch (Steam launch options).
const safe = process.argv.includes('--safe-graphics');
const sw = (k, v) => v === undefined ? app.commandLine.appendSwitch(k) : app.commandLine.appendSwitch(k, v);
if (process.platform === 'win32' && !safe) {             // lets the Steam overlay hook the process that presents
  sw('in-process-gpu');
  if (!process.argv.includes('--keep-dcomp')) sw('disable-direct-composition');
}
sw('ignore-gpu-blocklist'); sw('enable-unsafe-swiftshader');   // WebGL still works, slowly, on bad drivers
sw('disable-features', 'HardwareMediaKeyHandling');      // media keys must not pause the soundtrack
app.disableDomainBlockingFor3DAPIs();

protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
let win = null, saves = null, reloads = 0;
const settingsFile = path.join(root, 'settings.json');    // per device: not in the cloud
let settings = { fullscreen: true }; try { settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsFile, 'utf8')) }; } catch {}
const saveSettings = () => { try { fs.writeFileSync(settingsFile, JSON.stringify(settings)); } catch (e) { log('settings', String(e)); } };
const setFullscreen = (on) => { settings.fullscreen = !!on; saveSettings(); win?.setFullScreen(!!on); };

const handle = (ch, fn) => ipcMain.handle(ch, (e, ...a) => { if (!e.senderFrame?.url.startsWith('game://app/')) throw new Error('blocked'); return fn(...a); });

app.whenReady().then(() => {
  if (process.env.SHELL_SELFTEST === 'fail') throw new Error('forced start-up failure');
  const steamOk = steam.init();                          // before the first window
  const info = steam.info(); log('start', app.getVersion(), process.versions.electron, { steamOk, err: info.error });
  saves = makeSaves(path.join(root, 'saves', info.userId));

  const www = path.join(__dirname, '../renderer');
  protocol.handle('game', async (req) => {
    const u = new URL(req.url); const f = path.normalize(path.join(www, decodeURIComponent(u.pathname)));
    if (u.host !== 'app' || !f.startsWith(www + path.sep)) return new Response('forbidden', { status: 403 });
    try { return await net.fetch(pathToFileURL(f).toString()); } catch { return new Response('not found', { status: 404 }); }
  });
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));

  handle('app:info', () => ({ version: app.getVersion(), platform: process.platform, locale: app.getLocale(), steam: steam.info(), fullscreen: win.isFullScreen() }));
  handle('save:read', (n) => saves.read(n)); handle('save:write', (n, d) => saves.write(n, d));
  handle('steam:unlock', (id) => steam.unlock(String(id)));
  handle('win:fullscreen', (on) => setFullscreen(on)); handle('app:quit', () => { app.quit(); });

  if (process.platform === 'darwin') Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }])); // keep Cmd+Q
  else Menu.setApplicationMenu(null);                    // removes Ctrl+R, Ctrl+W, Ctrl+Plus, Ctrl+Shift+I

  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 540, useContentSize: true, show: false,
    fullscreen: settings.fullscreen, backgroundColor: '#000000', title: 'Game Title', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false,
      devTools: !app.isPackaged, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required', spellcheck: false, navigateOnDragDrop: false }
  });
  const wc = win.webContents;
  if (wc.setZoomMode) wc.setZoomMode('disabled'); else wc.setVisualZoomLevelLimits(1, 1); // setZoomMode is missing in Electron 41
  wc.setWindowOpenHandler(({ url }) => { if (/^https:\/\/(store\.steampowered\.com|steamcommunity\.com)\//.test(url) && !steam.openUrl(url)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e) => e.preventDefault());
  wc.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && (i.key === 'F11' || (i.key === 'Enter' && i.alt))) { e.preventDefault(); setFullscreen(!win.isFullScreen()); }
    if (i.key === 'F12' && !app.isPackaged && i.type === 'keyDown') wc.toggleDevTools();
  });
  wc.on('render-process-gone', (_e, d) => {              // the game autosaves, so one silent reload is safe
    log('renderer gone', d); if (d.reason === 'clean-exit') return;
    if (reloads++ < 1) wc.reload(); else { dialog.showErrorBox('Game Title', `The game stopped working (${d.reason}).\nLog: ${path.join(root, 'game.log')}`); app.exit(1); }
  });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.loadURL('game://app/index.html');
  if (process.env.SHELL_SELFTEST) { try { require('./selftest.cjs')(win, app, root, log); } catch {} } // file is absent from Steam builds
});
app.on('child-process-gone', (_e, d) => log('child gone', d));
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
