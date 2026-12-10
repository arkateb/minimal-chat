// tiny bridge: lets the web app ask the Windows app to run a web search
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mcDesktop', { search: q => ipcRenderer.invoke('mc-search', q) });
