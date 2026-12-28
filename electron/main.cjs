/**
 * The desktop program: one window with the game in it, the save files, Steam, and pads that the page cannot see.
 * The game itself is the same as on the web (dist/, made by `npm run build`). Why every switch is here: docs/steam/desktop-shell.md.
 *
 * For players and testers:  --safe-graphics  careful graphics, without the switches that the Steam overlay needs
 *                           --all-nights     everything is open, and nothing is saved (src/allnights.ts)
 *                           --keep-dcomp     only the second of these switches off, --no-steam  play without Steam
 */
const {
  app,
  BrowserWindow,
  Menu,
  crashReporter,
  dialog,
  ipcMain,
  net,
  powerSaveBlocker,
  protocol,
  screen,
  session,
  shell,
} = require('electron');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');
const config = require('./edition.cjs'),
  steam = require('./steam.cjs'),
  files = require('./saves.cjs'),
  pads = require('./pads.cjs'),
  starts = require('./starts.cjs');
const born = Date.now(),
  has = (flag) => process.argv.includes(flag),
  windows = process.platform === 'win32',
  tests = !steam.steamBuild;

// ---------------------------------------------------------------- folders, before anything touches them
/** Windows cannot always name this folder: at some schools and offices it lies on another computer. Then the usual place is taken, and the first test of writing below says what is wrong. */
const roaming = () => {
  try {
    return app.getPath('appData');
  } catch {
    return process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
  }
};
/** On Linux ~/.local/share: Steam Cloud has a name for that one, but none for ~/.config, where Electron would go. Tests (check.mjs) bring a folder of their own. */
const base =
  (tests && process.env.MGB_DATA) ||
  (process.platform === 'linux'
    ? process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share')
    : roaming());
const root = path.join(base, config.studioFolder, config.gameFolder),
  at = (f) => path.join(root, f),
  demo = config.isDemo ? null : path.join(base, config.studioFolder, config.demoFolder, 'saves');
app.setPath('userData', root);
app.setPath('sessionData', at('webdata'));
app.setPath('crashDumps', at('crashes')); // Chromium's own files stay away from the saves

const log = (...a) => {
  const l = `${new Date().toISOString()} ${a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`;
  try {
    fs.appendFileSync(at('game.log'), l);
  } catch {
    /* no log is no reason to stop */
  }
  if (!app.isPackaged) process.stdout.write(l);
};
/** Belongs to this computer, not to the player, and so not to the cloud: a Deck and a PC want different windows. */
const mine = { full: true, account: null, starts: 0, spared: false, careful: '' }; // the last three: starts.cjs
const keep = () => {
  try {
    files.put(at('settings.json'), JSON.stringify(mine));
  } catch (e) {
    log('settings', String(e));
  }
};

