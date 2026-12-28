'use strict';
/* Marks the desktop shell for assets/platform.js without exposing
 * Node or Electron APIs to the page. */
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('LDSDesktop', Object.freeze({
  platform: process.platform,
  version: '3.3.13'
}));
