import { app, BrowserWindow, ipcMain, dialog, shell, Menu } from 'electron';
import * as path from 'path';
import * as crypto from 'crypto';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { promises as fs } from 'fs';

import { initDatabase } from '../src/db';
import { createApp } from '../src/api/app';
import { resolvePrintStylesheet } from '../src/api/services/document-print.service';
import { setApiToken } from '../src/api/middleware/localAuth';
import { backupService } from '../src/api/services/backup.service';
import { updateService } from '../src/api/services/update.service';
import { appUpdater } from './updater';
import { initializeServices, ApplicationContext } from './buscador/services';
import { registerAllIpcHandlers } from './buscador/ipc';
import { LocalServerSupervisor } from './serverSupervisor';

const isDev = process.env.NODE_ENV === 'development' || process.env.ELECTRON_DEV === '1';

// Em produção desktop, garantir NODE_ENV=production para que o DB use
// `synchronous=FULL` (segurança contra corrupção por queda de energia).
if (!isDev && process.env.NODE_ENV !== 'production') {
  process.env.NODE_ENV = 'production';
}

let apiSupervisor: LocalServerSupervisor | null = null;
let currentApiBaseUrl: string = '';
let mainWindow: BrowserWindow | null = null;
let fiscalServices: ApplicationContext | null = null;
let localApiToken: string = '';

function resolveIconPath(): string | undefined {
  const candidates = [
    isDev
      ? path.join(__dirname, '..', 'src', 'assets', 'images', 'app_icon_1787839206021.jpg')
      : path.join(process.resourcesPath, 'src', 'assets', 'images', 'app_icon_1787839206021.jpg'),
    path.join(__dirname, '..', 'src', 'assets', 'images', 'app_icon_1787839206021.jpg'),
  ];
  for (const p of candidates) {
    try {
      if (require('fs').existsSync(p)) return p;
    } catch {}
  }
  return undefined;
}

async function createExpressServerInstance(): Promise<{ server: any; port: number }> {
  await initDatabase();

  localApiToken = crypto.randomBytes(32).toString('hex');
  setApiToken(localApiToken);

  const distPath = path.join(__dirname, '..', 'dist');
  const expressApp = createApp(resolvePrintStylesheet(distPath, isDev));
  const PORT = 0;

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    expressApp.use(vite.middlewares);
  } else {
    expressApp.use(express.static(distPath));
    expressApp.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  return new Promise<{ server: any; port: number }>((resolve) => {
    const server = expressApp.listen(PORT, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      console.log(`[API] running on http://127.0.0.1:${port}`);
      resolve({ server, port });
    });
  });
}

async function startApiSupervisor(): Promise<number> {
  apiSupervisor = new LocalServerSupervisor(createExpressServerInstance, {
    onUrlChanged: (newPort) => {
      currentApiBaseUrl = `http://127.0.0.1:${newPort}`;
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('server:url-changed', currentApiBaseUrl);
      }
    },
  });
  const port = await apiSupervisor.start();
  currentApiBaseUrl = `http://127.0.0.1:${port}`;
  return port;
}

