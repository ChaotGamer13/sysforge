import { app, BrowserWindow, session } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

function enforceOfflinePrivacy(): void {
  // Block all outbound network requests in production to guarantee 100% offline operation.
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url;
    if (url.startsWith('file://') || url.startsWith('data:') || url.startsWith('devtools://')) {
      callback({ cancel: false });
      return;
    }
    if (
      isDev &&
      (url.startsWith('http://127.0.0.1:5173') ||
        url.startsWith('ws://127.0.0.1:5173') ||
        url.startsWith('http://localhost:5173') ||
        url.startsWith('ws://localhost:5173'))
    ) {
      callback({ cancel: false });
      return;
    }
    callback({ cancel: true });
  });
}

function createMainWindow(): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'SysForge',
    backgroundColor: '#0F1115',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      devTools: isDev,
    },
  });

  // Prevent opening external browser windows or navigating away from the app.
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isDev || !targetUrl.startsWith('http://127.0.0.1:5173')) {
      event.preventDefault();
    }
  });

  if (isDev) {
    void mainWindow.loadURL('http://127.0.0.1:5173');
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  return mainWindow;
}

app.whenReady().then(() => {
  enforceOfflinePrivacy();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
