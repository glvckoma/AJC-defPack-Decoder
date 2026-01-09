const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  setConfig: (config) => ipcRenderer.invoke('set-config', config),
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  detectLatestVersion: () => ipcRenderer.invoke('detect-latest-version'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  decodeDefpacks: (version, outputDir) => 
    ipcRenderer.invoke('decode-defpacks', version, outputDir),
  onProgress: (callback) => {
    ipcRenderer.on('decode-progress', (_event, progress) => {
      callback(progress);
    });
  },
  onLog: (callback) => {
    ipcRenderer.on('decode-log', (_event, message) => {
      callback(message);
    });
  },
  removeProgressListener: () => {
    ipcRenderer.removeAllListeners('decode-progress');
  },
  removeLogListener: () => {
    ipcRenderer.removeAllListeners('decode-log');
  }
});

