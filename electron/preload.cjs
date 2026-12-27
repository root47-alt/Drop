/**
 * The door between the page and the program. The page gets these functions and nothing else: no Node, no files, no Electron.
 * What they mean is written down once, in src/engine/shell.ts (window.shell) and src/engine/store.ts (window.__bridge).
 */
const { contextBridge, ipcRenderer } = require('electron');
const info = ipcRenderer.sendSync('info'); let full = info.full; const onFull = [], onPad = [], onTrouble = [];
ipcRenderer.on('full', (_e, on) => { full = on; for (const f of onFull) f(on); });
ipcRenderer.on('pad', (_e, m) => { for (const f of onPad) f(m); });
ipcRenderer.on('trouble', () => { for (const f of onTrouble) f(); });
// Messages arrive in the order in which they were sent: once this answer is there, the program has every save the game ever sent.
ipcRenderer.on('flush', () => ipcRenderer.send('flushed'));

contextBridge.exposeInMainWorld('__bridge', { load: (name) => ipcRenderer.sendSync('load', String(name)), save: (name, data) => ipcRenderer.send('save', String(name), String(data)) });
contextBridge.exposeInMainWorld('shell', {
  version: info.version, steam: info.steam, deck: info.deck, language: info.language, name: info.name,
  quit: () => ipcRenderer.send('quit'),
  setFullscreen: (on) => { if (!!on !== full) { full = !!on; ipcRenderer.send('setFull', full); } }, isFullscreen: () => full, onFullscreen: (f) => { onFull.push(f); },
  unlock: (id) => ipcRenderer.send('unlock', String(id)), openStore: () => ipcRenderer.send('store'),
  onPad: (f) => { onPad.push(f); }, onTrouble: (f) => { onTrouble.push(f); }, savePicture: (name, bytes) => ipcRenderer.invoke('picture', String(name), bytes), openPictures: () => ipcRenderer.send('pictures'), ready: (card) => ipcRenderer.send('ready', String(card)),
});
