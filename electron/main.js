const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';
const fs = require('fs');

const configPath = path.join(app.getPath('userData'), 'config.json');

function getConfig() {
  try {
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    }
  } catch (error) {
    console.error('Failed to read config:', error);
  }
  return {};
}

function saveConfig(config) {
  try {
    const current = getConfig();
    const merged = { ...current, ...config };
    fs.writeFileSync(configPath, JSON.stringify(merged, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save config:', error);
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0d0c11',
      symbolColor: '#ffffff'
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  // IPC Handlers
  ipcMain.on('app:exit', () => {
    app.quit();
  });

  ipcMain.on('app:closeWindow', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) win.close();
  });

  ipcMain.on('app:newWindow', () => {
    createWindow();
  });

  const { spawn } = require('child_process');
  const ptyServer = spawn('node', [path.join(__dirname, 'pty-server.js')]);
  let activeWebContents = null;

  ptyServer.stdout.on('data', (data) => {
    try {
      const messages = data.toString().split('\n').filter(line => line.trim() !== '');
      for (const msg of messages) {
        const payload = JSON.parse(msg);
        if (activeWebContents && payload.id !== undefined && payload.action === 'data') {
          activeWebContents.send(`terminal:data:${payload.id}`, payload.data);
        }
      }
    } catch(e) {
      console.error('PTY parse error:', e);
    }
  });

  ipcMain.on('terminal:start', (event, id, cwd, cols, rows) => {
    activeWebContents = event.sender;
    ptyServer.stdin.write(JSON.stringify({
      action: 'create',
      id,
      cwd: cwd || process.cwd(),
      cols,
      rows
    }) + '\n');
  });

  ipcMain.on('terminal:write', (event, id, data) => {
    ptyServer.stdin.write(JSON.stringify({
      action: 'write',
      id,
      data
    }) + '\n');
  });

  ipcMain.on('terminal:resize', (event, id, cols, rows) => {
    ptyServer.stdin.write(JSON.stringify({
      action: 'resize',
      id,
      cols,
      rows
    }) + '\n');
  });

  ipcMain.on('terminal:kill', (event, id) => {
    ptyServer.stdin.write(JSON.stringify({
      action: 'kill',
      id
    }) + '\n');
  });

  ipcMain.handle('config:get', () => {
    return getConfig();
  });

  ipcMain.handle('dialog:openFile', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections']
    });
    if (canceled) {
      return null;
    } else {
      return filePaths;
    }
  });

  ipcMain.handle('fs:readdir', async (event, dirPath) => {
    try {
      const fs = require('fs/promises');
      const items = await fs.readdir(dirPath, { withFileTypes: true });
      return items.map(item => ({
        name: item.name,
        isDirectory: item.isDirectory(),
        path: path.join(dirPath, item.name)
      })).sort((a, b) => {
        if (a.isDirectory === b.isDirectory) return a.name.localeCompare(b.name);
        return a.isDirectory ? -1 : 1;
      });
    } catch (error) {
      console.error('Error reading directory:', error);
      return [];
    }
  });

  ipcMain.handle('fs:readFile', async (event, filePath) => {
    try {
      const fs = require('fs/promises');
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } catch (error) {
      console.error('Error reading file:', error);
      return null;
    }
  });

  ipcMain.handle('fs:writeFile', async (event, filePath, content) => {
    try {
      const fs = require('fs/promises');
      await fs.writeFile(filePath, content, 'utf-8');
      return true;
    } catch (error) {
      console.error('Error writing file:', error);
      return false;
    }
  });

  ipcMain.handle('dialog:openFolder', async (event, defaultPath) => {
    const options = { properties: ['openDirectory'] };
    if (defaultPath) {
      options.defaultPath = defaultPath;
    }
    
    const { canceled, filePaths } = await dialog.showOpenDialog(options);
    
    if (canceled) {
      return null;
    } else {
      const selectedFolder = filePaths[0];
      saveConfig({ lastWorkspace: selectedFolder });
      return selectedFolder;
    }
  });

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
