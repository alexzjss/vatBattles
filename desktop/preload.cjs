// What the game's page may ask of the program around it (src/core/update.js, the options screen).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('vatDesktop', {
  /** resolves true when a new version has just been put in place and the page has to start again. show(done, total): bytes */
  update: show => { ipcRenderer.removeAllListeners('progress'); ipcRenderer.on('progress', (_, d, t) => show(d, t)); return ipcRenderer.invoke('update'); },
  quit: () => ipcRenderer.send('quit'),
});
