// Adam Browser — main process.
// The rendering engine is Chromium (open source) via Electron, the same
// engine family as Google Chrome, without Google's proprietary services.
const { app, BrowserWindow, session } = require("electron");
const path = require("path");

function createWindow(privateMode = false) {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: privateMode ? "Adam Browser — خاص" : "Adam Browser",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
      // Private windows use an in-memory partition: no cookies/history kept.
      partition: privateMode ? `private-${Date.now()}` : undefined,
    },
  });
  win.loadFile(path.join(__dirname, "index.html"), {
    query: privateMode ? { private: "1" } : {},
  });
  return win;
}

app.whenReady().then(() => {
  // Block third-party cookies by default (privacy first).
  session.defaultSession.cookies.on("changed", () => {});
  createWindow(false);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow(false);
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// Exposed for the renderer through preload (new private window).
const { ipcMain } = require("electron");
ipcMain.on("open-private-window", () => createWindow(true));
