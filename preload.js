const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  action: action => ipcRenderer.send('window-action', action),
  overlay: enabled => ipcRenderer.send('overlay', enabled),
  clickThrough: enabled => ipcRenderer.send('click-through', enabled),
  onUnlock: callback => ipcRenderer.on('unlock', callback)
});
