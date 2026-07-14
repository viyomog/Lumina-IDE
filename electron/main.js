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
  const shells = {};

  ipcMain.on('terminal:start', (event, id, cwd) => {
    if (shells[id]) return;
    const shell = spawn('cmd.exe', [], { cwd: cwd || process.cwd() });
    shells[id] = shell;

    shell.stdout.on('data', (data) => {
      event.sender.send(`terminal:data:${id}`, data.toString());
    });
    
    shell.stderr.on('data', (data) => {
      event.sender.send(`terminal:data:${id}`, data.toString());
    });

    shell.on('exit', () => {
      delete shells[id];
    });
  });

  ipcMain.on('terminal:write', (event, id, data) => {
    if (shells[id]) {
      shells[id].stdin.write(data);
    }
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
