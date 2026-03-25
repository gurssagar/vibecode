import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Terminal
  startTerminal: (shell?: string, cols?: number, rows?: number) =>
    ipcRenderer.invoke('terminal:start', shell, cols, rows),
  writeTerminal: (data: string) =>
    ipcRenderer.invoke('terminal:write', data),
  resizeTerminal: (cols: number, rows: number) =>
    ipcRenderer.invoke('terminal:resize', cols, rows),
  onTerminalData: (callback: (data: string) => void) => {
    ipcRenderer.on('terminal:data', (_, data) => callback(data));
  },
  onTerminalExit: (callback: (code: number) => void) => {
    ipcRenderer.on('terminal:exit', (_, code) => callback(code));
  },

  // Relay connection
  connectRelay: (token: string) =>
    ipcRenderer.invoke('relay:connect', token),
  onRelayConnected: (callback: () => void) => {
    ipcRenderer.on('relay:connected', () => callback());
  },
  onRelayDisconnected: (callback: () => void) => {
    ipcRenderer.on('relay:disconnected', () => callback());
  },
  onRelayError: (callback: (error: string) => void) => {
    ipcRenderer.on('relay:error', (_, error) => callback(error));
  },

  // Device
  getDeviceId: () => ipcRenderer.invoke('device:getId'),
});