/** For the moments when there is no page that could say it. English, Spanish, Portuguese, Chinese, Japanese: by Steam's language, else by the one of the computer. */
const WORDS = {
  start: [
    'The game could not start.',
    'El juego no pudo arrancar.',
    'O jogo não conseguiu iniciar.',
    '游戏无法启动。',
    'ゲームを起動できませんでした。',
  ],
  card: [
    'The game could not start: this computer gives it no 3D picture. A new driver for the graphics card often helps.',
    'El juego no pudo arrancar: esta computadora no le da imagen en 3D. Suele ayudar un controlador nuevo para la tarjeta gráfica.',
    'O jogo não conseguiu iniciar: este computador não oferece imagem 3D. Um driver novo para a placa de vídeo costuma ajudar.',
    '游戏无法启动：这台电脑无法显示3D画面。更新显卡驱动程序通常会有帮助。',
    'ゲームを起動できませんでした。このコンピューターでは3D画面を表示できません。グラフィックドライバーを更新すると直ることがあります。',
  ],
  stop: [
    'The game stopped working. Your last save is safe.',
    'El juego dejó de funcionar. Tu última partida guardada está a salvo.',
    'O jogo parou de funcionar. O que foi salvo por último não se perdeu.',
    '游戏停止运行了。上次的存档没有丢失。',
    'ゲームが動作を停止しました。最後のセーブデータは無事です。',
  ],
  save: [
    'Your progress could not be saved. Is the disk full?',
    'No se pudo guardar tu progreso. ¿Estará lleno el disco?',
    'Não foi possível salvar o seu progresso. Será que o disco está cheio?',
    '无法保存进度。磁盘是不是满了？',
    '進行状況を保存できませんでした。ディスクの空き容量を確認してください。',
  ],
  read: [
    'Your saved game is there, but the computer will not open it right now. Another program may be holding it. Please try again in a moment.',
    'Tu partida guardada está ahí, pero ahora mismo no se puede abrir. Puede que otro programa la esté usando. Inténtalo de nuevo en un momento.',
    'O seu progresso salvo está lá, mas agora não dá para abrir. Talvez outro programa esteja usando o arquivo. Tente de novo daqui a pouco.',
    '存档还在，但现在无法打开，可能正被其他程序占用。请稍后再试。',
    'セーブデータは残っていますが、今は開けません。ほかのプログラムが使用中かもしれません。少し待ってから、もう一度お試しください。',
  ],
  folder: [
    'The game is not allowed to write into this folder, so it could not save anything:',
    'El juego no tiene permiso para escribir en esta carpeta, así que no podría guardar nada:',
    'O jogo não tem permissão para gravar nesta pasta, então não conseguiria salvar nada:',
    '游戏无法写入这个文件夹，因此无法保存进度：',
    'このフォルダーに書き込めないため、進行状況を保存できません：',
  ],
  log: [
    'What happened is written down here:',
    'Lo que pasó está anotado aquí:',
    'O que aconteceu está anotado aqui:',
    '发生的情况记录在这里：',
    '何が起きたかは、このファイルに記録されています：',
  ],
};
const tell = (w) => {
  const l = steam.info().language || app.getLocale() || app.getPreferredSystemLanguages()[0] || '',
    i =
      [/^(es|spanish|latam)/i, /^(pt|portuguese|brazilian)/i, /^(zh|[st]chinese)/i, /^ja/i].findIndex((r) =>
        r.test(l),
      ) + 1;
  dialog.showErrorBox(
    config.game,
    `${WORDS[w][i]}\n\n${w === 'folder' ? root : `${WORDS.log[i]}\n${at('game.log')}`}`,
  );
};

let win = null,
  saves = null,
  up = false,
  greet = () => {},
  inside = false;
/**
 * The end, when everything is on the disk. If the graphics driver works inside this process (`inside`, see "graphics"), the usual way out waits for it: seconds for a slow one,
 * for ever for one that hangs. Nobody would see that program any more, but Steam would call it "running". So Windows ends it at once, whatever its other threads are doing.
 */
const end = (code) => {
  if (inside) {
    try {
      require('koffi')
        .load('kernel32.dll')
        .func('int __stdcall TerminateProcess(intptr_t process, uint32 code)')(-1, code);
    } catch (e) {
      log('end', String(e));
    }
    process.kill(process.pid, 'SIGKILL');
  } // -1: this process
  app.exit(code);
};
/** It cannot go on. The player hears why, and the window does not stand in front of the message. */
const leave = (w) => {
  if (win && !win.isDestroyed()) win.hide();
  tell(w);
  end(1);
};
/** Without this, a mistake at the start would leave a program without a window that Steam shows as "running" for ever. Later mistakes are only written down. */
const oops = (e) => {
  log(up ? 'error' : 'fatal', String(e?.stack || e));
  if (!up) leave('start');
};
process.on('uncaughtException', oops);
process.on('unhandledRejection', oops);

