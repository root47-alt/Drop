/**
 * The door between the page and the program. The page gets these functions and nothing else: no Node, no files, no Electron.
 * What they mean is written down once, in src/engine/shell.ts (window.shell) and src/engine/store.ts (window.__bridge). The program answers in
 * main/door.cjs.
 */
const { contextBridge, ipcRenderer } = require('electron');

/** Asked once, before the first line of the game: window.shell has to answer without waiting. */
const info = ipcRenderer.sendSync('info');
let full = info.full;

/** Who in the page wants to hear of it. */
const listeners = { full: [], pad: [], trouble: [] };
const tell = (what, ...news) => {
  for (const listener of listeners[what]) listener(...news);
};

ipcRenderer.on('full', (_event, on) => {
  full = on;
  tell('full', on);
});
ipcRenderer.on('pad', (_event, news) => tell('pad', news));
ipcRenderer.on('trouble', () => tell('trouble'));
// Messages arrive in the order in which they were sent: once this answer is there, the program has every save the game ever sent.
ipcRenderer.on('flush', () => ipcRenderer.send('flushed'));

contextBridge.exposeInMainWorld('__bridge', {
  load: (name) => ipcRenderer.sendSync('load', String(name)),
  save: (name, data) => ipcRenderer.send('save', String(name), String(data)),
});

contextBridge.exposeInMainWorld('shell', {
  version: info.version,
  steam: info.steam,
  deck: info.deck,
  language: info.language,
  name: info.name,
  quit: () => ipcRenderer.send('quit'),
  setFullscreen: (on) => {
    if (!!on === full) return;
    full = !!on;
    ipcRenderer.send('setFull', full);
  },
  isFullscreen: () => full,
  onFullscreen: (listener) => {
    listeners.full.push(listener);
  },
  unlock: (id) => ipcRenderer.send('unlock', String(id)),
  openStore: () => ipcRenderer.send('store'),
  onPad: (listener) => {
    listeners.pad.push(listener);
  },
  onTrouble: (listener) => {
    listeners.trouble.push(listener);
  },
  ready: (card) => ipcRenderer.send('ready', String(card)),
});