function registerIpcHandlers(apiBaseUrl: string) {
  function registerVerifiedHandler(
    channel: string,
    handler: (event: Electron.IpcMainInvokeEvent, ...args: any[]) => any
  ) {
    ipcMain.removeHandler(channel);
    ipcMain.handle(channel, async (event, ...args) => {
      if (
        !mainWindow ||
        mainWindow.isDestroyed() ||
        event.sender !== mainWindow.webContents ||
        event.senderFrame !== mainWindow.webContents.mainFrame
      ) {
        throw new Error('Origem IPC não autorizada.');
      }
      return handler(event, ...args);
    });
  }

  ipcMain.handle('api:baseUrl', () => currentApiBaseUrl || apiBaseUrl);
  ipcMain.handle('auth:get-api-token', () => localApiToken);
  registerVerifiedHandler('server:status', () => apiSupervisor?.getStatus());
  registerVerifiedHandler('server:restart', async () => {
    if (apiSupervisor) {
      const newPort = await apiSupervisor.restart();
      return { success: true, port: newPort };
    }
    return { success: false };
  });
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('app:checkForUpdates', async () => {
    updateService.setCurrentVersion(app.getVersion());
    return updateService.checkLatestRelease();
  });
  ipcMain.handle('app:getPaths', () => ({
    userData: app.getPath('userData'),
    documents: app.getPath('documents'),
    downloads: app.getPath('downloads'),
  }));

  const userAuthorizedFiles = new Set<string>();
  const userAuthorizedWriteFiles = new Set<string>();

  const trackReadFile = (filePath: string) => {
    userAuthorizedFiles.add(path.resolve(filePath));
  };

  registerVerifiedHandler(
    'dialog:openDirectory',
    async (_e, options: { recursive?: boolean; maxFiles?: number } = {}) => {
      if (!mainWindow || mainWindow.isDestroyed()) {
        return { canceled: true, directory: null, filePaths: [] as string[], totalFound: 0, skipped: 0 };
      }
      const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Selecionar pasta com XMLs',
        properties: ['openDirectory'],
      });
      if (result.canceled || result.filePaths.length === 0) {
        return { canceled: true, directory: null, filePaths: [] as string[], totalFound: 0, skipped: 0 };
      }
      const root = result.filePaths[0];
      const recursive = options.recursive !== false;
      const maxFiles = options.maxFiles ?? 5000;
      const found: string[] = [];
      const MAX_DEPTH = 6;
      const walk = async (dir: string, depth: number) => {
        if (depth > MAX_DEPTH || found.length >= maxFiles) return;
        let entries: import('fs').Dirent[];
        try {
          entries = await fs.readdir(dir, { withFileTypes: true });
        } catch {
          return;
        }
        for (const entry of entries) {
          if (found.length >= maxFiles) return;
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (recursive) await walk(full, depth + 1);
            continue;
          }
          if (entry.isFile() && entry.name.toLowerCase().endsWith('.xml')) {
            found.push(full);
          }
        }
      };
      await walk(root, 0);
      // Autoriza leitura de cada arquivo encontrado
      for (const p of found) trackReadFile(p);
      return {
        canceled: false,
        directory: root,
        filePaths: found,
        totalFound: found.length,
        skipped: 0,
      };
    }
  );

  registerVerifiedHandler('dialog:openXml', async (_e, options: { multiSelections?: boolean }) => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return { canceled: true, filePaths: [] as string[] };
    }
    const properties: ('openFile' | 'multiSelections')[] = options?.multiSelections
      ? ['openFile', 'multiSelections']
      : ['openFile'];
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Selecionar XML(s) fiscal(is)',
      properties,
      filters: [
        { name: 'Documentos Fiscais', extensions: ['xml'] },
        { name: 'Todos os arquivos', extensions: ['*'] },
      ],
    });
    for (const p of result.filePaths) trackReadFile(p);
    return { canceled: result.canceled, filePaths: result.filePaths };
  });

  registerVerifiedHandler('dialog:openImport', async () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return { canceled: true, results: [] };
    }
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Importar documentos fiscais',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Documentos Fiscais', extensions: ['xml'] },
        { name: 'Todos os arquivos', extensions: ['*'] },
      ],
    });
    if (result.canceled || result.filePaths.length === 0) {
      return { canceled: true, results: [] };
    }
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    const results: Array<{ filePath: string; fileName: string; content: string; size: number }> = [];
    for (const filePath of result.filePaths) {
      try {
        const stat = await fs.stat(filePath);
        if (stat.size > MAX_FILE_SIZE) {
          console.warn(`[openImport] skipped oversized file ${filePath} (${stat.size})`);
          continue;
        }
        // Valida extensão
        if (!filePath.toLowerCase().endsWith('.xml')) {
          console.warn(`[openImport] skipped non-xml ${filePath}`);
          continue;
        }
        const content = await fs.readFile(filePath, 'utf-8');
        // Já autorizado pelo dialog; também registramos para fs:readFile.
        trackReadFile(filePath);
        results.push({
          filePath,
          fileName: path.basename(filePath),
          content,
          size: stat.size,
        });
      } catch (err) {
        console.error('[openImport] failed to read', filePath, err);
      }
    }
    return { canceled: false, results };
  });

  registerVerifiedHandler('dialog:openBackup', async () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return { canceled: true, filePath: null };
    }
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Selecionar Arquivo de Backup',
      properties: ['openFile'],
      filters: [
        { name: 'Backup Workspace Fiscal (*.wfb, *.db)', extensions: ['wfb', 'db'] },
        { name: 'Todos os arquivos (*.*)', extensions: ['*'] },
      ],
    });
    if (result.canceled || result.filePaths.length === 0) {
      return { canceled: true, filePath: null };
    }
    trackReadFile(result.filePaths[0]);
    return { canceled: false, filePath: result.filePaths[0] };
  });

  registerVerifiedHandler(
    'dialog:selectDirectory',
    async (_e, options?: { title?: string }) => {
      if (!mainWindow || mainWindow.isDestroyed()) {
        return null;
      }
      const result = await dialog.showOpenDialog(mainWindow, {
        title: options?.title || 'Selecionar pasta para monitoramento',
        properties: ['openDirectory', 'createDirectory'],
      });
      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      trackReadFile(result.filePaths[0]);
      return result.filePaths[0];
    }
  );

  registerVerifiedHandler(
    'dialog:saveFile',
    async (_e, options: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }) => {
      const result = await dialog.showSaveDialog(mainWindow!, {
        defaultPath: options?.defaultPath,
        filters: options?.filters,
      });
      if (!result.canceled && result.filePath) {
        userAuthorizedWriteFiles.add(path.resolve(result.filePath));
      }
      return { canceled: result.canceled, filePath: result.filePath };
    }
  );

  registerVerifiedHandler(
    'fs:readFile',
    async (_e, filePath: string): Promise<{ ok: true; content: string } | { ok: false; error: string }> => {
      if (!filePath || typeof filePath !== 'string') {
        return { ok: false, error: 'invalid_path' };
      }
      const resolved = path.resolve(filePath);
      if (!userAuthorizedFiles.has(resolved)) {
        return { ok: false, error: 'forbidden' };
      }
      try {
        const stat = await fs.stat(resolved);
        if (!stat.isFile()) return { ok: false, error: 'not_a_file' };
        if (stat.size > 10 * 1024 * 1024) return { ok: false, error: 'too_large' };
        const content = await fs.readFile(resolved, 'utf-8');
        // Consumed (one-shot auth). Renderer deve re-invocar dialog se precisar de novo.
        userAuthorizedFiles.delete(resolved);
        return { ok: true, content };
      } catch {
        return { ok: false, error: 'read_failed' };
      }
    }
  );

  registerVerifiedHandler(
    'fs:writeFile',
    async (
      _e,
      payload: { filePath: string; content: string | Uint8Array }
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!payload?.filePath || typeof payload.filePath !== 'string') {
        return { ok: false, error: 'invalid_path' };
      }
      const resolved = path.resolve(payload.filePath);
      if (!userAuthorizedWriteFiles.has(resolved)) {
        return { ok: false, error: 'forbidden' };
      }
      try {
        const byteLength =
          typeof payload.content === 'string'
            ? Buffer.byteLength(payload.content, 'utf-8')
            : payload.content.byteLength;
        if (byteLength > 20 * 1024 * 1024) return { ok: false, error: 'too_large' };
        const data =
          typeof payload.content === 'string'
            ? Buffer.from(payload.content, 'utf-8')
            : Buffer.from(payload.content);
        await fs.writeFile(resolved, data);
        userAuthorizedWriteFiles.delete(resolved);
        return { ok: true };
      } catch {
        return { ok: false, error: 'write_failed' };
      }
    }
  );

  // Custom title bar — fully React-rendered, no native overlay.
  const allowedActions = new Set(['minimize', 'maximize', 'close', 'fullscreen']);
  ipcMain.handle('window:control', async (_e, action: string) => {
    if (!mainWindow) return;
    if (!allowedActions.has(action)) {
      console.warn('[window:control] blocked invalid action', action);
      return;
    }
    switch (action) {
      case 'minimize':
        mainWindow.minimize();
        break;
      case 'maximize':
        if (mainWindow.isMaximized()) mainWindow.unmaximize();
        else mainWindow.maximize();
        break;
      case 'fullscreen':
        if (mainWindow.isFullScreen()) mainWindow.setFullScreen(false);
        else mainWindow.setFullScreen(true);
        break;
      case 'close':
        mainWindow.close();
        break;
    }
  });

  ipcMain.handle('window:getState', async () => {
    if (!mainWindow) {
      return { isMaximized: false, isFullScreen: false, platform: process.platform };
    }
    return {
      isMaximized: mainWindow.isMaximized(),
      isFullScreen: mainWindow.isFullScreen(),
      platform: process.platform,
    };
  });
}

