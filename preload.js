const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  loadSets: () => ipcRenderer.invoke('load-sets'),
  saveSet: (data) => ipcRenderer.invoke('save-set', data),
  deleteSet: (filename) => ipcRenderer.invoke('delete-set', filename),
  getFlashcardsDir: () => ipcRenderer.invoke('get-flashcards-dir')
});
