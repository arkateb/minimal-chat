// Mini Chat AI for Windows: a small window around the same web app, so it updates itself like the phone app.
const { app, BrowserWindow, shell, Menu, ipcMain, net } = require('electron');
const path = require('path');
const URL = 'https://arkateb.github.io/minimal-chat/';
// Some AI gateways send no CORS headers; add them here (desktop only) so the web app can still reach them, streaming included.
function allowCors() {
  const { session } = require('electron');
  session.defaultSession.webRequest.onHeadersReceived((d, cb) => {
    const h = d.responseHeaders || {};
    const has = Object.keys(h).some(k => k.toLowerCase() === 'access-control-allow-origin');
    if (has || !/^https?:/.test(d.url) || d.url.startsWith(URL)) return cb({ responseHeaders: h });
    h['Access-Control-Allow-Origin'] = ['https://arkateb.github.io'];
    h['Access-Control-Allow-Headers'] = ['authorization, content-type, x-title, x-api-key, http-referer'];
    h['Access-Control-Allow-Methods'] = ['GET, POST, OPTIONS'];
    const out = { responseHeaders: h };
    if (d.method === 'OPTIONS') out.statusLine = 'HTTP/1.1 204 No Content';
    cb(out);
  });
}
function create() {
  allowCors();
  const win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 420, minHeight: 560,
    backgroundColor: '#0d0d0d', title: 'Mini Chat AI', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true, webPreferences: { contextIsolation: true, spellcheck: false, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html')); });
  // right-click menu (Electron has none by default): copy/paste in fields, copy for selected text
  win.webContents.on('context-menu', (e, p) => {
    const L = { cut: 'برش (Cut)', copy: 'کپی (Copy)', paste: 'چسباندن (Paste)', selectAll: 'انتخاب همه (Select all)', undo: 'واگرد (Undo)', redo: 'ازنو (Redo)' };
    const items = [];
    if (p.isEditable) {
      items.push({ label: L.undo, role: 'undo', enabled: p.editFlags.canUndo }, { label: L.redo, role: 'redo', enabled: p.editFlags.canRedo }, { type: 'separator' },
        { label: L.cut, role: 'cut', enabled: p.editFlags.canCut }, { label: L.copy, role: 'copy', enabled: p.editFlags.canCopy },
        { label: L.paste, role: 'paste', enabled: p.editFlags.canPaste }, { type: 'separator' }, { label: L.selectAll, role: 'selectAll' });
    } else if (p.selectionText && p.selectionText.trim()) {
      items.push({ label: L.copy, role: 'copy' }, { label: L.selectAll, role: 'selectAll' });
    } else if (p.linkURL) {
      items.push({ label: 'کپی لینک (Copy link)', click: () => require('electron').clipboard.writeText(p.linkURL) });
    }
    if (items.length) Menu.buildFromTemplate(items).popup({ window: win });
  });
  win.loadURL(URL);
}
// keyless web search for the app (DuckDuckGo HTML), done here so browser CORS rules don't apply
const dec = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').trim();
ipcMain.handle('mc-search', async (e, q) => {
  try {
    const r = await net.fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(String(q || '').slice(0, 300)), { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', 'Accept-Language': 'fa,en;q=0.8' } });
    if (!r.ok) return { error: 'HTTP ' + r.status };
    const html = await r.text(); const out = [];
    const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
    let m;
    while ((m = re.exec(html)) && out.length < 6) {
      let url = m[1]; const u = url.match(/uddg=([^&]+)/); if (u) url = decodeURIComponent(u[1]);
      if (url.startsWith('//')) url = 'https:' + url;
      if (/duckduckgo\.com\/y\.js/.test(url)) continue; // ads
      out.push({ title: dec(m[2]), url, content: dec(m[3]).slice(0, 1200) });
    }
    return out;
  } catch (err) { return { error: String(err && err.message || err) }; }
});
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(create);
  app.on('window-all-closed', () => app.quit());
}
