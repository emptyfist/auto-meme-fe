import { app, BrowserWindow, protocol, nativeTheme } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url'

if (process.type === 'browser') {
  protocol.registerSchemesAsPrivileged([
    { scheme: 'app', privileges: { secure: true, standard: true } }
  ]);
}

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const isDev = !app.isPackaged;

let mainWindow: BrowserWindow | null = null;

async function createWindow() {

  if (!app.isReady()) {
    await new Promise(resolve => app.on('ready', resolve));
  }

  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1024,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      // webSecurity: false,
      devTools: false,
    },
  });
  
  mainWindow.setMenu(null);
  nativeTheme.themeSource = 'dark';
console.log("*********11", isDev)

  // dev tool for debugging, remove later in production
  mainWindow.webContents.openDevTools();

  if (isDev) {
    try {
      await mainWindow.loadURL('http://localhost:5173');
      mainWindow.webContents.openDevTools();
    } catch (error) {
      console.error('Failed to load dev server:', error);
    }
  } else {
    // In production mode load of app.asar's index.html 
    const indexPath = path.join(process.resourcesPath, 'app.asar', 'dist', 'index.html');
    console.log('Loading index.html from:', indexPath);

    const loadingHTML = path.join(__dirname, 'loading.html');
    try {
      // loading screen HTML
      const fs = await import('fs/promises');
      await fs.writeFile(loadingHTML, `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>Loading...</title>
            <style>
              body { 
                margin: 0; 
                background: #020817;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                font-family: system-ui, -apple-system, sans-serif;
              }
              .loading {
                text-align: center;
                color: #fff;
              }
              .spinner {
                width: 40px;
                height: 40px;
                margin: 0 auto 20px;
                border: 3px solid #f3f3f3;
                border-top: 3px solid #3498db;
                border-radius: 50%;
                animation: spin 1s linear infinite;
              }
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            </style>
          </head>
          <body>
            <div class="loading">
              <div class="spinner"></div>
              <div>Loading...</div>
            </div>
          </body>
        </html>
      `);

      // display loading screen
      await mainWindow.loadFile(loadingHTML);

      // wait on for a sce and laod main app
      await new Promise(resolve => setTimeout(resolve, 500));

      // load main app
      await mainWindow.loadFile(indexPath);

      // wait for router initialize
      await mainWindow.webContents.executeJavaScript(`
        new Promise((resolve) => {
          let attempts = 0;
          const maxAttempts = 50;
          
          const checkRouter = () => {
            const router = window.__TANSTACK_ROUTER__;
            if (router) {
              const currentPath = window.location.hash.slice(1) || '/';
              router.navigate({ to: currentPath, replace: true }).then(() => {
                resolve(true);
              });
            } else if (attempts < maxAttempts) {
              attempts++;
              setTimeout(checkRouter, 100);
            } else {
              console.error('Router initialization timeout');
              resolve(false);
            }
          };
          checkRouter();
        });
      `);

      // remove loading screen file
      try {
        await fs.unlink(loadingHTML);
      } catch (error) {
        console.error('Failed to delete loading screen:', error);
      }
    } catch (error) {
      console.error('Failed to load app:', error);
      // when occur error, the other route 
      const altPath = path.join(__dirname, '../../dist/index.html');
      console.log('Trying alternative path:', altPath);
      await mainWindow.loadFile(altPath);
    }

    mainWindow.webContents.on('did-navigate', (_event, url) => {
      const parsedUrl = new URL(url);
      if (parsedUrl.hash) {
        mainWindow?.webContents.executeJavaScript(`
          const router = window.__TANSTACK_ROUTER__;
          if (router) {
            const path = '${parsedUrl.hash.slice(1)}' || '/';
            router.navigate({ to: path, replace: true });
          }
        `);
      }
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow().catch(console.error);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow().catch(console.error);
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
