const { app, BrowserWindow, ipcMain, globalShortcut, shell } = require('electron');
const path = require('path');
let win;
function createWindow() {
  win = new BrowserWindow({ width: 1180, height: 780, minWidth: 360, minHeight: 400, backgroundColor: '#101014', frame: false, transparent: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.loadFile('index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  globalShortcut.register('CommandOrControl+Shift+X', () => { if (win) { win.setIgnoreMouseEvents(false); win.webContents.send('unlock'); win.show(); win.focus(); } });
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('will-quit', () => globalShortcut.unregisterAll());
ipcMain.on('window-action', (_, action) => { if (!win) return; if (action === 'minimize') win.minimize(); if (action === 'close') win.close(); });
ipcMain.on('overlay', (_, enabled) => { if (!win) return; win.setAlwaysOnTop(enabled, 'screen-saver'); win.setVisibleOnAllWorkspaces(enabled, { visibleOnFullScreen: true }); win.setResizable(true); if (enabled) { win.setMinimumSize(300, 300); win.setSize(390, 650); } else { win.setMinimumSize(360, 400); win.setSize(1180, 780); win.center(); } });
ipcMain.on('click-through', (_, enabled) => { if (win) win.setIgnoreMouseEvents(enabled, { forward: true }); });
