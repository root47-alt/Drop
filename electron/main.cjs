/**
 * The desktop program: one window with the game in it, the save files, Steam, and pads that the page cannot see.
 * The game itself is the same as on the web (dist/, made by `npm run build`). Why every switch is here: docs/steam/desktop-shell.md.
 *
 * For players and testers:  --safe-graphics  careful graphics, without the switches that the Steam overlay needs
 *                           --keep-dcomp     only the second of these switches off, --no-steam  play without Steam
 */
const { app, BrowserWindow, Menu, crashReporter, dialog, ipcMain, net, powerSaveBlocker, protocol, screen, session, shell } = require('electron');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'); const { pathToFileURL } = require('node:url');
const config = require('./config.cjs'), steam = require('./steam.cjs'), files = require('./saves.cjs'), pads = require('./pads.cjs');
const born = Date.now(), has = (flag) => process.argv.includes(flag), windows = process.platform === 'win32', tests = !steam.steamBuild;

// ---------------------------------------------------------------- folders, before anything touches them
/** On Linux ~/.local/share: Steam Cloud has a name for that one, but none for ~/.config, where Electron would go. Tests (check.mjs) bring a folder of their own. */
const base = (tests && process.env.MGB_DATA) || (process.platform === 'linux' ? process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share') : app.getPath('appData'));
const root = path.join(base, config.studioFolder, config.gameFolder), at = (f) => path.join(root, f);
app.setPath('userData', root); app.setPath('sessionData', at('webdata')); app.setPath('crashDumps', at('crashes')); // Chromium's own files stay away from the saves

const log = (...a) => { const l = `${new Date().toISOString()} ${a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`; try { fs.appendFileSync(at('game.log'), l); } catch { /* no log is no reason to stop */ } if (!app.isPackaged) process.stdout.write(l); };
/** Belongs to this computer, not to the player, and so not to the cloud: a Deck and a PC want different windows. */
const mine = { full: true, account: null, /** starts in a row that never reached the title */ starts: 0, /** the version that needs careful graphics here */ careful: '' };
const keep = () => { try { fs.writeFileSync(at('settings.json'), JSON.stringify(mine)); } catch (e) { log('settings', String(e)); } };

/** For the moments when there is no page that could say it. English, Spanish, Portuguese, Chinese, Japanese: by Steam's language, else by the one of the computer. */
const WORDS = {
  start: ['The game could not start.', 'El juego no pudo arrancar.', 'O jogo não conseguiu iniciar.', '游戏无法启动。', 'ゲームを起動できませんでした。'],
  stop: ['The game stopped working. Your last save is safe.', 'El juego dejó de funcionar. Tu última partida guardada está a salvo.', 'O jogo parou de funcionar. O que foi salvo por último não se perdeu.', '游戏停止运行了。上次的存档没有丢失。', 'ゲームが動作を停止しました。最後のセーブデータは無事です。'],
  save: ['Your progress could not be saved. Is the disk full?', 'No se pudo guardar tu progreso. ¿Estará lleno el disco?', 'Não foi possível salvar o seu progresso. Será que o disco está cheio?', '无法保存进度。磁盘是不是满了？', '進行状況を保存できませんでした。ディスクの空き容量を確認してください。'],
  log: ['What happened is written down here:', 'Lo que pasó está anotado aquí:', 'O que aconteceu está anotado aqui:', '发生的情况记录在这里：', '何が起きたかは、このファイルに記録されています：'],
};
const tell = (w) => { const l = steam.info().language ?? app.getLocale(), i = [/^(es|spanish|latam)/i, /^(pt|portuguese|brazilian)/i, /^(zh|[st]chinese)/i, /^ja/i].findIndex((r) => r.test(l)) + 1; dialog.showErrorBox(config.game, `${WORDS[w][i]}\n\n${WORDS.log[i]}\n${at('game.log')}`); };

let win = null, saves = null, up = false, greet = () => {};
/** Without this, a mistake at the start would leave a program without a window that Steam shows as "running" for ever. Later mistakes are only written down. */
const oops = (e) => { log(up ? 'error' : 'fatal', String(e?.stack || e)); if (up) return; tell('start'); app.exit(1); };
process.on('uncaughtException', oops); process.on('unhandledRejection', oops);

fs.mkdirSync(root, { recursive: true }); try { if (fs.statSync(at('game.log')).size > 1e6) fs.renameSync(at('game.log'), at('game.old.log')); } catch { /* there is none yet */ }
try { Object.assign(mine, JSON.parse(fs.readFileSync(at('settings.json'), 'utf8'))); } catch { /* first start */ }
crashReporter.start({ uploadToServer: false });           // crash files stay on the player's computer

if (steam.relaunch()) { log('Steam starts the game again'); app.exit(0); }
if (!app.requestSingleInstanceLock()) { log('already running'); app.exit(0); }

// ---------------------------------------------------------------- graphics, before the program is ready
/** A bad driver can take the program down before the first picture. After two such starts it takes the careful way by itself, until the next version. */
if (mine.starts >= 2) { mine.careful = app.getVersion(); mine.starts = 0; }
const careful = has('--safe-graphics') || mine.careful === app.getVersion(); if (!careful) mine.starts++; keep();
const on = (k, v) => (v ? app.commandLine.appendSwitch(k, v) : app.commandLine.appendSwitch(k));
if (windows && !careful) { on('in-process-gpu'); if (!has('--keep-dcomp')) on('disable-direct-composition'); } // so that the Steam overlay finds the process that shows the picture
on('ignore-gpu-blocklist'); on('enable-unsafe-swiftshader');   // old drivers: slow is better than black
on('disable-features', 'HardwareMediaKeyHandling');            // the play key of a keyboard must not stop the music of the game
if (!tests) for (const k of ['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address']) app.commandLine.removeSwitch(k);
app.disableDomainBlockingFor3DAPIs();                          // after a graphics crash the page may ask for a new picture

// ---------------------------------------------------------------- the page comes from inside the program: game://app/index.html
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const HOME = 'game://app/index.html', www = path.join(__dirname, '../dist');
/** The game never talks to the internet, and with this it cannot. */
const RULES = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; media-src 'self' data: blob:; base-uri 'none'; form-action 'none'";
const serve = async (req) => {
  const u = new URL(req.url), f = path.normalize(path.join(www, decodeURIComponent(u.pathname))); if (u.host !== 'app' || !f.startsWith(www + path.sep)) return new Response('', { status: 403 });
  try { const r = await net.fetch(pathToFileURL(f).href), h = new Headers(r.headers); h.set('content-security-policy', RULES); return new Response(r.body, { status: r.status, headers: h }); } catch { return new Response('', { status: 404 }); }
};

/** Full screen is the window's, not the page's: Escape belongs to the game. */
const setFull = (v) => { mine.full = !!v; keep(); win?.setFullScreen(mine.full); };
const listen = (channel, f) => ipcMain.on(channel, (e, ...a) => { if (e.senderFrame?.url.startsWith('game://app/')) f(e, ...a); });

app.whenReady().then(() => {
  steam.init(log); const who = steam.info(); if (who.account) { mine.account = who.account; keep(); }
  log('start', app.getVersion(), { electron: process.versions.electron, system: `${process.platform} ${os.release()}`, careful, steamBuild: steam.steamBuild, args: process.argv.slice(1).filter((a) => a.startsWith('--')) });
  saves = files.open(files.folder(at('saves'), who.account, mine.account), log);
  protocol.handle('game', serve); session.defaultSession.setPermissionRequestHandler((_w, _what, answer) => answer(false));

  listen('info', (e) => { e.returnValue = { version: app.getVersion(), steam: who.ok, deck: who.deck, language: who.language, full: mine.full }; });
  listen('load', (e, name) => { let raw = null; try { raw = saves.load(name); } catch (x) { log('load', String(x)); } e.returnValue = raw; });
  listen('save', (_e, name, raw) => { try { saves.save(name, raw); } catch (x) { log('save', String(x)); } });
  listen('unlock', (_e, id) => steam.unlock(id)); listen('store', () => steam.openStore()); listen('setFull', (_e, v) => setFull(v)); listen('quit', () => win.close());
  listen('ready', (_e, card) => { log(up ? 'the page is back' : `ready after ${Date.now() - born} ms`, `drawn by ${String(card).slice(0, 200)}`); up = true; if (mine.starts) { mine.starts = 0; keep(); } greet(); });

  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }]) : null); // no menu: no Ctrl+R, no Ctrl+W, no zoom keys. On a Mac Cmd+Q stays
  const area = screen.getPrimaryDisplay().workAreaSize, k = Math.max(60, Math.min(area.width / 16, area.height / 9) * 0.8);
  win = new BrowserWindow({
    width: Math.round(k * 16), height: Math.round(k * 9), useContentSize: true, minWidth: 800, minHeight: 450, show: false, backgroundColor: '#07050b', title: config.game, autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon: path.join(__dirname, '../build-res/icon.png') } : {}),
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, devTools: !app.isPackaged, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required', spellcheck: false, navigateOnDragDrop: false },
  });
  const page = win.webContents, send = (channel, m) => { if (!page.isDestroyed()) page.send(channel, m); };
  page.setZoomMode('disabled');

  // ---------------------------------------------------------------- the window
  const show = () => { if (win.isDestroyed() || win.isVisible()) return; if (mine.full) win.setFullScreen(true); win.show(); win.focus(); }; win.once('ready-to-show', show); setTimeout(show, 8000); // black until the page has painted itself black: no white flash
  win.on('enter-full-screen', () => send('full', true)); win.on('leave-full-screen', () => send('full', false));
  let lamp = null; const awake = (v) => { if (v && lamp === null) lamp = powerSaveBlocker.start('prevent-display-sleep'); if (!v && lamp !== null) { powerSaveBlocker.stop(lamp); lamp = null; } }; // a pad does not count as a sign of life for the screen saver
  win.on('focus', () => awake(true)); win.on('blur', () => awake(false));
  // The page must keep running while another window (the Steam overlay, a stream) covers it. Put away, it may sleep: the game then stops its music.
  win.on('minimize', () => page.setBackgroundThrottling(true)); win.on('restore', () => page.setBackgroundThrottling(false));
  // The overlay only moves when the game shows a new picture, and an open menu stands still.
  if (windows && who.ok && !careful) setInterval(() => { if (!page.isDestroyed() && win.isFocused()) page.invalidate(); }, 33);

  /** Closing waits for the saves that are still on their way (Alt+F4 in the second after a hand), but never longer than a moment: a page that hangs must not keep the window open. */
  let closing = false; const gone = () => { if (win.isDestroyed()) return; mine.starts = 0; keep(); if (!saves.flush(true)) tell('save'); win.destroy(); };
  win.on('close', (e) => { e.preventDefault(); if (closing) return; closing = true; log('closing'); ipcMain.once('flushed', gone); setTimeout(gone, 1200); send('flush'); });
  win.on('session-end', () => saves.flush(true));               // Windows shuts down: no time for questions

  // ---------------------------------------------------------------- the page
  page.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown' || i.isAutoRepeat) return;
    if (i.key === 'F11' || (i.key === 'Enter' && i.alt)) { e.preventDefault(); setFull(!win.isFullScreen()); }
    if (i.key === 'F12' && !app.isPackaged) page.toggleDevTools();
  });
  page.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) void shell.openExternal(url); return { action: 'deny' }; });
  page.on('will-navigate', (e) => { if (!e.url.startsWith('game://app/')) e.preventDefault(); });
  let said = 0; page.on('console-message', (e) => { if ((e.level === 'error' || e.level === 'warning') && said++ < 200) log('page', e.level, String(e.message).slice(0, 600), `${e.sourceId}:${e.lineNumber}`); });
  let last = 0; page.on('render-process-gone', (_e, d) => {     // the game saves after every hand, so starting the page again costs one hand
    log('page gone', d); if (d.reason === 'clean-exit' || win.isDestroyed()) return; const soon = Date.now() - last < 60000; last = Date.now();
    if (soon) { saves.flush(true); tell('stop'); app.exit(1); } else page.reload();
  });

  greet = pads.start({ awake: () => !win.isDestroyed() && win.isFocused(), send: (m) => send('pad', m), kind: steam.pad, log, test: tests ? process.env.MGB_XINPUT : null, careful: mine.careful === app.getVersion() });
  void win.loadURL(HOME).catch((e) => log('load', String(e)));
}).catch(oops);
app.on('child-process-gone', (_e, d) => log('helper gone', d));
app.on('second-instance', () => { if (!win) return; log('second start: showing the window'); if (win.isMinimized()) win.restore(); win.show(); win.focus(); });
app.on('window-all-closed', () => app.quit()); app.on('will-quit', () => saves?.flush(true));
