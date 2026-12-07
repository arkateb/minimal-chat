// Mini Chat AI for Windows: a small window around the same web app, so it updates itself like the phone app.
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const URL = 'https://arkateb.github.io/minimal-chat/';
function create() {
  const win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 420, minHeight: 560,
    backgroundColor: '#0d0d0d', title: 'Mini Chat AI', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true, webPreferences: { contextIsolation: true, spellcheck: false },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html')); });
  win.loadURL(URL);
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(create);
  app.on('window-all-closed', () => app.quit());
}
