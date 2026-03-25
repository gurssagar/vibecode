import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import log from 'electron-log';
import { spawn, IPty } from 'node-pty';
import WebSocket from 'ws';

// Configure logging
log.transports.file.level = 'info';
log.transports.console.level = 'debug';
log.info('DevLink Electron Agent starting...');

// Global state
let mainWindow: BrowserWindow | null = null;
let ptyProcess: IPty | null = null;
let ws: WebSocket | null = null;
let deviceId = `device-${Math.random().toString(36).substring(2, 10)}`;

// Relay server URL (configurable)
const RELAY_URL = process.env.RELAY_URL || 'ws://localhost:3000/ws';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    title: 'DevLink Agent',
  });

  // Load the renderer
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  log.info('Main window created');
}

function startTerminal(shell: string = 'powershell.exe', cols: number = 80, rows: number = 24) {
  if (ptyProcess) {
    ptyProcess.kill();
  }

  log.info(`Starting terminal: ${shell}, cols: ${cols}, rows: ${rows}`);

  try {
    ptyProcess = spawn(shell, [], {
      name: 'xterm-256color',
      cols: cols,
      rows: rows,
      cwd: process.env.HOME || process.env.USERPROFILE || '.',
      env: process.env as { [key: string]: string },
    });

    ptyProcess.onData((data: string) => {
      // Send to renderer
      if (mainWindow) {
        mainWindow.webContents.send('terminal:data', data);
      }

      // Send to relay server via WebSocket
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'terminal:output',
          payload: {
            sessionId: 'default',
            data: data,
          },
        }));
      }
    });

    ptyProcess.onExit(({ exitCode }: { exitCode: number }) => {
      log.info(`Terminal exited with code: ${exitCode}`);
      if (mainWindow) {
        mainWindow.webContents.send('terminal:exit', exitCode);
      }
    });

    log.info('Terminal started successfully');
    return { success: true };
  } catch (error) {
    log.error('Failed to start terminal:', error);
    return { success: false, error: String(error) };
  }
}

function writeTerminal(data: string) {
  if (ptyProcess) {
    ptyProcess.write(data);
  }
}

function resizeTerminal(cols: number, rows: number) {
  if (ptyProcess) {
    ptyProcess.resize(cols, rows);
    log.info(`Terminal resized to ${cols}x${rows}`);
  }
}

function connectToRelay(token: string) {
  if (ws) {
    ws.close();
  }

  const url = `${RELAY_URL}?token=${token}&deviceId=${deviceId}&type=agent`;
  log.info(`Connecting to relay: ${url}`);

  ws = new WebSocket(url);

  ws.on('open', () => {
    log.info('Connected to relay server');
    if (mainWindow) {
      mainWindow.webContents.send('relay:connected');
    }
  });

  ws.on('message', (data: WebSocket.Data) => {
    try {
      const message = JSON.parse(data.toString());
      log.info('Received message:', message.type);

      switch (message.type) {
        case 'terminal:input':
          if (message.payload?.data) {
            writeTerminal(message.payload.data);
          }
          break;
        case 'terminal:resize':
          if (message.payload?.cols && message.payload?.rows) {
            resizeTerminal(message.payload.cols, message.payload.rows);
          }
          break;
        case 'terminal:create':
          startTerminal(
            message.payload?.shell || 'powershell.exe',
            message.payload?.cols || 80,
            message.payload?.rows || 24
          );
          break;
        case 'terminal:close':
          if (ptyProcess) {
            ptyProcess.kill();
            ptyProcess = null;
          }
          break;
        default:
          log.info('Unknown message type:', message.type);
      }
    } catch (error) {
      log.error('Failed to parse message:', error);
    }
  });

  ws.on('close', () => {
    log.info('Disconnected from relay server');
    if (mainWindow) {
      mainWindow.webContents.send('relay:disconnected');
    }
  });

  ws.on('error', (error) => {
    log.error('WebSocket error:', error);
    if (mainWindow) {
      mainWindow.webContents.send('relay:error', String(error));
    }
  });
}

// IPC handlers
ipcMain.handle('terminal:start', (_, shell?: string, cols?: number, rows?: number) => {
  return startTerminal(shell, cols, rows);
});

ipcMain.handle('terminal:write', (_, data: string) => {
  writeTerminal(data);
  return { success: true };
});

ipcMain.handle('terminal:resize', (_, cols: number, rows: number) => {
  resizeTerminal(cols, rows);
  return { success: true };
});

ipcMain.handle('relay:connect', (_, token: string) => {
  connectToRelay(token);
  return { success: true };
});

ipcMain.handle('device:getId', () => {
  return deviceId;
});

// App lifecycle
app.whenReady().then(() => {
  log.info('App ready');
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (ptyProcess) {
    ptyProcess.kill();
  }
  if (ws) {
    ws.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  log.info('App quitting...');
});