async function createWindow(apiBaseUrl: string) {
  const iconPath = resolveIconPath();

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#0c0e12',
    title: 'Workspace Fiscal',
    show: false,
    autoHideMenuBar: true,
    icon: iconPath,
    // Fully custom title bar — React renders the entire bar including min/max/close buttons.
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  Menu.setApplicationMenu(null);
  mainWindow.setMenuBarVisibility(false);
  mainWindow.setAutoHideMenuBar(true);

  // Broadcast window state changes to the renderer (for syncing icon swap in React).
  const broadcastState = () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.webContents.send('window:state', {
      isMaximized: mainWindow.isMaximized(),
      isFullScreen: mainWindow.isFullScreen(),
      platform: process.platform,
    });
  };
  mainWindow.on('maximize', broadcastState);
  mainWindow.on('unmaximize', broadcastState);
  mainWindow.on('enter-full-screen', broadcastState);
  mainWindow.on('leave-full-screen', broadcastState);
  mainWindow.on('minimize', broadcastState);
  mainWindow.on('restore', broadcastState);

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    mainWindow?.focus();
    broadcastState();
  });

  // Garantia de que a janela abre em primeiro plano no Windows
  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
      mainWindow.focus();
      broadcastState();
    }
  }, 1000);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        shell.openExternal(url);
      } else {
        console.warn('[security] blocked non-http external url:', url);
      }
    } catch {
      console.warn('[security] blocked malformed external url:', url);
    }
    return { action: 'deny' };
  });

  // Atalho F12 para abrir/fechar DevTools quando necessário
  mainWindow.webContents.on('before-input-event', (_event, input) => {
    if (input.type === 'keyDown' && input.key === 'F12') {
      if (mainWindow?.webContents.isDevToolsOpened()) {
        mainWindow.webContents.closeDevTools();
      } else {
        mainWindow?.webContents.openDevTools({ mode: 'detach' });
      }
    }
  });

  await mainWindow.loadURL(apiBaseUrl);
  mainWindow.show();
  mainWindow.focus();
  if (isDev && process.env.ELECTRON_DEVTOOLS === '1') {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
}

