'use strict';
/* Marks the desktop shell for the web assets and exposes one narrow
 * bridge: fetchLibraryPage(path, lang) asks the main process to read an
 * official Church study page (no CORS in the main process), so the
 * library and guide display in-app in two languages like Android.
 * No Node or Electron APIs are exposed to the page. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('LDSDesktop', Object.freeze({
  platform: process.platform,
  version: '3.2.3',
  fetchLibraryPage: (path, lang) => ipcRenderer.invoke('lds:library-page', path, lang)
}));
