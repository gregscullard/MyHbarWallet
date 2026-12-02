const path = require("path");

const { app, BrowserWindow, shell } = require("electron");

// Set ELECTRON_RENDERER_URL (e.g. http://localhost:3000) to load the Vite dev
// server instead of the built app in dist/electron
const rendererUrl = process.env.ELECTRON_RENDERER_URL;
const indexHtml = path.join(__dirname, "..", "..", "dist", "electron", "index.html");

function isAppUrl(url) {
  if (rendererUrl != null) return url.startsWith(rendererUrl);

  return url.startsWith("file://");
}

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Open links to other sites in the default browser, never in the wallet
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);

    return { action: "deny" };
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (!isAppUrl(url)) {
      event.preventDefault();
      if (/^https?:\/\//.test(url)) shell.openExternal(url);
    }
  });

  if (rendererUrl != null) {
    win.loadURL(rendererUrl);
  } else {
    win.loadFile(indexHtml);
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createMainWindow();

  app.on("activate", function () {
    // re-create the window when the application is activated
    // if there are no windows open (common behavior in Mac OS)
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on("window-all-closed", () => {
  // when all windows are closed, quit the application (except on Mac OS)
  if (process.platform !== "darwin") app.quit();
});
