const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  exitApp: () => ipcRenderer.send('app:exit'),
  closeWindow: () => ipcRenderer.send('app:closeWindow'),
  newWindow: () => ipcRenderer.send('app:newWindow'),
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  openFolder: (defaultPath) => ipcRenderer.invoke('dialog:openFolder', defaultPath),
  getConfig: () => ipcRenderer.invoke('config:get'),
  readDir: (path) => ipcRenderer.invoke('fs:readdir', path),
  readFile: (path) => ipcRenderer.invoke('fs:readFile', path),
  writeFile: (path, content) => ipcRenderer.invoke('fs:writeFile', path, content),
  startTerminal: (id, cwd) => ipcRenderer.send('terminal:start', id, cwd),
  writeTerminal: (id, data) => ipcRenderer.send('terminal:write', id, data),
  onTerminalData: (id, callback) => {
    const channel = `terminal:data:${id}`;
    ipcRenderer.removeAllListeners(channel);
    ipcRenderer.on(channel, (event, data) => callback(data));
  }
});
