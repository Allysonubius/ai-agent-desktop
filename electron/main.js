const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const isDev = !app.isPackaged;

  if (isDev) {
    // 🔥 DEV → usa React rodando
    win.loadURL("http://localhost:3000");

    // 🔥 abre DevTools automaticamente
    win.webContents.openDevTools();
  } else {
    // 🔥 PROD → usa build
    win.loadFile(path.join(__dirname, "../frontend/build/index.html"));
  }
}

// 🚀 inicializa app
app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 🔴 fechar app (Windows/Linux)
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});


// =====================================================
// 🔥 IPC: SELECT FOLDER (EXPLORER)
// =====================================================
ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openDirectory"]
  });

  if (result.canceled) return null;

  return result.filePaths[0];
});