/** Can anything be written here? If not, the lock further down would fail as well, and that looks like "already running": the program would go without a word. */
{
  const f = at(`try-${process.pid}`);
  try {
    fs.mkdirSync(root, { recursive: true });
    fs.writeFileSync(f, '');
  } catch (e) {
    leave(e.code === 'ENOSPC' ? 'save' : 'folder');
  }
  try {
    fs.rmSync(f, { force: true });
  } catch {
    /* somebody looks at it: it is empty, it may stay */
  }
}
try {
  if (fs.statSync(at('game.log')).size > 1e6) fs.renameSync(at('game.log'), at('game.old.log'));
} catch {
  /* there is none yet */
}
try {
  Object.assign(mine, JSON.parse(fs.readFileSync(at('settings.json'), 'utf8')));
} catch {
  /* first start */
}
crashReporter.start({ uploadToServer: false }); // crash files stay on the player's computer

if (steam.relaunch()) {
  log('Steam starts the game again');
  app.exit(0);
}
if (!app.requestSingleInstanceLock()) {
  log('already running');
  app.exit(0);
}

// ---------------------------------------------------------------- graphics, before the program is ready
/** Without the switches below, and without asking Windows for pads: after a start that went wrong (starts.cjs), or because the player wants it. */
const careful = has('--safe-graphics') || starts.careful(mine, app.getVersion());
keep();
const on = (k, v) => (v ? app.commandLine.appendSwitch(k, v) : app.commandLine.appendSwitch(k));
if (windows && !careful) {
  inside = true;
  on('in-process-gpu');
  if (!has('--keep-dcomp')) on('disable-direct-composition');
} // so that the Steam overlay finds the process that shows the picture
on('ignore-gpu-blocklist');
on('enable-unsafe-swiftshader'); // old drivers: slow is better than black
on('disable-features', 'HardwareMediaKeyHandling'); // the play key of a keyboard must not stop the music of the game
if (!tests)
  for (const k of ['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address'])
    app.commandLine.removeSwitch(k);
app.disableDomainBlockingFor3DAPIs(); // after a graphics crash the page may ask for a new picture

