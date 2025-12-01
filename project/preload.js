console.log('*** PRELOAD INICIADO ***');

const { contextBridge, ipcRenderer, shell } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  onAuthSuccess: (callback) => {
    ipcRenderer.on('auth-success', (event, data) => {
      callback(data.token);
    });
  },
  removeAuthListener: () => {
    ipcRenderer.removeAllListeners('auth-success');
  },
  openExternal: (url) => {
    shell.openExternal(url);
  },
  isElectron: () => true
});

console.log('Preload script cargado correctamente'); 