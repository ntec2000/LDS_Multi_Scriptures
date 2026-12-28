'use strict';
/* LDS 다국어 경전 — desktop shell (final 3.1.9).
 * Loads the same repository-root web app the Android app and the
 * website use, so scripture text, language order and study records
 * behave identically on every platform. External links (church
 * library, research sites) open in the system browser. */
const path = require('path');
const fs = require('fs');

function resolveWebRoot(app) {
  const candidates = [
    path.join(__dirname, '..'),            // running from the repo
    path.join(process.resourcesPath || '', 'web'), // packaged build
    path.join(app ? app.getAppPath() : __dirname, '..')
  ];
  for (const dir of candidates) {
    if (dir && fs.existsSync(path.join(dir, 'index.html'))) return dir;
  }
  return candidates[0];
}
function isExternal(url) {
  return /^https?:\/\//i.test(url);
}

if (require.main === module || process.versions.electron) {
  const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
  /* 자료실·경전 안내서: 메인 프로세스가 교회 공식 페이지를 직접 읽는다.
     경로는 /study... 또는 /notes만, 언어는 허용 목록만 받는다. */
  ipcMain.handle('lds:library-page', async (event, path, lang) => {
    if (typeof path !== 'string' ||
        !(/^\/study(?:\/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)*\/?$/.test(path) || path === '/notes')) return null;
    if (!/^[a-zA-Z-]{2,24}$/.test(lang || '')) return null;
    try {
      const res = await fetch('https://www.churchofjesuschrist.org' + path +
        '?lang=' + encodeURIComponent(lang), {
        headers: { 'User-Agent': 'Mozilla/5.0 (LDS Multi Scriptures desktop)' },
        redirect: 'follow'
      });
      if (!res.ok || !/^https:\/\/www\.churchofjesuschrist\.org\//.test(res.url)) return null;
      return await res.text();
    } catch (e) { return null; }
  });
  const stateFile = () => path.join(app.getPath('userData'), 'window-state.json');
  function loadState() {
    try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); }
    catch (e) { return { width: 1180, height: 820 }; }
  }
  function saveState(win) {
    try {
      const b = win.getBounds();
      fs.writeFileSync(stateFile(), JSON.stringify({ width: b.width, height: b.height, x: b.x, y: b.y }));
    } catch (e) { /* window state is optional */ }
  }
  function createWindow() {
    const state = loadState();
    const win = new BrowserWindow({
      width: state.width || 1180,
      height: state.height || 820,
      x: state.x, y: state.y,
      minWidth: 420, minHeight: 560,
      title: 'LDS 다국어 경전',
      backgroundColor: '#1a3a6b',
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });
    win.loadFile(path.join(resolveWebRoot(app), 'index.html'));
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (isExternal(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    win.webContents.on('will-navigate', (event, url) => {
      if (isExternal(url)) { event.preventDefault(); shell.openExternal(url); }
    });
    win.on('close', () => saveState(win));
    return win;
  }
  app.whenReady().then(() => {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: '파일', submenu: [{ role: 'quit', label: '종료' }] },
      { label: '보기', submenu: [
        { role: 'reload', label: '새로고침' },
        { role: 'zoomIn', label: '크게' },
        { role: 'zoomOut', label: '작게' },
        { role: 'resetZoom', label: '원래 크기' },
        { role: 'togglefullscreen', label: '전체 화면' }
      ] },
      { label: '도움말', submenu: [
        { label: '배포 페이지 열기',
          click: () => shell.openExternal('https://github.com/ntec2000/LDS_Multi_Scriptures/releases') }
      ] }
    ]));
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
module.exports = { resolveWebRoot, isExternal };