// ---------------------------------------------------------------- the page comes from inside the program: game://app/index.html
protocol.registerSchemesAsPrivileged([
  { scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);
const HOME = 'game://app/index.html',
  www = path.join(__dirname, '../dist');
/** The game never talks to the internet, and with this it cannot. */
const RULES =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; media-src 'self' data: blob:; base-uri 'none'; form-action 'none'";
const serve = async (req) => {
  const u = new URL(req.url),
    f = path.normalize(path.join(www, decodeURIComponent(u.pathname)));
  if (u.host !== 'app' || !f.startsWith(www + path.sep)) return new Response('', { status: 403 });
  try {
    const r = await net.fetch(pathToFileURL(f).href),
      h = new Headers(r.headers);
    h.set('content-security-policy', RULES);
    return new Response(r.body, { status: r.status, headers: h });
  } catch {
    return new Response('', { status: 404 });
  }
};

/** Full screen is the window's, not the page's: Escape belongs to the game. */
const setFull = (v) => {
  mine.full = !!v;
  keep();
  win?.setFullScreen(mine.full);
};
const listen = (channel, f) =>
  ipcMain.on(channel, (e, ...a) => {
    if (e.senderFrame?.url.startsWith('game://app/')) f(e, ...a);
  });

app
  .whenReady()
  .then(() => {
    steam.init(log);
    const who = steam.info();
    if (who.account) {
      mine.account = who.account;
      keep();
    }
    log('start', app.getVersion(), {
      electron: process.versions.electron,
      system: `${process.platform} ${os.release()}`,
      careful,
      steamBuild: steam.steamBuild,
      args: process.argv.slice(1).filter((a) => a.startsWith('--')),
    });
    /** There is a save, but the computer does not hand it out. To go on without it would mean an empty save, and with the next one the loss of the real one. */
    const shut = (e) => {
      log('fatal', 'the save cannot be opened', String(e));
      if (starts.fine(mine, careful)) keep();
      leave('read');
    };
    try {
      saves = files.open(files.folder(at('saves'), who.account, mine.account, demo), log, () =>
        send('trouble'),
      );
    } catch (e) {
      shut(e);
      return;
    }
    protocol.handle('game', serve);
    session.defaultSession.setPermissionRequestHandler((_w, _what, answer) => answer(false));

    listen('info', (e) => {
      e.returnValue = {
        version: app.getVersion(),
        steam: who.awards,
        deck: who.deck,
        language: who.language,
        name: who.name,
        full: mine.full,
      };
    });
    listen('load', (e, name) => {
      let raw = null;
      try {
        raw = saves.load(name);
      } catch (x) {
        if (x.code) shut(x);
        else log('load', String(x));
      }
      e.returnValue = raw;
    });
    listen('save', (_e, name, raw) => {
      try {
        saves.save(name, raw);
      } catch (x) {
        log('save', String(x));
      }
    });
    listen('unlock', (_e, id) => steam.unlock(id));
    listen('store', () => steam.openStore());
    listen('setFull', (_e, v) => setFull(v));
    listen('quit', () => win.close());
    listen('ready', (_e, card) => {
      log(
        up ? 'the page is back' : `ready after ${Date.now() - born} ms`,
        `drawn by ${String(card).slice(0, 200)}`,
      );
      up = true;
      watch(0);
      if (starts.fine(mine, careful)) keep();
      greet();
    });

    Menu.setApplicationMenu(
      process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }]) : null,
    ); // no menu: no Ctrl+R, no Ctrl+W, no zoom keys. On a Mac Cmd+Q stays
    const area = screen.getPrimaryDisplay().workAreaSize,
      k = Math.max(60, Math.min(area.width / 16, area.height / 9) * 0.8);
    win = new BrowserWindow({
      width: Math.round(k * 16),
      height: Math.round(k * 9),
      useContentSize: true,
      minWidth: 800,
      minHeight: 450,
      show: false,
      backgroundColor: '#07050b',
      title: config.game,
      autoHideMenuBar: true,
      ...(process.platform === 'linux' ? { icon: path.join(__dirname, '../build-res/icon.png') } : {}),
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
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
    const page = win.webContents,
      send = (channel, m) => {
        if (!page.isDestroyed()) page.send(channel, m);
      };
    page.setZoomMode('disabled');

    // ---------------------------------------------------------------- the window
    const show = () => {
      if (closing || win.isDestroyed() || win.isVisible()) return;
      if (mine.full) win.setFullScreen(true);
      win.show();
      win.focus();
    };
    win.once('ready-to-show', show);
    setTimeout(show, 8000); // black until the page has painted itself black: no white flash
    win.on('enter-full-screen', () => send('full', true));
    win.on('leave-full-screen', () => send('full', false));
    let lamp = null;
    const awake = (v) => {
      if (v && lamp === null) lamp = powerSaveBlocker.start('prevent-display-sleep');
      if (!v && lamp !== null) {
        powerSaveBlocker.stop(lamp);
        lamp = null;
      }
    }; // a pad does not count as a sign of life for the screen saver
    win.on('focus', () => awake(true));
    win.on('blur', () => awake(false));
    // The page must keep running while another window (the Steam overlay, a stream) covers it. Put away, it may sleep: the game then stops its music.
    win.on('minimize', () => page.setBackgroundThrottling(true));
    win.on('restore', () => {
      page.setBackgroundThrottling(false);
      win.focus();
    }); // on Linux it comes back without the keyboard, and then pads are not heard either
    // The overlay only moves when the game shows a new picture, and an open menu stands still.
    if (windows && who.ok && !careful)
      setInterval(() => {
        if (!page.isDestroyed() && win.isFocused()) page.invalidate();
      }, 33);

    /** Closing waits for the saves that are still on their way (Alt+F4 in the second after a hand), but never longer than a moment: a page that hangs must not keep the window open. */
    let closing = false,
      done = false;
    const gone = () => {
      if (done || win.isDestroyed()) return;
      done = true;
      watch(0);
      if (up || (!torn && Date.now() - born < 15000)) starts.fine(mine, careful);
      keep();
      if (!saves.flush(true)) tell('save');
      if (inside) end(0);
      win.destroy();
    }; // who closes a black window after a while has seen a start that went wrong
    // Hidden first: a slow graphics card finishes the pictures that are still in its queue, and until then a window without life would stand there.
    win.on('close', (e) => {
      e.preventDefault();
      if (closing) return;
      closing = true;
      log('closing');
      win.hide();
      ipcMain.once('flushed', gone);
      setTimeout(gone, 1200);
      send('flush');
    });
    win.on('session-end', () => saves.flush(true)); // Windows shuts down: no time for questions

    // ---------------------------------------------------------------- the page
    page.on('before-input-event', (e, i) => {
      if (i.type !== 'keyDown' || i.isAutoRepeat) return;
      if (i.key === 'F11' || (i.key === 'Enter' && i.alt)) {
        e.preventDefault();
        setFull(!win.isFullScreen());
      }
      if (i.key === 'F12' && !app.isPackaged) page.toggleDevTools();
    });
    page.setWindowOpenHandler(({ url }) => {
      if (/^https:\/\//.test(url)) void shell.openExternal(url);
      return { action: 'deny' };
    });
    page.on('will-navigate', (e) => {
      if (!e.url.startsWith('game://app/')) e.preventDefault();
    });
    /** The page says 'ready' with its first picture. If that never comes (no 3D on this computer, a file is missing), the window would stay black for ever and nobody would know why. After an error in the page it gets a quarter of a minute, without one a minute and a half: an old disk is slow, too. */
    let wait = null,
      torn = false;
    const watch = (ms, why = 'start') => {
      clearTimeout(wait);
      wait = ms
        ? setTimeout(() => {
            log('fatal', 'no picture');
            saves.flush(true);
            if (why === 'card') {
              mine.starts = 2;
              keep();
            }
            leave(up ? 'stop' : why);
          }, ms)
        : null;
    };
    page.on('did-start-navigation', (e) => {
      if (e.isMainFrame && !e.isSameDocument) {
        torn = false;
        watch(90000);
      }
    });
    page.on('did-fail-load', (_e, code, what, _url, main) => {
      if (main && code !== -3) {
        log('load', code, what);
        torn = true;
        watch(1);
      }
    }); // -3: another load came in between
    let said = 0;
    page.on('console-message', (e) => {
      if ((e.level === 'error' || e.level === 'warning') && said++ < 200)
        log('page', e.level, String(e.message).slice(0, 600), `${e.sourceId}:${e.lineNumber}`);
      if (wait && !torn && e.level === 'error' && String(e.message).startsWith('Uncaught')) {
        torn = true;
        if (/webgl2/.test(e.message)) watch(1500, 'card');
        else watch(15000);
      } // gfx.ts says webgl2 when it gets no 3D: waiting does not help then, the careful way at the next start may
    });
    let last = 0;
    page.on('render-process-gone', (_e, d) => {
      // the game saves after every hand, so starting the page again costs one hand
      log('page gone', d);
      if (d.reason === 'clean-exit' || win.isDestroyed()) return;
      const soon = Date.now() - last < 60000;
      last = Date.now();
      if (soon) {
        saves.flush(true);
        leave('stop');
      } else page.reload();
    });

    greet = pads.start({
      awake: () => !win.isDestroyed() && win.isFocused(),
      send: (m) => send('pad', m),
      kind: steam.pad,
      log,
      test: tests ? process.env.MGB_XINPUT : null,
      careful: careful && !has('--safe-graphics'),
    });
    void win.loadURL(has('--all-nights') ? `${HOME}?all` : HOME).catch(() => {}); // 'did-fail-load' has heard it
  })
  .catch(oops);
app.on('child-process-gone', (_e, d) => log('helper gone', d));
app.on('second-instance', () => {
  if (!win || win.isDestroyed()) return;
  log('second start: showing the window');
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => saves?.flush(true));
