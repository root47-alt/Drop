const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('shell', {
  info: () => ipcRenderer.invoke('app:info'),
  read: (name) => ipcRenderer.invoke('save:read', name),
  write: (name, data) => ipcRenderer.invoke('save:write', name, data),
  unlock: (id) => ipcRenderer.invoke('steam:unlock', id),
  setFullscreen: (on) => ipcRenderer.invoke('win:fullscreen', on),
  quit: () => ipcRenderer.invoke('app:quit')
});
