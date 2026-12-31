/* 人生重启模拟器 - Windows 桌面壳（Electron，复用根目录同一套 Web 源码，离线运行） */
'use strict';

const { app, BrowserWindow, protocol, Menu } = require('electron');
const path = require('path');
const fs = require('fs/promises');

const SCHEME = 'life';
const HOST = 'app.liferestart.local';
const ORIGIN = SCHEME + '://' + HOST;
// 打包后 __dirname 为 resources/app.asar（内含 index.html）；
// 开发模式直接 electron . 时 __dirname 为项目 desktop/，Web 根目录在其上一级
const ROOT = require('fs').existsSync(path.join(__dirname, 'index.html'))
  ? __dirname
  : path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8'
};

// 标准安全协议，保证 localStorage 在桌面版有稳定、持久的本地 origin
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', function () {
    const wins = BrowserWindow.getAllWindows();
    if (wins.length) {
      if (wins[0].isMinimized()) wins[0].restore();
      wins[0].focus();
    }
  });

  async function serveLocal(request) {
    try {
      const u = new URL(request.url);
      if (u.host !== HOST) return new Response('Forbidden', { status: 403 });
      let rel = decodeURIComponent(u.pathname);
      if (rel === '/' || rel === '') rel = '/index.html';
      const target = path.resolve(ROOT, '.' + rel);
      if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
        return new Response('Forbidden', { status: 403 });
      }
      const data = await fs.readFile(target);
      const type = MIME[path.extname(target).toLowerCase()] || 'application/octet-stream';
      return new Response(new Uint8Array(data), {
        status: 200,
        headers: { 'Content-Type': type, 'Cache-Control': 'no-store' }
      });
    } catch (err) {
      return new Response('Not found', { status: 404 });
    }
  }

  function createWindow() {
    const win = new BrowserWindow({
      width: 1000,
      height: 900,
      minWidth: 360,
      minHeight: 640,
      title: '人生重启模拟器',
      backgroundColor: '#f5f2eb',
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        spellcheck: false,
        webSecurity: true,
        devTools: false
      }
    });
    Menu.setApplicationMenu(null);
    win.once('ready-to-show', function () { win.show(); });
    win.webContents.setWindowOpenHandler(function () { return { action: 'deny' }; });
    win.webContents.on('will-navigate', function (event, url) {
      if (!url.startsWith(ORIGIN + '/')) event.preventDefault();
    });
    win.loadURL(ORIGIN + '/index.html');
  }

  app.whenReady().then(function () {
    protocol.handle(SCHEME, serveLocal);
    createWindow();
    app.on('activate', function () {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
  });
}