app.whenReady().then(async () => {
  const apiPort = await startApiSupervisor();
  const apiBaseUrl = currentApiBaseUrl || `http://127.0.0.1:${apiPort}`;
  registerIpcHandlers(apiBaseUrl);

  try {
    fiscalServices = await initializeServices(app.getPath('userData'));
    registerAllIpcHandlers(fiscalServices, () => mainWindow);
  } catch (err) {
    console.error('[Buscador] Failed to initialize services:', err);
  }

  await createWindow(apiBaseUrl);
  if (mainWindow) {
    appUpdater.init(mainWindow);
  }

  // Inicia agendador de backup e tenta um check imediato
  backupService.startScheduler(6);
  backupService.maybeRunIfDue().catch((err) =>
    console.error('[backup] startup check failed:', err)
  );

  const checkUpdates = () => {
    const { status } = appUpdater.getState();
    if (status === 'checking' || status === 'downloading' || status === 'downloaded') return;
    void appUpdater.checkForUpdates();
  };
  let updateInterval: ReturnType<typeof setInterval> | undefined;
  const firstUpdateCheck = setTimeout(() => {
    checkUpdates();
    updateInterval = setInterval(checkUpdates, 30 * 60 * 1000);
  }, 10_000);
  app.once('before-quit', () => {
    clearTimeout(firstUpdateCheck);
    if (updateInterval !== undefined) clearInterval(updateInterval);
  });
  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow(apiBaseUrl);
      if (mainWindow) {
        appUpdater.setWindow(mainWindow);
      }
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (fiscalServices?.db) {
    try {
      fiscalServices.db.close();
    } catch (err) {
      console.error('[Buscador] Database close failed:', err);
    }
  }
  if (apiSupervisor) {
    try {
      apiSupervisor.stop();
    } catch (err) {
      console.error('[shutdown] apiSupervisor.stop failed', err);
    }
  }
  backupService.stopScheduler();
});
